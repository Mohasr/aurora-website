#!/usr/bin/env node
/**
 * Resets the isolated Aurora demo profile used for the website screenshots.
 *
 *   node website/scripts/reset-demo.mjs          rebuild the profile (keeps cached assets + media)
 *   node website/scripts/reset-demo.mjs --all    wipe website/.demo completely, then refetch + reseed
 *
 * Only ever touches files under website/.demo — never %APPDATA%/aurora-launcher.
 */
import { existsSync, rmSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'
import { DEMO, PROFILE, stopDemoApp, websiteRoot, sleep } from './lib/demo.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const all = process.argv.includes('--all')
const node = process.execPath

stopDemoApp()
await sleep(800)

if (all) {
  console.log('[reset] removing', DEMO)
  rmSync(DEMO, { recursive: true, force: true })
  execFileSync(node, [join(here, 'prepare-assets.mjs')], { stdio: 'inherit', cwd: websiteRoot })
} else {
  if (existsSync(PROFILE)) rmSync(PROFILE, { recursive: true, force: true })
}

execFileSync(node, [join(here, 'seed-demo.mjs')], { stdio: 'inherit', cwd: websiteRoot })
console.log('[reset] demo profile is ready:', PROFILE)
