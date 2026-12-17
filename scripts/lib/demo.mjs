/**
 * Shared helpers for the isolated website demo app.
 * The demo profile lives in website/.demo/profile and never touches the
 * production user-data directory (%APPDATA%/aurora-launcher).
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawn, execFileSync } from 'node:child_process'
import { createRequire } from 'node:module'

const here = dirname(fileURLToPath(import.meta.url))
export const websiteRoot = resolve(here, '..', '..')
export const repoRoot = resolve(websiteRoot, '..')
export const desktopRoot = join(repoRoot, 'apps', 'desktop')
const require = createRequire(join(desktopRoot, 'package.json'))
export const { chromium } = require('playwright-core')

export const DEMO = join(websiteRoot, '.demo')
export const CACHE = join(DEMO, 'cache')
export const MEDIA = join(DEMO, 'media')
export const PROFILE = join(DEMO, 'profile')
export const ELECTRON = join(desktopRoot, 'node_modules', 'electron', 'dist', 'electron.exe')
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

export async function waitForCdp(port, timeoutMs = 60000) {
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    try {
      const r = await fetch(`http://127.0.0.1:${port}/json/version`)
      if (r.ok) return true
    } catch {
      /* not ready */
    }
    await sleep(350)
  }
  return false
}

/** Spawns Electron detached against the isolated demo profile. */
export function spawnDemoApp(port = 9231) {
  if (!existsSync(PROFILE)) throw new Error('Demo profile missing. Run website/scripts/seed-demo.mjs first.')
  const env = { ...process.env, AURORA_USER_DATA: PROFILE, LAUNCHER_USER_DATA: PROFILE }
  const child = spawn(
    ELECTRON,
    [
      '.',
      `--remote-debugging-port=${port}`,
      '--disable-background-timer-throttling',
      '--disable-backgrounding-occluded-windows',
      '--disable-renderer-backgrounding',
      '--disable-features=CalculateNativeWinOcclusion'
    ],
    { cwd: desktopRoot, env, detached: true, stdio: 'ignore' }
  )
  child.unref()
  return child.pid
}

export function killPid(pid) {
  if (!pid) return
  try {
    execFileSync('taskkill', ['/PID', String(pid), '/T', '/F'], { stdio: 'ignore' })
  } catch {
    /* already gone */
  }
}

export function readPidFile() {
  try {
    const pid = Number(readFileSync(join(DEMO, 'app.pid'), 'utf8').trim())
    return Number.isFinite(pid) && pid > 0 ? pid : null
  } catch {
    return null
  }
}

export function stopDemoApp() {
  const pid = readPidFile()
  if (pid) killPid(pid)
  try {
    const p = join(DEMO, 'app.pid')
    if (existsSync(p)) writeFileSync(p, '')
  } catch {
    /* ignore */
  }
}

/**
 * Launches the app (in the foreground of this Node process), waits for CDP and
 * returns the Playwright page plus a stop() helper. Used by screenshot capture.
 */
export async function launchDemoApp({ port = 9231, settleMs = 3500 } = {}) {
  if (!existsSync(PROFILE)) throw new Error('Demo profile missing. Run website/scripts/seed-demo.mjs first.')
  const env = { ...process.env, AURORA_USER_DATA: PROFILE, LAUNCHER_USER_DATA: PROFILE }
  const child = spawn(
    ELECTRON,
    [
      '.',
      `--remote-debugging-port=${port}`,
      '--disable-background-timer-throttling',
      '--disable-backgrounding-occluded-windows',
      '--disable-renderer-backgrounding',
      '--disable-features=CalculateNativeWinOcclusion'
    ],
    { cwd: desktopRoot, env, stdio: 'ignore' }
  )
  const ready = await waitForCdp(port, 60000)
  if (!ready) {
    killPid(child.pid)
    throw new Error('Electron CDP endpoint did not become ready')
  }
  await sleep(settleMs)
  const browser = await chromium.connectOverCDP(`http://127.0.0.1:${port}`)
  const ctx = browser.contexts()[0]
  const page = ctx.pages().find((p) => /index\.html/.test(p.url())) || ctx.pages()[0]
  await page.waitForFunction(() => Boolean(window.launcher?.library?.list), null, { timeout: 45000 })
  const stop = async () => {
    await browser.close().catch(() => undefined)
    killPid(child.pid)
    await sleep(1500)
  }
  return { child, browser, page, ctx, stop, port }
}

/** Resize the Electron window through the browser-level CDP session. */
export async function resizeWindow(port, page, width, height) {
  const version = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json()
  const browserWs = version.webSocketDebuggerUrl
  // Use Playwright's CDP session for the page target; Browser.* commands work there.
  const session = await page.context().newCDPSession(page)
  try {
    const { windowId } = await session.send('Browser.getWindowForTarget')
    await session.send('Browser.setWindowBounds', {
      windowId,
      bounds: { left: 40, top: 20, width, height, windowState: 'normal' }
    })
  } finally {
    await session.detach().catch(() => undefined)
  }
  void browserWs
  await sleep(500)
}
