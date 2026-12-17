#!/usr/bin/env node
/**
 * Start/stop the isolated demo app that powers local previews and screenshots.
 *   node website/scripts/demo-app.mjs start
 *   node website/scripts/demo-app.mjs stop
 */
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { DEMO, sleep, spawnDemoApp, stopDemoApp, waitForCdp } from './lib/demo.mjs'

const command = process.argv[2] || 'start'
const port = Number(process.env.AURORA_DEMO_PORT || 9231)

if (command === 'stop') {
  stopDemoApp()
  console.log('[demo-app] stopped')
  process.exit(0)
}

if (command === 'start') {
  const pid = spawnDemoApp(port)
  writeFileSync(join(DEMO, 'app.pid'), String(pid))
  const ready = await waitForCdp(port, 60000)
  await sleep(1500)
  if (!ready) {
    console.error('[demo-app] CDP did not become ready')
    process.exit(1)
  }
  console.log(`[demo-app] started pid=${pid} cdp=http://127.0.0.1:${port}`)
  process.exit(0)
}

console.error('Usage: node website/scripts/demo-app.mjs start|stop')
process.exit(1)
