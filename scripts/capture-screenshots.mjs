#!/usr/bin/env node
/**
 * Captures the official Aurora website screenshots from the REAL running
 * Electron app, against the isolated demo profile (website/.demo/profile).
 *
 *   node website/scripts/prepare-assets.mjs
 *   node website/scripts/seed-demo.mjs
 *   node website/scripts/capture-screenshots.mjs
 *
 * Output:
 *   website/screenshots/originals/<name>.png   2400x1500 PNG originals (kept)
 *   website/src/assets/screenshots/<name>.webp 1600x1000 WebP used by the site
 *
 * No image is generated or recreated – every frame is a live render of Aurora.
 */
import { mkdirSync, existsSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { execFileSync } from 'node:child_process'
import { DEMO, desktopRoot, launchDemoApp, sleep, stopDemoApp, websiteRoot } from './lib/demo.mjs'

const FFMPEG = process.env.FFMPEG_PATH || join(desktopRoot, 'node_modules', 'ffmpeg-static', 'ffmpeg.exe')
const OUT_ORIGINALS = join(websiteRoot, 'screenshots', 'originals')
const OUT_WEBP = join(websiteRoot, 'src', 'assets', 'screenshots')
const PORT = Number(process.env.AURORA_DEMO_PORT || 9231)
const VIEW = { width: 1600, height: 1000, dsf: 1.5 }

const only = new Set(process.argv.slice(2).filter((a) => !a.startsWith('--')))
const skipConvert = process.argv.includes('--no-webp')

mkdirSync(OUT_ORIGINALS, { recursive: true })
mkdirSync(OUT_WEBP, { recursive: true })

// Make sure no previous demo app instance is holding the port or the profile.
stopDemoApp()
await sleep(1500)

const { page, stop } = await launchDemoApp({ port: PORT, settleMs: 4500 })
const shots = []

// ---------- page helpers ----------
const VISIBLE_FN = `
  (el) => {
    const r = el.getBoundingClientRect()
    const s = getComputedStyle(el)
    if (r.width < 2 || r.height < 2) return false
    if (s.visibility === 'hidden' || s.display === 'none' || Number(s.opacity) < 0.05) return false
    return r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth
  }
`

async function clickExact(text, { optional = false } = {}) {
  const clicked = await page.evaluate(
    ({ text, visibleSrc }) => {
      const visible = eval(visibleSrc)
      const norm = (v) => String(v || '').replace(/\s+/g, ' ').trim()
      const els = [...document.querySelectorAll('button, a, [role="tab"], [role="button"], [role="menuitem"]')].filter(visible)
      const el =
        els.find((e) => norm(e.innerText) === text) ||
        els.find((e) => norm(e.getAttribute('aria-label')) === text || norm(e.getAttribute('title')) === text)
      if (!el) return null
      el.scrollIntoView({ block: 'center', inline: 'center' })
      el.click()
      return norm(el.innerText || el.getAttribute('aria-label') || el.getAttribute('title')).slice(0, 50)
    },
    { text, visibleSrc: VISIBLE_FN }
  )
  if (!clicked && !optional) throw new Error(`clickExact: not found -> "${text}"`)
  await sleep(650)
  return clicked
}

async function clickContains(text, { optional = false, index = 0, minWidth = 0 } = {}) {
  const clicked = await page.evaluate(
    ({ text, visibleSrc, index, minWidth }) => {
      const visible = eval(visibleSrc)
      const norm = (v) => String(v || '').replace(/\s+/g, ' ').trim()
      const els = [...document.querySelectorAll('button, a, [role="tab"], [role="button"]')]
        .filter(visible)
        .filter((e) => (e.innerText || '').toLowerCase().includes(text.toLowerCase()))
        .filter((e) => e.getBoundingClientRect().width >= minWidth)
      const el = els[index]
      if (!el) return null
      el.scrollIntoView({ block: 'center' })
      el.click()
      return norm(el.innerText).slice(0, 60)
    },
    { text, visibleSrc: VISIBLE_FN, index, minWidth }
  )
  if (!clicked && !optional) throw new Error(`clickContains: not found -> "${text}"`)
  await sleep(650)
  return clicked
}

async function clickAria(label) {
  return clickExact(label)
}

async function waitForText(text, timeout = 25000) {
  const deadline = Date.now() + timeout
  while (Date.now() < deadline) {
    const ok = await page.evaluate(
      (t) => document.body.innerText.replace(/\s+/g, ' ').toLowerCase().includes(t.toLowerCase()),
      text
    )
    if (ok) return true
    await sleep(250)
  }
  throw new Error(`waitForText timed out: "${text}"`)
}

async function waitForHeading(text, timeout = 25000) {
  const deadline = Date.now() + timeout
  while (Date.now() < deadline) {
    const ok = await page.evaluate(
      (t) =>
        [...document.querySelectorAll('h1, h2')].some((h) =>
          (h.innerText || '').replace(/\s+/g, ' ').toLowerCase().includes(t.toLowerCase())
        ),
      text
    )
    if (ok) return true
    await sleep(250)
  }
  throw new Error(`waitForHeading timed out: "${text}"`)
}

async function waitImages({ min = 0, timeout = 20000 } = {}) {
  const deadline = Date.now() + timeout
  while (Date.now() < deadline) {
    const state = await page.evaluate(() => {
      const imgs = [...document.querySelectorAll('img')].filter((img) => {
        const r = img.getBoundingClientRect()
        return r.width > 8 && r.height > 8 && r.top < innerHeight && r.bottom > 0
      })
      const pending = imgs.filter((img) => !img.complete || img.naturalWidth === 0)
      return { visible: imgs.length, pending: pending.length }
    })
    if (state.pending === 0 && state.visible >= min) return state
    await sleep(300)
  }
  // Not fatal: some screens intentionally have no images.
  return { visible: 0, pending: 0, timedOut: true }
}

async function pressKey(key) {
  await page.keyboard.press(key)
  await sleep(900)
}

async function shot(name) {
  if (only.size && !only.has(name)) return
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))))
  await sleep(450)
  const file = join(OUT_ORIGINALS, `${name}.png`)
  await page.screenshot({ path: file, type: 'png' })
  shots.push(name)
  console.log(`[shot] ${name}`)
}

