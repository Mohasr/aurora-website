#!/usr/bin/env node
/**
 * Renders the 1200x630 social share card (public/og.png) from HTML using the
 * brand fonts, the real app icon and a real app screenshot. Run after
 * capture-screenshots.mjs:
 *
 *   node website/scripts/make-og.mjs
 */
import { mkdirSync, readFileSync, writeFileSync, unlinkSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { chromium } from 'playwright-core'

const websiteRoot = join(dirname(fileURLToPath(import.meta.url)), '..')

// Fonts are inlined as data URIs so the template works from a file:// page.
const font = (name) =>
  `data:font/woff2;base64,${readFileSync(join(websiteRoot, 'src', 'assets', 'fonts', name)).toString('base64')}`
const img = (rel) => pathToFileURL(join(websiteRoot, rel)).href

const html = `<!doctype html>
<html><head><meta charset="utf-8"><style>
@font-face { font-family: 'Space Grotesk'; src: url('${font('SpaceGrotesk.woff2')}') format('woff2'); font-weight: 300 700; }
@font-face { font-family: 'Inter'; src: url('${font('Inter.woff2')}') format('woff2'); font-weight: 100 900; }
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { width: 1200px; height: 630px; overflow: hidden; }
body {
  position: relative; background: #050507; color: #f5f2ea; font-family: 'Inter', sans-serif;
}
.glow-a { position: absolute; width: 760px; height: 560px; left: -160px; top: -220px; border-radius: 50%;
  background: radial-gradient(closest-side, rgba(232,176,75,.42), transparent 70%); filter: blur(60px); }
.glow-b { position: absolute; width: 560px; height: 560px; right: -160px; bottom: -260px; border-radius: 50%;
  background: radial-gradient(closest-side, rgba(192,132,252,.32), transparent 70%); filter: blur(70px); }
.grid { position: absolute; inset: 0;
  background-image: linear-gradient(rgba(255,255,255,.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.04) 1px, transparent 1px);
  background-size: 60px 60px;
  -webkit-mask-image: radial-gradient(ellipse 80% 80% at 30% 30%, black 10%, transparent 75%); }
.ring { position: absolute; border-radius: 50%; border: 1px solid rgba(232,176,75,.25); }
.ring.r1 { width: 420px; height: 420px; left: -120px; top: 300px; }
.ring.r2 { width: 300px; height: 300px; left: -60px; top: 360px; border-width: 10px; border-color: rgba(232,176,75,.16); }
.left { position: absolute; left: 64px; top: 56px; width: 500px; z-index: 2; }
.brand { display: flex; align-items: center; gap: 14px; }
.brand img { width: 52px; height: 52px; border-radius: 14px; box-shadow: 0 0 0 1px rgba(255,255,255,.1), 0 10px 30px -8px rgba(232,176,75,.55); }
.brand span { font-family: 'Space Grotesk', 'Inter', sans-serif; font-weight: 600; font-size: 20px; letter-spacing: .28em; }
.badge { display: inline-flex; align-items: center; gap: 9px; margin-top: 44px; padding: 9px 16px; border-radius: 999px;
  border: 1px solid rgba(232,176,75,.32); background: rgba(232,176,75,.08); color: #f6d58a; font-size: 15px; font-weight: 600; }
.dot { width: 8px; height: 8px; border-radius: 50%; background: #e8b04b; box-shadow: 0 0 12px #e8b04b; }
h1 { margin-top: 22px; font-family: 'Space Grotesk', sans-serif; font-weight: 500; font-size: 62px; line-height: 1.02; letter-spacing: -.045em; }
h1 em { font-style: normal; background: linear-gradient(100deg, #fbe9bd, #e8b04b 45%, #c0843a); -webkit-background-clip: text; color: transparent; }
p { margin-top: 22px; font-size: 19px; line-height: 1.55; color: #b7b2a6; max-width: 430px; }
.chips { display: flex; gap: 9px; margin-top: 26px; }
.chip { display: inline-flex; align-items: center; gap: 8px; padding: 8px 14px; border-radius: 999px; border: 1px solid rgba(255,255,255,.12);
  background: rgba(255,255,255,.04); font-size: 14px; font-weight: 600; color: #e9e5db; }
.chip i { width: 8px; height: 8px; border-radius: 50%; display: block; }
.url { position: absolute; left: 64px; bottom: 40px; font-size: 15px; color: #8b877d; z-index: 2; letter-spacing: .02em; }
.shot-wrap { position: absolute; right: -196px; top: 124px; width: 800px; z-index: 1; transform: rotate(-3.5deg);
  border-radius: 22px; overflow: hidden; border: 1px solid rgba(232,176,75,.35);
  box-shadow: 0 60px 120px -30px rgba(0,0,0,.95), 0 0 0 1px rgba(255,255,255,.06), 0 0 120px -10px rgba(232,176,75,.35); }
.shot-wrap img { display: block; width: 100%; height: auto; }
</style></head>
<body>
  <div class="glow-a"></div><div class="glow-b"></div><div class="grid"></div>
  <div class="ring r1"></div><div class="ring r2"></div>
  <div class="left">
    <div class="brand"><img src="${img('public/icon-512.png')}" alt=""><span>AURORA</span></div>
    <div class="badge"><span class="dot"></span>Coming soon to Windows</div>
    <h1>A <em>quieter home</em> for everything you love.</h1>
    <p>Games, music, podcasts and books in one beautifully calm desktop app.</p>
    <div class="chips">
      <span class="chip"><i style="background:#34d399"></i>Games</span>
      <span class="chip"><i style="background:#c084fc"></i>Music</span>
      <span class="chip"><i style="background:#fbbf24"></i>Podcasts</span>
      <span class="chip"><i style="background:#f87171"></i>Book</span>
    </div>
  </div>
  <div class="url">github.com/Mohasr</div>
  <div class="shot-wrap"><img src="${img('src/assets/screenshots/home.webp')}" alt=""></div>
</body></html>`

const tmp = join(websiteRoot, 'public', '.og-template.html')
writeFileSync(tmp, html)
mkdirSync(join(websiteRoot, 'public'), { recursive: true })

let browser
for (const channel of ['chrome', 'msedge', undefined]) {
  try {
    browser = await chromium.launch({ channel, headless: true })
    break
  } catch {
    /* next */
  }
}
if (!browser) throw new Error('No Chromium browser available to render the OG image')

const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 })
await page.goto(pathToFileURL(tmp).href, { waitUntil: 'load' })
const fontState = await page.evaluate(async () => {
  await Promise.all([
    document.fonts.load('500 62px "Space Grotesk"'),
    document.fonts.load('600 20px "Space Grotesk"'),
    document.fonts.load('400 19px "Inter"'),
    document.fonts.load('600 14px "Inter"')
  ])
  await document.fonts.ready
  return [...document.fonts].map((f) => `${f.family} ${f.weight} ${f.status}`)
})
console.log('fonts:', fontState.join(' | '))
await new Promise((r) => setTimeout(r, 400))
await page.screenshot({ path: join(websiteRoot, 'public', 'og.png'), type: 'png' })
await browser.close()
try {
  unlinkSync(tmp)
} catch {
  /* ignore */
}
console.log('Wrote public/og.png')
