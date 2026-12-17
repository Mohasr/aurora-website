#!/usr/bin/env node
/**
 * Production-build verification for the Aurora website.
 *
 *   npm run build && npm run verify
 *
 * Boots `vite preview` against dist/, drives the real page in Chrome/Edge via
 * playwright-core, and exercises every interaction (workspace switcher, gallery
 * filters + lightbox + keyboard, Rewind tabs, FAQ accordion, language toggle &
 * RTL, mobile menu) while auditing links, images, console errors and overflow.
 */
import { mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { preview } from 'vite'
import { chromium } from 'playwright-core'

const here = dirname(fileURLToPath(import.meta.url))
const root = join(here, '..')
const outDir = join(root, '.demo', 'verify')
mkdirSync(outDir, { recursive: true })

const checks = []
const failures = []
const logs = []
const shot = async (page, name) => page.screenshot({ path: join(outDir, `${name}.png`) })
const check = (name, ok, detail = '') => {
  checks.push({ name, ok, detail })
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`)
  if (!ok) failures.push(`${name}${detail ? ` — ${detail}` : ''}`)
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function launchBrowser() {
  for (const channel of ['chrome', 'msedge', undefined]) {
    try {
      return await chromium.launch({ channel, headless: true })
    } catch {
      /* try the next browser */
    }
  }
  throw new Error('No Chromium browser found. Install Chrome or Edge to run the verification.')
}

// By default the audit runs against a fresh `vite preview` of dist/.
// Set VERIFY_URL=https://… to run the exact same checks against the live site.
let server = null
let baseUrl = process.env.VERIFY_URL || ''
if (!baseUrl) {
  server = await preview({
    root,
    preview: { port: 4179, strictPort: false, host: '127.0.0.1' },
    logLevel: 'silent'
  })
  baseUrl = server.resolvedUrls?.local?.[0] || ''
  if (!baseUrl) throw new Error('vite preview did not report a local URL')
  console.log('Preview:', baseUrl)
} else {
  console.log('Live URL:', baseUrl)
}

const browser = await launchBrowser()

function wire(page, bucket) {
  page.on('console', (msg) => {
    if (msg.type() === 'error') bucket.push(`console.error: ${msg.text()}`)
  })
  page.on('pageerror', (error) => bucket.push(`pageerror: ${error.message}`))
  page.on('requestfailed', (request) => bucket.push(`requestfailed: ${request.url()} (${request.failure()?.errorText})`))
  page.on('response', (response) => {
    if (response.status() >= 400) bucket.push(`HTTP ${response.status()}: ${response.url()}`)
  })
}

async function scrollThrough(page) {
  const height = await page.evaluate(() => document.documentElement.scrollHeight)
  // `behavior: instant` bypasses the page's smooth scrolling so every section
  // actually enters the viewport and triggers its IntersectionObserver reveal.
  for (let y = 0; y < height; y += 500) {
    await page.evaluate((yy) => window.scrollTo({ top: yy, behavior: 'instant' }), y)
    await sleep(110)
  }
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  await sleep(450)
  // Let the last reveal transitions finish before the caller inspects opacity.
  await page
    .waitForFunction(
      () => [...document.querySelectorAll('.reveal')].every((el) => Number(getComputedStyle(el).opacity) > 0.9),
      null,
      { timeout: 6000 }
    )
    .catch(() => undefined)
}

try {
  /* ------------------------------------------------------------------ *
   * 1 · Desktop — content, links, images, interactions                 *
   * ------------------------------------------------------------------ */
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 })
  const page = await context.newPage()
  wire(page, logs)
  const response = await page.goto(baseUrl, { waitUntil: 'networkidle' })
  await sleep(800)

  check('document responds 200', response?.status() === 200, String(response?.status()))
  check('title mentions Aurora', (await page.title()).includes('Aurora'))
  check('html lang/dir defaults to en/ltr', (await page.evaluate(() => [document.documentElement.lang, document.documentElement.dir].join('/'))) === 'en/ltr')
  check('exactly one h1', (await page.locator('h1').count()) === 1)

  // Meta / SEO
  const meta = await page.evaluate(() => ({
    description: document.querySelector('meta[name="description"]')?.getAttribute('content') || '',
    ogTitle: document.querySelector('meta[property="og:title"]')?.getAttribute('content') || '',
    ogImage: document.querySelector('meta[property="og:image"]')?.getAttribute('content') || '',
    canonical: document.querySelector('link[rel="canonical"]')?.getAttribute('href') || '',
    twitter: document.querySelector('meta[name="twitter:card"]')?.getAttribute('content') || '',
    jsonLd: document.querySelector('script[type="application/ld+json"]')?.textContent || '',
    favicon: document.querySelector('link[rel="icon"]')?.getAttribute('href') || ''
  }))
  check('SEO meta present', Boolean(meta.description && meta.ogTitle && meta.ogImage && meta.canonical && meta.twitter), '')
  check('JSON-LD parses', (() => { try { JSON.parse(meta.jsonLd); return true } catch { return false } })())
  // Map the canonical production URL onto the local preview server.
  const localOg = meta.ogImage.replace(/^https:\/\/mohasr\.github\.io/, new URL(baseUrl).origin)
  const ogResponse = await page.request.get(localOg)
  const ogType = ogResponse.headers()['content-type'] || ''
  check('og:image resolves as an image', ogResponse.status() === 200 && /image\//.test(ogType), `${localOg} → ${ogResponse.status()} ${ogType}`)
  check('favicon resolves', (await page.request.get(new URL(meta.favicon, baseUrl).href)).status() === 200, meta.favicon)

  // Sections & anchors
  for (const id of ['top', 'about', 'features', 'gallery', 'rewind', 'design', 'roadmap', 'faq', 'download']) {
    check(`section #${id} exists`, (await page.locator(`#${id}`).count()) === 1)
  }
  const linkAudit = await page.evaluate(() => {
    const anchors = [...document.querySelectorAll('a[href]')]
    const missing = []
    const bad = []
    const external = new Set()
    const fakeFiles = []
    for (const a of anchors) {
      const href = a.getAttribute('href') || ''
      if (href.startsWith('#')) {
        if (href === '#' || !document.querySelector(`#${CSS.escape(href.slice(1))}`)) missing.push(href)
      } else if (/^https?:/.test(href)) {
        external.add(new URL(href).origin + new URL(href).pathname)
      } else bad.push(href)
      if (/\.(exe|msi|zip|dmg|apk|deb|rpm|appimage)(\?|$)/i.test(href)) fakeFiles.push(href)
    }
    const buttons = [...document.querySelectorAll('button')]
    const nameless = buttons.filter((b) => !(b.innerText || '').trim() && !b.getAttribute('aria-label') && !b.getAttribute('title')).length
    return { anchors: anchors.length, missing, bad, external: [...external], fakeFiles, nameless, bodyText: document.body.innerText }
  })
  check('all in-page anchors resolve', linkAudit.missing.length === 0, linkAudit.missing.join(', '))
  check('no malformed links', linkAudit.bad.length === 0, linkAudit.bad.join(', '))
  check('external links are only github.com/Mohasr', linkAudit.external.length > 0 && linkAudit.external.every((u) => u === 'https://github.com/Mohasr'), linkAudit.external.join(', '))
  check('no installer/archive links (Coming Soon only)', linkAudit.fakeFiles.length === 0, linkAudit.fakeFiles.join(', '))
  check('no fake .exe text on the page', !/\.(exe|msi)\b/i.test(linkAudit.bodyText))
  check('every button has an accessible name', linkAudit.nameless === 0, `${linkAudit.nameless} unnamed`)

  // Images — scroll first so lazy images load
  await scrollThrough(page)
  await page.waitForFunction(
    () => [...document.querySelectorAll('img')].every((img) => img.complete),
    null,
    { timeout: 20000 }
  ).catch(() => undefined)
  const imgAudit = await page.evaluate(() => {
    const imgs = [...document.querySelectorAll('img')]
    return {
      total: imgs.length,
      broken: imgs.filter((i) => !i.complete || i.naturalWidth === 0).map((i) => i.getAttribute('src')),
      missingAlt: imgs.filter((i) => !i.hasAttribute('alt')).length
    }
  })
  check('all images load', imgAudit.broken.length === 0, `${imgAudit.total} images, broken: ${imgAudit.broken.join(', ')}`)
  check('all images have alt attributes', imgAudit.missingAlt === 0)

  // Scroll reveals became visible
  const hiddenReveals = await page.evaluate(() => [...document.querySelectorAll('.reveal')].filter((el) => Number(getComputedStyle(el).opacity) < 0.9).length)
  check('scroll reveals are visible after scrolling through', hiddenReveals === 0, `${hiddenReveals} still hidden`)

  // Storytelling blocks: About worlds + Features chapters
  check('about presents the four workspace worlds', (await page.locator('.world').count()) === 4)
  check('about local-first card lists three principles', (await page.locator('.local-chips li').count()) === 3)
  check('about pillar list has three beliefs', (await page.locator('.principle-row').count()) === 3)
  check('features has four workspace chapters', (await page.locator('.chapter').count()) === 4)
  check('feature chapters alternate media + copy', (await page.locator('.chapter.is-flipped').count()) === 2)
  const chapterAudit = await page.evaluate(() =>
    [...document.querySelectorAll('.chapter')].map((chapter) => {
      const img = chapter.querySelector('.chapter-shot img')
      return {
        id: [...chapter.classList].find((c) => c.startsWith('tone-')) || '',
        alt: img?.getAttribute('alt') || '',
        loaded: Boolean(img && img.complete && img.naturalWidth > 0),
        bullets: chapter.querySelectorAll('.chapter-list li').length,
        kicker: chapter.querySelector('.chapter-kicker')?.textContent?.replace(/\s+/g, ' ').trim() || ''
      }
    })
  )
  check(
    'each chapter pairs a loaded real screenshot with 3 capability bullets',
    chapterAudit.length === 4 && chapterAudit.every((c) => c.loaded && c.alt.length > 20 && c.bullets === 3),
    JSON.stringify(chapterAudit.map((c) => `${c.kicker}:${c.bullets}:${c.loaded}`))
  )
  check(
    'chapters carry the four workspace tints',
    ['tone-games', 'tone-music', 'tone-podcasts', 'tone-books'].every((tone) => chapterAudit.some((c) => c.id === tone)),
    chapterAudit.map((c) => c.id).join(',')
  )
  check('extras row has three system-level cards', (await page.locator('.extras-grid .feature-card').count()) === 3)
  check('design system: 3 type specimens, 9 swatches, 8 template previews', (await page.locator('.specimen').count()) === 3 && (await page.locator('.swatch').count()) === 9 && (await page.locator('.template-tile').count()) === 8 && (await page.locator('.template-tile.is-current').count()) === 1)
  check('design system includes motion curve + token', (await page.locator('.motion-graph').count()) === 1 && (await page.locator('.spec-mono').first().innerText()).includes('cubic-bezier'))

  // No horizontal overflow on desktop
  check('no horizontal overflow (desktop)', await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1))
  await page.evaluate(() => window.scrollTo(0, 0))
  await sleep(700)
  await shot(page, 'desktop-hero')

  // Hero stage
  const tabs = page.locator('.stage-tab')
  check('hero stage has 4 workspace tabs', (await tabs.count()) === 4)
  const stageBoot = await page.evaluate(() => ({
    rotating: document.querySelector('.stage')?.classList.contains('is-rotating'),
    ambient: document.querySelectorAll('.stage-ambient-img').length,
    progress: Boolean(document.querySelector('.stage-tab.is-active .stage-tab-progress'))
  }))
  check('stage auto-rotates with ambient backdrop + progress rail', stageBoot.rotating === true && stageBoot.ambient === 4 && stageBoot.progress === true, JSON.stringify(stageBoot))
  await page.getByRole('tab', { name: 'Music' }).click()
  await sleep(500)
  const stageAfterMusic = await page.evaluate(() => {
    const active = document.querySelector('.stage-tab.is-active')
    const img = document.querySelector('.stage-shot.is-active')
    return { tab: active?.innerText.trim(), src: img?.getAttribute('src') || '', alt: img?.getAttribute('alt') || '', selected: active?.getAttribute('aria-selected'), rotating: document.querySelector('.stage')?.classList.contains('is-rotating') }
  })
  check('stage switches to Music', stageAfterMusic.tab === 'Music' && /music-home/.test(stageAfterMusic.src) && stageAfterMusic.selected === 'true', stageAfterMusic.src)
  check('active stage image has descriptive alt', stageAfterMusic.alt.length > 25)
  check('manual selection stops auto-rotation', stageAfterMusic.rotating === false)
  await page.getByRole('tab', { name: 'Music' }).focus()
  await page.keyboard.press('ArrowRight')
  await sleep(400)
  check('stage tabs support arrow keys', (await page.locator('.stage-tab.is-active').innerText()).trim() === 'Podcasts')
  await shot(page, 'desktop-stage-podcasts')

  // Gallery filters + lightbox
  check('gallery shows 15 screenshots in All', (await page.locator('.shot-card').count()) === 15)
  check('gallery mosaic features three wide frames', (await page.locator('.shot-card.is-wide').count()) === 3)
  await page.locator('.filter-chip', { hasText: 'Music' }).click()
  await sleep(600)
  check('Music filter shows 3 screenshots', (await page.locator('.shot-card').count()) === 3)
  await page.locator('.shot-card').first().click()
  await page.waitForSelector('.lightbox-dialog')
  await sleep(450)
  const readCounter = () =>
    page.evaluate(() => document.querySelector('.lightbox-counter')?.textContent?.replace(/\s+/g, ' ').trim() || '')
  const lb1 = await page.evaluate(() => ({
    counter: document.querySelector('.lightbox-counter')?.textContent?.replace(/\s+/g, ' ').trim(),
    role: document.querySelector('.lightbox-dialog')?.getAttribute('role'),
    modal: document.querySelector('.lightbox-dialog')?.getAttribute('aria-modal'),
    bodyOverflow: document.body.style.overflow,
    thumbs: document.querySelectorAll('.lightbox-thumb').length
  }))
  check('lightbox opens with dialog semantics', lb1.role === 'dialog' && lb1.modal === 'true' && lb1.bodyOverflow === 'hidden', JSON.stringify({ role: lb1.role, modal: lb1.modal }))
  check('lightbox counter starts at 01 / 03', lb1.counter === '01 / 03', lb1.counter)
  check('lightbox shows a thumbnail for every frame', lb1.thumbs === 3, String(lb1.thumbs))
  await shot(page, 'desktop-lightbox')

  // Zoom in / out
  await page.locator('.lightbox-tool').click()
  await sleep(450)
  const zoomOn = await page.evaluate(() => {
    const stage = document.querySelector('.lightbox-stage')
    const img = document.querySelector('.lightbox-img')
    return {
      zoomed: stage?.classList.contains('is-zoomed'),
      pressed: document.querySelector('.lightbox-tool')?.getAttribute('aria-pressed'),
      scrollable: stage ? stage.scrollWidth > stage.clientWidth + 50 && stage.scrollHeight > stage.clientHeight + 20 : false,
      imgWidth: img ? Math.round(img.getBoundingClientRect().width) : 0
    }
  })
  check('lightbox zoom enlarges the frame for inspection', zoomOn.zoomed === true && zoomOn.pressed === 'true' && zoomOn.scrollable && zoomOn.imgWidth > 1200, JSON.stringify(zoomOn))
  await shot(page, 'desktop-lightbox-zoom')
  await page.keyboard.press('z')
  await sleep(350)
  check('Z key toggles zoom back off', await page.evaluate(() => !document.querySelector('.lightbox-stage')?.classList.contains('is-zoomed') && document.querySelector('.lightbox-tool')?.getAttribute('aria-pressed') === 'false'))

  // Zoom is reset when moving to another frame
  await page.locator('.lightbox-tool').click()
  await sleep(250)
  await page.keyboard.press('ArrowRight')
  await sleep(450)
  check('lightbox ArrowRight advances', (await readCounter()) === '02 / 03', await readCounter())
  check('navigating to another frame resets zoom', await page.evaluate(() => !document.querySelector('.lightbox-stage')?.classList.contains('is-zoomed')))
  await page.keyboard.press('ArrowLeft')
  await page.keyboard.press('ArrowLeft')
  await sleep(350)
  check('lightbox ArrowLeft wraps around', (await readCounter()) === '03 / 03', await readCounter())

  // Thumbnail jump
  await page.locator('.lightbox-thumb').nth(1).click()
  await sleep(450)
  const thumbState = await page.evaluate(() => ({
    counter: document.querySelector('.lightbox-counter')?.textContent?.replace(/\s+/g, ' ').trim(),
    current: document.querySelector('.lightbox-thumb[aria-current="true"]')?.getAttribute('aria-label') || '',
    activeIndex: [...document.querySelectorAll('.lightbox-thumb')].findIndex((b) => b.classList.contains('is-active'))
  }))
  check('thumbnail rail jumps straight to a frame', thumbState.counter === '02 / 03' && thumbState.activeIndex === 1 && thumbState.current.includes('Full-screen player'), JSON.stringify(thumbState))
  await page.keyboard.press('Escape')
  await sleep(450)
  check('lightbox closes on Escape', (await page.locator('.lightbox').count()) === 0)
  check('body scroll restored after lightbox', (await page.evaluate(() => document.body.style.overflow)) !== 'hidden')
  check('focus returns to the gallery card', await page.evaluate(() => document.activeElement?.classList.contains('shot-card') === true))
  await page.locator('.filter-chip', { hasText: 'Podcasts' }).click()
  await sleep(500)
  check('Podcasts filter shows 1 screenshot', (await page.locator('.shot-card').count()) === 1)
  await page.locator('.filter-chip', { hasText: 'All' }).click()
  await sleep(500)
  check('All filter restores 15 screenshots', (await page.locator('.shot-card').count()) === 15)

  // Rewind tabs
  check('Rewind has 5 views', (await page.locator('.deep-tab').count()) === 5)
  for (const label of ['Gaming Statistics', 'Listening Rewind', 'Gaming Calendar', 'Trophy Shelf']) {
    await page.locator('.deep-tab', { hasText: label }).click()
    await sleep(450)
    const state = await page.evaluate(() => {
      const tab = document.querySelector('.deep-tab.is-active')
      const detail = document.querySelector('.deep-detail h3')?.textContent || ''
      const shotImg = document.querySelector('.deep-shot.is-active')
      const visual = document.querySelector('.deep-visual')
      return {
        tab: tab?.innerText.replace(/\s+/g, ' ').trim() || '',
        detail,
        alt: shotImg?.getAttribute('alt') || '',
        visualOpacity: visual ? Number(getComputedStyle(visual).opacity) : 0,
        shotOpacity: shotImg ? Number(getComputedStyle(shotImg).opacity) : 0
      }
    })
    const expectedTitle = {
      'Gaming Statistics': 'From today to all time.',
      'Listening Rewind': 'The month in music that stayed with you.',
      'Gaming Calendar': 'Every session, drawn on a calendar.',
      'Trophy Shelf': 'Milestones that unlock themselves.'
    }[label]
    check(
      `Rewind tab "${label}" updates panel + image`,
      state.tab.includes(label) && state.detail === expectedTitle && state.alt.length > 20 && state.visualOpacity > 0.9 && state.shotOpacity > 0.9,
      `${state.detail} (visual ${state.visualOpacity}, shot ${state.shotOpacity})`
    )
  }
  await page.locator('.deep-tab', { hasText: 'Monthly Recap' }).click()
  await sleep(450)
  check('Rewind counter reads 01 / 05', (await page.locator('.deep-count').innerText()).replace(/\s+/g, ' ').trim() === '01 / 05')
  await page.locator('.deep-arrow').last().click()
  await sleep(450)
  const rewindNext = await page.evaluate(() => ({
    title: document.querySelector('.deep-detail h3')?.textContent || '',
    tab: document.querySelector('.deep-tab.is-active')?.innerText.replace(/\s+/g, ' ').trim() || '',
    kicker: document.querySelector('.deep-detail-kicker')?.textContent || '',
    count: document.querySelector('.deep-count')?.innerText?.replace(/\s+/g, ' ').trim() || ''
  }))
  check('Rewind next arrow advances to Gaming Statistics', rewindNext.title === 'From today to all time.' && rewindNext.tab.includes('Gaming Statistics') && rewindNext.kicker === 'Gaming Statistics' && rewindNext.count === '02 / 05', JSON.stringify(rewindNext))
  await page.locator('.deep-arrow').first().click()
  await sleep(400)
  check('Rewind previous arrow returns to Monthly Recap', (await page.locator('.deep-detail h3').innerText()) === 'Your month, in cinematic form.')

  // FAQ accordion
  const faqButtons = page.locator('.faq-q button')
  check('FAQ lists 9 questions', (await faqButtons.count()) === 9)
  check('FAQ first item starts expanded', (await faqButtons.nth(0).getAttribute('aria-expanded')) === 'true')
  await faqButtons.nth(1).click()
  await sleep(550)
  const faqState = await page.evaluate(() => {
    const items = [...document.querySelectorAll('.faq-item')]
    const panel = items[1].querySelector('.faq-panel')
    return {
      secondOpen: items[1].classList.contains('is-open'),
      firstOpen: items[0].classList.contains('is-open'),
      secondHeight: panel.getBoundingClientRect().height,
      secondExpanded: items[1].querySelector('button')?.getAttribute('aria-expanded')
    }
  })
  check('FAQ accordion switches panels', faqState.secondOpen && !faqState.firstOpen && faqState.secondHeight > 40 && faqState.secondExpanded === 'true', JSON.stringify(faqState))
  await faqButtons.nth(1).click()
  await sleep(450)
  check('FAQ item collapses on second click', (await faqButtons.nth(1).getAttribute('aria-expanded')) === 'false')

  // Header nav scroll-spy & anchor nav
  await page.locator('.desktop-nav a[href="#roadmap"]').click()
  await sleep(1100)
  const afterNav = await page.evaluate(() => ({ y: window.scrollY, active: document.querySelector('.nav-link.is-active')?.textContent || '', roadmapTop: document.getElementById('roadmap').getBoundingClientRect().top }))
  check('nav link scrolls to section', afterNav.y > 1000 && afterNav.roadmapTop > 0 && afterNav.roadmapTop < 200, JSON.stringify({ y: Math.round(afterNav.y), top: Math.round(afterNav.roadmapTop) }))
  check('scroll-spy marks active link', afterNav.active === 'Roadmap', afterNav.active)
  const headerProgress = await page.evaluate(() => ({
    scrolled: document.querySelector('.site-header')?.classList.contains('is-scrolled'),
    transform: document.querySelector('.scroll-progress')?.style.transform || ''
  }))
  check('header shows scroll state + reading progress rail', headerProgress.scrolled === true && /^scaleX\(0\.\d+\)$/.test(headerProgress.transform) && parseFloat(headerProgress.transform.slice(7)) > 0.2, JSON.stringify(headerProgress))

  // Language toggle → Arabic / RTL
  await page.evaluate(() => window.scrollTo(0, 0))
  await sleep(500)
  await page.locator('.site-header .lang-btn').first().click()
  await sleep(900)
  const arState = await page.evaluate(() => ({
    lang: document.documentElement.lang,
    dir: document.documentElement.dir,
    h1: document.querySelector('h1')?.innerText.replace(/\s+/g, ' ').trim() || '',
    title: document.title,
    nav: [...document.querySelectorAll('.desktop-nav a')].map((a) => a.innerText.trim()),
    stored: localStorage.getItem('aurora-site-lang'),
    overflow: document.documentElement.scrollWidth <= window.innerWidth + 1
  }))
  check('toggle switches to Arabic RTL', arState.lang === 'ar' && arState.dir === 'rtl' && arState.h1.includes('بيتٌ أهدأ') && arState.stored === 'ar', arState.h1)
  check('Arabic title + nav applied', arState.title.includes('أورورا') && arState.nav.join('|').includes('عن أورورا'), arState.nav.join(','))
  check('no horizontal overflow (Arabic desktop)', arState.overflow)
  await shot(page, 'desktop-ar-hero')
  await scrollThrough(page)
  const arRevealHidden = await page.evaluate(() =>
    [...document.querySelectorAll('.reveal')]
      .filter((el) => Number(getComputedStyle(el).opacity) < 0.9)
      .map((el) => `${el.className}|y${Math.round(el.getBoundingClientRect().top + window.scrollY)}|h${Math.round(el.getBoundingClientRect().height)}|op${getComputedStyle(el).opacity}`)
  )
  check('Arabic page reveals all sections', arRevealHidden.length === 0, arRevealHidden.slice(0, 6).join(' ; '))
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.locator('.site-header .lang-btn').first().click()
  await sleep(700)
  check('toggle switches back to English LTR', (await page.evaluate(() => `${document.documentElement.lang}/${document.documentElement.dir}`)) === 'en/ltr')
  await context.close()

  /* ------------------------------------------------------------------ *
   * 2 · Persisted language via ?lang=ar                                *
   * ------------------------------------------------------------------ */
  const arContext = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const arPage = await arContext.newPage()
  wire(arPage, logs)
  await arPage.goto(baseUrl + '?lang=ar', { waitUntil: 'networkidle' })
  await sleep(600)
  check('?lang=ar boots directly into Arabic RTL', (await arPage.evaluate(() => `${document.documentElement.lang}/${document.documentElement.dir}`)) === 'ar/rtl')
  await arContext.close()

  /* ------------------------------------------------------------------ *
   * 3 · Mobile 390x844 — overflow, menu, gallery, lightbox             *
   * ------------------------------------------------------------------ */
  const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })
  const mp = await mobile.newPage()
  wire(mp, logs)
  await mp.goto(baseUrl, { waitUntil: 'networkidle' })
  await sleep(900)
  const m0 = await mp.evaluate(() => ({
    overflow: document.documentElement.scrollWidth <= window.innerWidth + 1,
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
    tabsFit: (() => {
      const el = document.querySelector('.stage-tabs')
      return el ? el.scrollWidth <= el.clientWidth + 1 : false
    })(),
    desktopNavHidden: getComputedStyle(document.querySelector('.desktop-nav')).display === 'none',
    menuBtnShown: getComputedStyle(document.querySelector('.menu-btn')).display !== 'none'
  }))
  check('no horizontal overflow (mobile)', m0.overflow, `scrollWidth ${m0.scrollWidth} vs ${m0.innerWidth}`)
  check('mobile stage tabs fit without scrolling', m0.tabsFit)
  check('mobile switches to hamburger nav', m0.desktopNavHidden && m0.menuBtnShown)
  check(
    'mobile collapses the mosaic and scrolls gallery filters in one row',
    await mp.evaluate(() => {
      const cards = [...document.querySelectorAll('.shot-card')]
      const a = cards[0]?.getBoundingClientRect().width || 0
      const b = cards[1]?.getBoundingClientRect().width || 0
      const filters = document.querySelector('.gallery-filters')
      return Math.abs(a - b) < 2 && !!filters && getComputedStyle(filters).flexWrap === 'nowrap' && filters.scrollWidth > filters.clientWidth
    })
  )
  await shot(mp, 'mobile-hero')

  await mp.locator('.menu-btn').click()
  await sleep(600)
  const menuOpen = await mp.evaluate(() => {
    const menu = document.getElementById('mobile-menu')
    const r = menu.getBoundingClientRect()
    return { open: menu.classList.contains('is-open'), visible: getComputedStyle(menu).visibility === 'visible', height: Math.round(r.height), links: menu.querySelectorAll('a').length }
  })
  check('mobile menu opens full height', menuOpen.open && menuOpen.visible && menuOpen.height > 600 && menuOpen.links >= 8, JSON.stringify(menuOpen))
  await shot(mp, 'mobile-menu')
  await mp.locator('.mobile-link', { hasText: 'Roadmap' }).click()
  await sleep(1100)
  const menuClosed = await mp.evaluate(() => {
    const menu = document.getElementById('mobile-menu')
    return { open: menu.classList.contains('is-open'), bodyLocked: document.body.style.overflow === 'hidden', roadmapTop: Math.round(document.getElementById('roadmap').getBoundingClientRect().top) }
  })
  check('mobile menu link closes menu and scrolls', !menuClosed.open && !menuClosed.bodyLocked && menuClosed.roadmapTop >= 0 && menuClosed.roadmapTop < 200, JSON.stringify(menuClosed))

  await scrollThrough(mp)
  const mImgs = await mp.evaluate(() => {
    const imgs = [...document.querySelectorAll('img')]
    return { broken: imgs.filter((i) => !i.complete || i.naturalWidth === 0).length, overflow: document.documentElement.scrollWidth <= window.innerWidth + 1 }
  })
  check('mobile loads all images without overflow', mImgs.broken === 0 && mImgs.overflow, JSON.stringify(mImgs))

  // mobile gallery lightbox
  await mp.locator('#gallery').scrollIntoViewIfNeeded()
  await sleep(600)
  await mp.locator('.shot-card').first().click()
  await mp.waitForSelector('.lightbox-dialog')
  await sleep(500)
  const mobileLb = await mp.evaluate(() => {
    const img = document.querySelector('.lightbox-img')
    const r = img.getBoundingClientRect()
    return { fits: r.width <= window.innerWidth && r.bottom <= window.innerHeight + 80, width: Math.round(r.width), height: Math.round(r.height), broken: !img.complete || img.naturalWidth === 0 }
  })
  check('mobile lightbox image fits viewport', mobileLb.fits && !mobileLb.broken, JSON.stringify(mobileLb))
  await shot(mp, 'mobile-lightbox')
  await mp.locator('.lightbox-tool').click()
  await sleep(650)
  const mobileZoom = await mp.evaluate(() => {
    const stage = document.querySelector('.lightbox-stage')
    const rect = stage.getBoundingClientRect()
    const dialog = document.querySelector('.lightbox-dialog').getBoundingClientRect()
    return {
      zoomed: stage.classList.contains('is-zoomed'),
      stageLeft: Math.round(rect.left),
      stageRight: Math.round(rect.right),
      dialogLeft: Math.round(dialog.left),
      innerWidth: window.innerWidth,
      scrollable: stage.scrollWidth > stage.clientWidth + 200 && stage.scrollHeight > stage.clientHeight + 50,
      overflow: document.documentElement.scrollWidth <= window.innerWidth + 1
    }
  })
  check(
    'mobile zoom stays inside the viewport and becomes pannable',
    mobileZoom.zoomed && mobileZoom.stageLeft >= 0 && mobileZoom.stageRight <= mobileZoom.innerWidth + 1 && mobileZoom.dialogLeft >= 0 && mobileZoom.scrollable && mobileZoom.overflow,
    JSON.stringify(mobileZoom)
  )
  await shot(mp, 'mobile-lightbox-zoom')
  await mp.locator('.lightbox-close').click()
  await sleep(400)
  check('mobile lightbox closes', (await mp.locator('.lightbox').count()) === 0)

  // mobile Arabic overflow
  await mp.goto(baseUrl + '?lang=ar', { waitUntil: 'networkidle' })
  await sleep(800)
  const mAr = await mp.evaluate(() => {
    const el = document.querySelector('.stage-tabs')
    return { dir: document.documentElement.dir, overflow: document.documentElement.scrollWidth <= window.innerWidth + 1, tabsFit: el ? el.scrollWidth <= el.clientWidth + 1 : false }
  })
  check('Arabic mobile has no overflow and tabs fit', mAr.dir === 'rtl' && mAr.overflow && mAr.tabsFit, JSON.stringify(mAr))
  await shot(mp, 'mobile-ar-hero')
  await mobile.close()

  /* ------------------------------------------------------------------ *
   * 3b · Tablet 834x1112 — layout switches cleanly                     *
   * ------------------------------------------------------------------ */
  const tablet = await browser.newContext({ viewport: { width: 834, height: 1112 } })
  const tp = await tablet.newPage()
  wire(tp, logs)
  await tp.goto(baseUrl, { waitUntil: 'networkidle' })
  await sleep(800)
  const t0 = await tp.evaluate(() => {
    const cols = (sel) => getComputedStyle(document.querySelector(sel)).gridTemplateColumns.split(' ').length
    return {
      overflow: document.documentElement.scrollWidth <= window.innerWidth + 1,
      chapterCols: cols('.chapter'),
      galleryCols: cols('.gallery-grid'),
      extrasCols: cols('.extras-grid'),
      worldsCols: cols('.worlds'),
      desktopNav: getComputedStyle(document.querySelector('.desktop-nav')).display,
      stageWidth: Math.round(document.querySelector('.stage').getBoundingClientRect().width),
      innerWidth: window.innerWidth
    }
  })
  check(
    'tablet 834px: no overflow, stacked chapters, 2-col gallery, compact nav',
    t0.overflow && t0.chapterCols === 1 && t0.galleryCols === 2 && t0.extrasCols === 1 && t0.worldsCols === 2 && t0.desktopNav === 'none' && Math.abs(t0.stageWidth - (t0.innerWidth - 28)) < 40,
    JSON.stringify(t0)
  )
  await shot(tp, 'tablet-hero')
  await tp.locator('#features .chapters').scrollIntoViewIfNeeded()
  await sleep(900)
  const tChapter = await tp.evaluate(() => {
    const chapter = document.querySelector('.chapter')
    const copy = chapter.querySelector('.chapter-copy').getBoundingClientRect()
    const visual = chapter.querySelector('.chapter-visual').getBoundingClientRect()
    return { stacked: visual.top >= copy.bottom - 2, imgWidth: Math.round(visual.width), chapterWidth: Math.round(chapter.getBoundingClientRect().width) }
  })
  check('tablet chapter stacks copy above a full-width screenshot', tChapter.stacked && tChapter.imgWidth > tChapter.chapterWidth * 0.9, JSON.stringify(tChapter))
  await shot(tp, 'tablet-chapter')
  await tablet.close()

  /* ------------------------------------------------------------------ *
   * 4 · Reduced motion preference                                      *
   * ------------------------------------------------------------------ */
  const reduce = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' })
  const rp = await reduce.newPage()
  wire(rp, logs)
  await rp.goto(baseUrl, { waitUntil: 'networkidle' })
  await sleep(500)
  const rm = await rp.evaluate(() => {
    const hidden = [...document.querySelectorAll('.reveal')].filter((el) => Number(getComputedStyle(el).opacity) < 0.9).length
    const ticker = getComputedStyle(document.querySelector('.ticker-track')).animationName
    const rings = getComputedStyle(document.querySelector('.hero-rings')).animationName
    return { hidden, ticker, rings }
  })
  check('reduced motion: content visible without scroll reveals', rm.hidden === 0, `${rm.hidden} hidden`)
  check('reduced motion: ticker + ring animations disabled', rm.ticker === 'none' && rm.rings === 'none', `${rm.ticker}/${rm.rings}`)
  check('reduced motion: hero stage does not auto-rotate', await rp.evaluate(() => document.querySelector('.stage')?.classList.contains('is-rotating') === false))
  check('reduced motion: progress rail hidden', await rp.evaluate(() => getComputedStyle(document.querySelector('.stage-tab-progress')).display === 'none'))
  await reduce.close()

  /* ------------------------------------------------------------------ *
   * 5 · Console / network hygiene                                      *
   * ------------------------------------------------------------------ */
  check('no console errors, page errors or failed requests', logs.length === 0, logs.slice(0, 4).join(' | '))
} catch (error) {
  console.error('VERIFY CRASHED:', error)
  failures.push(`crash: ${error.message}`)
} finally {
  await browser.close().catch(() => undefined)
  if (server) await new Promise((resolve) => server.httpServer.close(resolve))
}

const passed = checks.filter((c) => c.ok).length
console.log(`\n${passed}/${checks.length} checks passed`)
if (failures.length) {
  console.error('FAILURES:\n - ' + failures.join('\n - '))
  process.exit(1)
}
console.log('All checks passed.')
process.exit(0)