// ---------- viewport: 1600x1000 CSS px rendered at 1.5x (2400x1500 PNG) ----------
const cdp = await page.context().newCDPSession(page)
await cdp.send('Emulation.setDeviceMetricsOverride', {
  width: VIEW.width,
  height: VIEW.height,
  deviceScaleFactor: VIEW.dsf,
  mobile: false
})
await sleep(800)
const view = await page.evaluate(() => [innerWidth, innerHeight, devicePixelRatio])
console.log('[capture] viewport', view.join(' x '))

try {
  // 1 ── Games · Home
  await waitForText('Your library at a glance')
  await waitImages({ min: 4 })
  await sleep(1200)
  await shot('home')

  // 2 ── Games · Library
  await clickExact('Library')
  await waitForHeading('Library')
  await waitForText('12 games')
  await waitImages({ min: 6 })
  await sleep(1000)
  await shot('library')

  // 3 ── Games · Game detail (Elden Ring)
  const card = await page.evaluate((visibleSrc) => {
    const visible = eval(visibleSrc)
    const norm = (v) => String(v || '').replace(/\s+/g, ' ').trim()
    const cards = [...document.querySelectorAll('[data-game-card]')].filter(visible)
    const el =
      cards.find((c) => norm(c.getAttribute('aria-label')).startsWith('Elden Ring')) ||
      cards.find((c) => norm(c.innerText).includes('Elden Ring'))
    if (!el) return null
    el.click()
    return norm(el.getAttribute('aria-label')).slice(0, 50)
  }, VISIBLE_FN)
  if (!card) throw new Error('Elden Ring card not found')
  await waitForText('OVERVIEW')
  await waitForText('Advanced Metadata')
  await waitImages({ min: 2 })
  await sleep(1600)
  await shot('game-detail')

  // 4 ── Games · Statistics (all time)
  await clickExact('Statistics')
  await waitForHeading('Your Gaming Story')
  await clickExact('All')
  await sleep(1900)
  await waitImages()
  await shot('statistics')

  // 5 ── Games · Monthly Recap
  await clickExact('Monthly Recap')
  await waitForText('Your month in gaming')
  await waitImages({ min: 3 })
  await sleep(2300)
  await shot('monthly-recap')

  // 6 ── Games · Calendar
  await clickExact('Calendar')
  await waitForText('December 2026')
  await waitImages({ min: 6 })
  await sleep(1500)
  await shot('calendar')

  // 7 ── Games · Achievements
  await clickExact('Achievements')
  await waitForText('Your trophy shelf')
  await sleep(1200)
  await shot('achievements')

  // 8 ── Games · Player profile
  await clickExact('Player')
  await waitForText('Profile since')
  await waitImages({ min: 5 })
  await sleep(1100)
  await shot('profile')

  // 9 ── Settings · Templates (personalization)
  await clickExact('Settings')
  await waitForHeading('Settings')
  await sleep(700)
  await clickExact('Templates')
  await waitForText('Save and restore complete appearance presets')
  await sleep(1300)
  await shot('settings-templates')

  // 10 ── Music · Home with live playback
  await clickExact('Music')
  await waitForHeading('Your library')
  await sleep(1600)
  // First visit shows the Music Guide tour — skip it like a returning user would.
  await clickExact('Skip', { optional: true })
  await sleep(900)
  await waitImages({ min: 6 })
  await clickExact('Play Album')
  await sleep(3900)
  await shot('music-home')

  // 11 ── Music · Full-screen now playing
  await clickAria('Full screen')
  await sleep(2300)
  await page.mouse.move(800, 500).catch(() => undefined)
  await shot('music-fullscreen')
  await pressKey('Escape')
  await sleep(900)
  await waitForHeading('Your library')

  // 12 ── Music · Listening insights (Aurora Rewind)
  await clickExact('Insights')
  await waitForHeading('Your listening story')
  await waitImages({ min: 3 })
  await sleep(2100)
  await shot('music-insights')

  // 13 ── Podcasts · Home
  await clickExact('Podcasts')
  await waitForText('The Story Behind a Defining Week in Washington')
  await waitImages({ min: 6 })
  await sleep(1800)
  await shot('podcasts')

  // 14 ── Books · Library
  await clickExact('Book')
  await waitForText('Books you already own, scanned in place')
  await waitImages({ min: 8 })
  await sleep(1600)
  await shot('books')

  // 15 ── Books · Built-in PDF reader
  await clickExact('Read')
  await waitForText('Copy page text')
  await waitForText('Frankenstein')
  await sleep(4200)
  await shot('book-reader')
  await pressKey('Escape')
  await sleep(600)
} catch (error) {
  console.error('[capture] FAILED:', error.message)
  try {
    await page.screenshot({ path: join(DEMO, 'probes', 'capture-failure.png') })
  } catch {
    /* ignore */
  }
  process.exitCode = 1
} finally {
  await cdp.send('Emulation.clearDeviceMetricsOverride').catch(() => undefined)
  await cdp.detach().catch(() => undefined)
  await stop()
}

// ---------- PNG originals -> WebP for the website ----------
if (!skipConvert) {
  if (!existsSync(FFMPEG)) {
    console.warn('[webp] ffmpeg not found, skipping WebP conversion')
  } else {
    const names = (only.size ? shots : shots).slice()
    for (const name of names) {
      const png = join(OUT_ORIGINALS, `${name}.png`)
      const webp = join(OUT_WEBP, `${name}.webp`)
      if (!existsSync(png)) continue
      execFileSync(
        FFMPEG,
        ['-y', '-loglevel', 'error', '-i', png, '-vf', 'scale=1600:-2:flags=lanczos', '-c:v', 'libwebp', '-quality', '84', '-compression_level', '6', '-preset', 'picture', webp],
        { stdio: 'inherit' }
      )
      const kb = Math.round(statSync(webp).size / 1024)
      console.log(`[webp] ${name}.webp (${kb} KB)`)
    }
  }
}

console.log(`[capture] done: ${shots.length} screenshots -> ${OUT_ORIGINALS}`)
