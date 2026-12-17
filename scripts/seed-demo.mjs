#!/usr/bin/env node
/**
 * Reproducible isolated demo profile for the official Aurora website.
 *
 * Run `node website/scripts/prepare-assets.mjs` first, then this script.
 * Never touches %APPDATA%/aurora-launcher (the personal production database).
 * Everything lives under website/.demo/ and can be reset with one command:
 *
 *   node website/scripts/reset-demo.mjs   (or delete website/.demo)
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync, copyFileSync } from 'node:fs'
import { mkdir, readFile, rm, writeFile, copyFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawn, execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { createRequire } from 'node:module'
import { DatabaseSync } from 'node:sqlite'

const here = dirname(fileURLToPath(import.meta.url))
const websiteRoot = resolve(here, '..')
const repoRoot = resolve(websiteRoot, '..')
const desktopRoot = join(repoRoot, 'apps', 'desktop')
const require = createRequire(join(desktopRoot, 'package.json'))
const { chromium } = require('playwright-core')

const DEMO = join(websiteRoot, '.demo')
const CACHE = join(DEMO, 'cache')
const MEDIA = join(DEMO, 'media')
const PROFILE = join(DEMO, 'profile')
const ELECTRON = join(desktopRoot, 'node_modules', 'electron', 'dist', 'electron.exe')
const PORT = 9231
const CDP = `http://127.0.0.1:${PORT}`
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

const GAMES = [
  ['cyberpunk-2077', 'Cyberpunk 2077', '1091500', ['Action', 'RPG', 'Open World'], ['Cyberpunk', 'Story Rich', 'Singleplayer'], ['CD Projekt Red'], ['CD Projekt'], 2020, '2020-12-10', 4.4, 86, true, 142.5, 1, true, false, 38],
  ['god-of-war', 'God of War', '1593500', ['Action', 'Adventure', 'Hack & Slash'], ['Mythology', 'Story Rich', 'Singleplayer'], ['Santa Monica Studio'], ['PlayStation PC LLC'], 2022, '2022-01-14', 4.8, 94, true, 64.2, 4, true, true, 24],
  ['god-of-war-ragnarok', 'God of War Ragnarök', '2322010', ['Action', 'Adventure', 'Hack & Slash'], ['Mythology', 'Story Rich', 'Singleplayer'], ['Santa Monica Studio'], ['PlayStation PC LLC'], 2024, '2024-09-19', 4.7, 93, true, 31.8, 2, true, false, 12],
  ['witcher-3', 'The Witcher 3: Wild Hunt', '292030', ['RPG', 'Action', 'Open World'], ['Fantasy', 'Story Rich', 'Choices Matter'], ['CD Projekt Red'], ['CD Projekt Red'], 2015, '2015-05-19', 4.9, 93, true, 187.4, 21, true, true, 47],
  ['bloodborne', 'Bloodborne', null, ['Action', 'RPG', 'Souls-like'], ['Dark Fantasy', 'Gothic', 'Difficult'], ['FromSoftware'], ['Sony Interactive Entertainment'], 2015, '2015-03-24', 4.8, 92, true, 96.7, 34, false, true, 29],
  ['dark-souls-3', 'Dark Souls III', '374320', ['Action', 'RPG', 'Souls-like'], ['Dark Fantasy', 'Difficult', 'Atmospheric'], ['FromSoftware'], ['Bandai Namco Entertainment'], 2016, '2016-04-12', 4.6, 89, true, 118.3, 66, false, true, 33],
  ['elden-ring', 'Elden Ring', '1245620', ['Action', 'RPG', 'Open World'], ['Dark Fantasy', 'Difficult', 'Exploration'], ['FromSoftware'], ['Bandai Namco Entertainment'], 2022, '2022-02-25', 4.9, 94, true, 221.6, 3, true, false, 62],
  ['sekiro', 'Sekiro: Shadows Die Twice', '814380', ['Action', 'Adventure', 'Souls-like'], ['Feudal Japan', 'Difficult', 'Singleplayer'], ['FromSoftware'], ['Activision'], 2019, '2019-03-22', 4.7, 90, false, 54.1, 112, false, true, 18],
  ['red-dead-2', 'Red Dead Redemption 2', '1174180', ['Action', 'Adventure', 'Open World'], ['Western', 'Story Rich', 'Atmospheric'], ['Rockstar Games'], ['Rockstar Games'], 2019, '2019-12-05', 4.9, 93, true, 173.9, 12, true, false, 41],
  ['ghost-of-tsushima', 'Ghost of Tsushima', '2215430', ['Action', 'Adventure', 'Open World'], ['Samurai', 'Story Rich', 'Atmospheric'], ['Sucker Punch Productions'], ['PlayStation PC LLC'], 2024, '2024-05-16', 4.6, 89, true, 48.5, 7, false, false, 15],
  ['resident-evil-4', 'Resident Evil 4', '2050650', ['Survival Horror', 'Action', 'Third Person'], ['Horror', 'Story Rich', 'Atmospheric'], ['Capcom'], ['Capcom'], 2023, '2023-03-24', 4.7, 93, true, 27.6, 9, false, true, 11],
  ['black-myth-wukong', 'Black Myth: Wukong', '2358720', ['Action', 'RPG', 'Souls-like'], ['Mythology', 'Action', 'Atmospheric'], ['Game Science'], ['Game Science'], 2024, '2024-08-20', 4.5, 82, false, 16.2, 58, false, false, 6]
].map((g) => ({
  key: g[0], title: g[1], steam: g[2], genres: g[3], themes: g[4], developers: g[5], publishers: g[6],
  year: g[7], releaseDate: g[8], rating: g[9], metacritic: g[10], installed: g[11], playtimeHours: g[12],
  lastPlayedDaysAgo: g[13], favorite: g[14], completed: g[15], launchCount: g[16]
}))

const DESCRIPTIONS = {
  'cyberpunk-2077':
    'Night City is a sprawling megacity obsessed with power, glamour and body modification. As V, a mercenary outlaw chasing a unique implant that holds the key to immortality, you shape the story through every choice.',
  'god-of-war':
    'Kratos returns to the Norse wilds with his son Atreus. A grounded, cinematic journey about family, legacy and the cost of violence, told through one unbroken camera.',
  'god-of-war-ragnarok':
    'Fimbulwinter is drawing to a close. Kratos and Atreus must travel across the Nine Realms in search of answers while Asgard prepares for war.',
  'witcher-3':
    'Geralt of Rivia, a monster hunter for hire, embarks on an epic journey across the Continent to find Ciri, the Child of Prophecy, while war rages around him.',
  bloodborne:
    'Face your fears in the gothic city of Yharnam, where a mysterious endemic illness has spread. Bloodborne blends precise, aggressive combat with a haunting world of cosmic horror.',
  'dark-souls-3':
    'The Age of Fire is ending. Travel through the decaying kingdom of Lothric and face the Lords of Cinder in a defining dark-fantasy action RPG.',
  'elden-ring':
    'Rise, Tarnished, and be guided by grace to brandish the power of the Elden Ring in the Lands Between. An open-world action RPG shaped by Hidetaka Miyazaki and George R. R. Martin.',
  sekiro:
    'Explore late 1500s Sengoku Japan as a battle-hardened warrior bound to protect his young lord. Master posture, parries and prosthetics in a razor-sharp action adventure.',
  'red-dead-2':
    'America, 1899. The frontier is fading and the age of outlaws is ending. Arthur Morgan and the Van der Linde gang are forced to flee across a vast, living world.',
  'ghost-of-tsushima':
    'In 1274, the Mongol empire devastates Tsushima Island. Jin Sakai, the last surviving samurai, must abandon tradition and become the Ghost to protect his people.',
  'resident-evil-4':
    'Six years after the Raccoon City incident, Leon S. Kennedy is sent to rescue the president’s daughter from a secluded European village. A modern reimagining of the survival-horror classic.',
  'black-myth-wukong':
    'Inspired by the classic Chinese novel Journey to the West, step into the shoes of the Destined One on a mythic action-RPG adventure through a world of gods and demons.'
}

const BOOK_META = [
  ['great-gatsby', 'The Great Gatsby', 'F. Scott Fitzgerald', '1925', 'en', 180, 'A vivid portrait of the Jazz Age and one man’s impossible dream, told through the eyes of his neighbor Nick Carraway.'],
  ['nineteen-eighty-four', '1984', 'George Orwell', '1949', 'en', 328, 'Winston Smith works for the Ministry of Truth, rewriting history in a world where language itself is being reshaped by power.'],
  ['dune', 'Dune', 'Frank Herbert', '1965', 'en', 688, 'On the desert planet Arrakis, young Paul Atreides is drawn into a struggle for power, survival and the future of humanity.'],
  ['foundation', 'Foundation', 'Isaac Asimov', '1951', 'en', 244, 'A mathematician predicts the fall of a galactic empire and creates a foundation to shorten the dark age that will follow.'],
  ['thinking-fast-and-slow', 'Thinking, Fast and Slow', 'Daniel Kahneman', '2011', 'en', 499, 'A tour of the two systems that drive the way we think — intuitive, fast and emotional versus deliberate, slow and logical.'],
  ['pragmatic-programmer', 'The Pragmatic Programmer', 'Andrew Hunt', '2019', 'en', 352, 'Timeless advice for software craftspeople: pragmatic habits, careful trade-offs and the mindset behind durable code.'],
  ['clean-architecture', 'Clean Architecture', 'Robert C. Martin', '2017', 'en', 432, 'A practical guide to structuring software around boundaries, use cases and maintainable architecture.'],
  ['meditations', 'Meditations', 'Marcus Aurelius', '180', 'en', 254, 'Private notes from the Roman emperor on duty, resilience, friendship and living with integrity.'],
  ['the-prophet', 'The Prophet', 'Kahlil Gibran', '1923', 'en', 107, 'Poetic meditations on love, work, freedom and joy, gathered through the voice of a departing prophet.'],
  ['sapiens', 'Sapiens: A Brief History of Humankind', 'Yuval Noah Harari', '2011', 'en', 498, 'A sweeping account of how an ordinary ape became the planet’s dominant species through shared stories.'],
  ['silk-roads', 'The Silk Roads: A New History of the World', 'Peter Frankopan', '2015', 'en', 645, 'A reimagining of world history told from the crossroads of Asia, the Middle East and the Mediterranean.'],
  ['atomic-habits', 'Atomic Habits', 'James Clear', '2018', 'en', 320, 'A practical framework for building good habits and breaking bad ones through small, compounding changes.'],
  ['deep-work', 'Deep Work', 'Cal Newport', '2016', 'en', 304, 'Rules for cultivating focused, distraction-free work in a world designed to fragment attention.'],
  ['art-of-war', 'The Art of War', 'Sun Tzu', '1910', 'en', 68, 'The classic treatise on strategy, leadership and reading a situation before the first move is made.'],
  ['frankenstein', 'Frankenstein', 'Mary Shelley', '1818', 'en', 288, 'Victor Frankenstein creates life from death and must live with the consequences of what he has made.']
].map((b) => ({ key: b[0], title: b[1], author: b[2], year: b[3], language: b[4], pages: b[5], description: b[6] }))

function mulberry32(seed) {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const slug = (s) => s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 70)

async function launchApp() {
  const env = { ...process.env, AURORA_USER_DATA: PROFILE, LAUNCHER_USER_DATA: PROFILE }
  const child = spawn(
    ELECTRON,
    ['.', `--remote-debugging-port=${PORT}`, '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding', '--disable-features=CalculateNativeWinOcclusion'],
    { cwd: desktopRoot, env, stdio: 'ignore' }
  )
  const deadline = Date.now() + 60000
  let ready = false
  while (Date.now() < deadline) {
    try {
      const r = await fetch(`${CDP}/json/version`)
      if (r.ok) {
        ready = true
        break
      }
    } catch {
      /* wait */
    }
    await sleep(400)
  }
  if (!ready) throw new Error('CDP did not become ready')
  await sleep(3500)
  const browser = await chromium.connectOverCDP(CDP)
  const ctx = browser.contexts()[0]
  const page = ctx.pages().find((p) => /index\.html/.test(p.url())) || ctx.pages()[0]
  await page.waitForFunction(() => Boolean(window.launcher?.music?.addFolder), null, { timeout: 45000 })
  return { child, browser, page }
}

function killApp(child) {
  try {
    execFileSync('taskkill', ['/PID', String(child.pid), '/T', '/F'], { stdio: 'ignore' })
  } catch {
    try {
      child.kill()
    } catch {
      /* already gone */
    }
  }
}

async function scanPhase() {
  console.log('[seed] launch #1 (scan music + books)')
  const { child, browser, page } = await launchApp()
  try {
    await page.evaluate(() => {
      const b = Array.from(document.querySelectorAll('button')).find((x) => /Skip Setup/i.test(x.textContent || ''))
      if (b) b.click()
    })
    await sleep(500)
    const musicDir = join(MEDIA, 'music').replace(/\\/g, '/')
    const booksDir = join(MEDIA, 'books').replace(/\\/g, '/')
    const cacheDir = join(CACHE).replace(/\\/g, '/')
    const result = await page.evaluate(async ({ musicDir, booksDir, cacheDir }) => {
      const api = window.launcher.music
      const sources = await api.listSources()
      let source = sources.find((s) => s.kind === 'local-folder' && String(s.path || '').toLowerCase() === musicDir.toLowerCase())
      if (!source) {
        const added = await api.addFolder(musicDir)
        source = { id: added.id }
      }
      await api.scanLocal(source.id)
      let tracks = []
      const deadline = Date.now() + 120000
      while (Date.now() < deadline) {
        const busy = await api.scanStatus().catch(() => false)
        tracks = await api.tracks()
        if (!busy && tracks.length >= 38) break
        await new Promise((r) => setTimeout(r, 500))
      }
      const byKey = (artist, title) => tracks.find((t) => t.title === title && t.artist === artist)
      const playlistDefs = [
        {
          name: 'Late Night Jazz',
          description: 'Slow-burning standards and after-hours horns for a quiet room.',
          icon: 'moon', accent: '#c9a25f', cover: `${cacheDir}/music/bohren-and-der-club-of-gore-sunset-mission.jpg`,
          picks: [['Bohren & der Club of Gore', 'Prowler'], ['Bohren & der Club of Gore', 'On Demon Wings'], ['Miles Davis', 'Blue In Green'], ['Miles Davis', 'So What'], ['Norah Jones', 'Come Away With Me'], ['Laufey', 'Bewitched']]
        },
        {
          name: 'Ambient Focus',
          description: 'Soft pianos and wide atmospheres for deep, uninterrupted work.',
          icon: 'headphones', accent: '#6fa8ff', cover: `${cacheDir}/music/hania-rani-esja.jpg`,
          picks: [['Hania Rani', 'Eden'], ['Hania Rani', 'Sun'], ['Nils Frahm', 'Says'], ['Nils Frahm', 'Said and Done'], ['Brian Eno', 'An Ending (Ascent)'], ['Tycho', 'Dive']]
        },
        {
          name: 'Lo-Fi Sundays',
          description: 'Warm beats, dusty keys and nowhere in particular to be.',
          icon: 'sun', accent: '#e8b04b', cover: `${cacheDir}/music/jinsang-life.jpg`,
          picks: [['Jinsang', 'Genesis'], ['Jinsang', 'Bliss'], ['Jinsang', 'Herewego'], ['Jinsang', 'Affection'], ['Laufey', 'From The Start'], ['Laufey', 'Promise']]
        },
        {
          name: 'Classical Evenings',
          description: 'Minimal piano and chamber stillness for the end of the day.',
          icon: 'music', accent: '#a78bfa', cover: `${cacheDir}/music/ludovico-einaudi-una-mattina.jpg`,
          picks: [['Ludovico Einaudi', 'Una Mattina'], ['Ludovico Einaudi', 'Ora'], ['Ludovico Einaudi', 'Resta Con Me'], ['Hania Rani', 'Esja'], ['Hania Rani', 'Biesy'], ['Nils Frahm', 'Familiar']]
        },
        {
          name: 'Arabic Classics',
          description: 'The songs everyone in the car already knows by heart.',
          icon: 'star', accent: '#34d399', cover: `${cacheDir}/music/amr-diab-tamally-maak.jpg`,
          picks: [['Amr Diab', 'Tamly Maak'], ['Amr Diab', 'El Alem Allah'], ['Amr Diab', 'Keda Einy Einak'], ['Amr Diab', 'Senen']]
        },
        {
          name: 'Aurora Essentials',
          description: 'A little of everything that plays best inside Aurora.',
          icon: 'sparkles', accent: '#f472b6', cover: `${cacheDir}/music/laufey-bewitched.jpg`,
          picks: [['Laufey', 'From The Start'], ['Amr Diab', 'Tamly Maak'], ['Miles Davis', 'So What'], ['Hania Rani', 'Sun'], ['Tycho', 'A Walk'], ['Bohren & der Club of Gore', 'Midnight Walker'], ['Ludovico Einaudi', 'Una Mattina'], ['Jinsang', 'Genesis']]
        }
      ]
      const existing = await api.playlists()
      const out = []
      for (const def of playlistDefs) {
        let pl = existing.find((p) => p.name === def.name)
        if (!pl) pl = await api.createPlaylist({ name: def.name, description: def.description, icon: def.icon, accent: def.accent })
        const have = new Set(await api.playlistMembership(pl.id))
        for (const [artist, title] of def.picks) {
          const t = byKey(artist, title)
          if (t && !have.has(t.id)) await api.addToPlaylist(pl.id, t.id)
        }
        try { await api.setPlaylistImage(pl.id, def.cover) } catch (e) { console.warn('[seed] playlist image failed', def.name, String(e)) }
        out.push({ name: pl.name, count: (await api.playlistTracks(pl.id)).length })
      }
      const favoritePicks = [
        ['Laufey', 'From The Start'], ['Laufey', 'Valentine'], ['Laufey', 'Bewitched'],
        ['Amr Diab', 'Tamly Maak'], ['Amr Diab', 'Nour El Ein'],
        ['Miles Davis', 'So What'], ['Miles Davis', 'Blue In Green'],
        ['Bohren & der Club of Gore', 'Prowler'], ['Bohren & der Club of Gore', 'Midnight Walker'],
        ['Hania Rani', 'Eden'], ['Hania Rani', 'Sun'],
        ['Nils Frahm', 'Says'], ['Brian Eno', 'An Ending (Ascent)'], ['Tycho', 'A Walk'],
        ['Ludovico Einaudi', 'Una Mattina'], ['Jinsang', 'Bliss'], ['Norah Jones', "Don't Know Why"]
      ].map(([a, t]) => byKey(a, t)).filter(Boolean)
      for (const fav of favoritePicks) {
        const r = await api.toggleFavorite(fav.id)
        if (!r?.favorite) await api.toggleFavorite(fav.id)
      }
      // Books scan
      let books = null
      let bookError = null
      try { books = await window.launcher.books.scan(booksDir) } catch (e) { bookError = String(e) }
      return {
        tracks: tracks.length,
        playlists: out,
        favorites: favoritePicks.length,
        books: books ? { count: books.count, formats: books.formats, items: books.items.map((b) => ({ title: b.title, path: b.path, format: b.format })) } : null,
        bookError
      }
    }, { musicDir, booksDir, cacheDir })
    console.log('[seed] scanned:', JSON.stringify(result).slice(0, 1200))
    writeFileSync(join(DEMO, 'scan-result.json'), JSON.stringify(result, null, 2))
    if (!result.tracks || result.tracks < 35) throw new Error('music scan failed: ' + result.tracks)
    if (!result.books || result.books.count < 13) throw new Error('book scan failed')
  } finally {
    await browser.close().catch(() => undefined)
    killApp(child)
    await sleep(2500)
  }
}

function hashMedia(url) {
  const ext = (() => {
    try {
      const p = new URL(url).pathname
      const e = p.slice(p.lastIndexOf('.'))
      return /^\.[a-z0-9]{2,5}$/i.test(e) ? e : '.jpg'
    } catch {
      return '.jpg'
    }
  })()
  return createHash('sha1').update(url).digest('hex').slice(0, 24) + ext
}

async function cacheArtwork(profile, url, sourceFile) {
  const dir = join(profile, 'artwork-cache')
  mkdirSync(dir, { recursive: true })
  const name = hashMedia(url)
  const dest = join(dir, name)
  if (!existsSync(dest)) copyFileSync(sourceFile, dest)
  return { mediaUrl: `media://artwork/${name}`, name }
}

function gameEntry(game, art, now) {
  const playtimeSeconds = Math.round(game.playtimeHours * 3600)
  const lastPlayedAt = new Date(now - game.lastPlayedDaysAgo * 86400000 - 4 * 3600000).toISOString()
  const firstPlayedAt = new Date(now - Math.min(86, 20 + game.launchCount * 2) * 86400000).toISOString()
  return {
    id: `game-${game.key}`,
    metadata: {
      title: game.title,
      sortTitle: game.title,
      description: DESCRIPTIONS[game.key] || `${game.title} — a library entry in the Aurora demo profile.`,
      releaseDate: game.releaseDate,
      year: game.year,
      genres: game.genres,
      themes: game.themes,
      developers: game.developers,
      publishers: game.publishers,
      franchises: [],
      platforms: ['PC'],
      rating: game.rating,
      ratingCount: 2400 + (game.year % 97) * 31,
      metacritic: game.metacritic,
      artwork: {
        auto: {
          cover: art.cover,
          poster: art.cover,
          hero: art.hero,
          background: art.hero,
          banner: art.hero
        },
        override: {}
      },
      providerIds: game.steam ? { steam: game.steam } : {},
      sources: { description: 'curated', artwork: 'official' }
    },
    local: {
      installed: game.installed,
      playtimeSeconds,
      firstPlayedAt,
      lastPlayedAt,
      launchCount: game.launchCount,
      pinned: game.favorite && game.key === 'cyberpunk-2077',
      pinOrder: game.favorite && game.key === 'cyberpunk-2077' ? 0 : -1,
      completed: game.completed
    },
    addedAt: firstPlayedAt,
    favorite: game.favorite,
    importedFrom: { source: 'showcase', id: `demo:${game.key}` }
  }
}

function generateSessions(game, now) {
  const rand = mulberry32(game.key.split('').reduce((a, c) => a + c.charCodeAt(0), 7))
  const total = Math.round(game.playtimeHours * 3600)
  const count = game.launchCount
  const weights = Array.from({ length: count }, (_, i) => 0.55 + rand() * 0.9 + (i === count - 1 ? 0.3 : 0))
  const sumW = weights.reduce((a, b) => a + b, 0)
  const durations = weights.map((w) => Math.max(900, Math.round((total * w) / sumW / 60) * 60))
  let diff = total - durations.reduce((a, b) => a + b, 0)
  durations[durations.length - 1] += diff
  const sessions = []
  for (let i = 0; i < count; i++) {
    let daysAgo
    if (i === count - 1) {
      daysAgo = game.lastPlayedDaysAgo
    } else {
      const span = Math.min(105, 18 + count * 3)
      daysAgo = game.lastPlayedDaysAgo + Math.floor(rand() * span)
    }
    const hour = 18 + Math.floor(rand() * 6)
    const minute = Math.floor(rand() * 60)
    const start = new Date(now - daysAgo * 86400000)
    start.setHours(hour, minute, 0, 0)
    if (start.getTime() > now - 10 * 60000) start.setTime(now - 3 * 3600000)
    const duration = durations[i]
    const end = new Date(start.getTime() + duration * 1000)
    sessions.push({
      id: `sess-${game.key}-${i + 1}`,
      game_id: `game-${game.key}`,
      started_at: start.toISOString(),
      ended_at: end.toISOString(),
      duration_seconds: duration,
      status: 'completed',
      profile_id: 'default'
    })
  }
  sessions.sort((a, b) => Date.parse(a.started_at) - Date.parse(b.started_at))
  // Ensure the most recent session is really the latest (hero selection)
  return sessions
}

async function directPhase(scanData) {
  console.log('[seed] direct seed library + DB...')
  writeFileSync(join(DEMO, 'scan-result.json'), JSON.stringify(scanData, null, 2))
  const now = Date.now()
  const artworkIndexPath = join(PROFILE, 'artwork-cache', 'index.json')
  let artworkIndex = {}
  try { artworkIndex = JSON.parse(readFileSync(artworkIndexPath, 'utf8')) } catch { /* new */ }

  const entries = []
  const allSessions = []
  for (const game of GAMES) {
    const coverFile = join(CACHE, 'games', game.key, 'cover.jpg')
    const heroFile = join(CACHE, 'games', game.key, 'hero.jpg')
    const coverUrl = game.steam ? `https://cdn.cloudflare.steamstatic.com/steam/apps/${game.steam}/library_600x900.jpg` : `https://aurora.demo/bloodborne/cover.jpg`
    const heroUrl = game.steam ? `https://cdn.cloudflare.steamstatic.com/steam/apps/${game.steam}/library_hero.jpg` : `https://aurora.demo/bloodborne/hero.jpg`
    const cover = await cacheArtwork(PROFILE, coverUrl, coverFile)
    const hero = await cacheArtwork(PROFILE, heroUrl, heroFile)
    artworkIndex[cover.name] = coverUrl
    artworkIndex[hero.name] = heroUrl
    const entry = gameEntry(game, { cover: cover.mediaUrl, hero: hero.mediaUrl }, now)
    entries.push(entry)
    const sessions = generateSessions(game, now)
    // Keep library playtime consistent with generated sessions
    entry.local.playtimeSeconds = sessions.reduce((a, s) => a + s.duration_seconds, 0)
    entry.local.launchCount = sessions.length
    entry.local.firstPlayedAt = sessions[0].started_at
    entry.local.lastPlayedAt = sessions[sessions.length - 1].started_at
    allSessions.push(...sessions)
  }
  mkdirSync(join(PROFILE, 'artwork-cache'), { recursive: true })
  writeFileSync(artworkIndexPath, JSON.stringify(artworkIndex, null, 2))
  writeFileSync(join(PROFILE, 'library.json'), JSON.stringify({ version: 1, entries, sessions: [] }, null, 2))

  const db = new DatabaseSync(join(PROFILE, 'aurora.db'))
  db.exec('BEGIN IMMEDIATE')
  try {
    db.exec("DELETE FROM game_sessions WHERE profile_id = 'default' OR profile_id IS NULL")
    db.exec("DELETE FROM game_playtime WHERE profile_id = 'default'")
    db.exec("DELETE FROM profile_games WHERE profile_id = 'default'")
    db.exec("DELETE FROM collection_games WHERE profile_id = 'default'")
    db.exec("DELETE FROM collections WHERE type = 'manual' AND profile_id = 'default'")

    const insSession = db.prepare(
      'INSERT INTO game_sessions (id, game_id, started_at, ended_at, duration_seconds, status, executable_path, process_id, created_at, profile_id, install_id, paused_at, total_paused_seconds) VALUES (?, ?, ?, ?, ?, ?, NULL, NULL, ?, ?, NULL, NULL, 0)'
    )
    for (const s of allSessions) insSession.run(s.id, s.game_id, s.started_at, s.ended_at, s.duration_seconds, s.status, s.started_at, s.profile_id)

    const insPlaytime = db.prepare(
      'INSERT INTO game_playtime (profile_id, game_id, local_tracked_seconds, imported_seconds, first_played_at, last_played_at, session_count, updated_at) VALUES (?, ?, ?, 0, ?, ?, ?, ?)'
    )
    const insProfileGame = db.prepare('INSERT INTO profile_games (profile_id, game_id, favorite, pinned, pin_order, completed) VALUES (?, ?, ?, ?, ?, ?)')
    for (const entry of entries) {
      const local = entry.local
      insPlaytime.run('default', entry.id, local.playtimeSeconds, local.firstPlayedAt, local.lastPlayedAt, local.launchCount, new Date(now).toISOString())
      insProfileGame.run('default', entry.id, entry.favorite ? 1 : 0, local.pinned ? 1 : 0, local.pinOrder ?? -1, local.completed ? 1 : 0)
    }

    // Manual collections
    const manualCollections = [
      ['col-open-worlds', 'Open Worlds', 'Expansive worlds worth getting lost in.', 'compass', '#34d399', ['game-cyberpunk-2077', 'game-witcher-3', 'game-elden-ring', 'game-red-dead-2', 'game-ghost-of-tsushima']],
      ['col-fromsoftware', 'FromSoftware', 'Souls, blood and impossible bosses.', 'swords', '#f87171', ['game-bloodborne', 'game-dark-souls-3', 'game-elden-ring', 'game-sekiro']],
      ['col-story-rich', 'Story Rich', 'Games you keep thinking about after the credits.', 'book', '#e8b04b', ['game-god-of-war', 'game-god-of-war-ragnarok', 'game-witcher-3', 'game-red-dead-2', 'game-ghost-of-tsushima']]
    ]
    const insCollection = db.prepare(
      'INSERT INTO collections (id, name, description, type, icon, accent, sort_order, rules, created_at, updated_at, profile_id, hidden) VALUES (?, ?, ?, ?, ?, ?, ?, NULL, ?, ?, ?, 0)'
    )
    const insCollectionGame = db.prepare('INSERT INTO collection_games (collection_id, game_id, added_at, sort_order, profile_id) VALUES (?, ?, ?, ?, ?)')
    const created = new Date(now - 40 * 86400000).toISOString()
    let order = 10
    for (const [id, name, description, icon, accent, gameIds] of manualCollections) {
      insCollection.run(id, name, description, 'manual', icon, accent, order++, created, new Date(now).toISOString(), 'default')
      gameIds.forEach((gid, idx) => insCollectionGame.run(id, gid, created, idx, 'default'))
    }

    // Music listening history (coherent, varied, last 60 days)
    const tracks = db.prepare('SELECT id, title, artist, album, duration_ms FROM music_tracks').all()
    db.exec("DELETE FROM music_play_history WHERE profile_id = 'default'")
    const rand = mulberry32(20261217)
    const trackRows = []
    const byTitle = new Map(tracks.map((t) => [`${t.artist}|${t.title}`, t]))
    // Make sure every album/artist gets some plays; bias favourites
    const artistWeights = {
      Laufey: 5, 'Amr Diab': 4.2, 'Miles Davis': 3.6, 'Bohren & der Club of Gore': 4.4, 'Hania Rani': 3.8,
      'Nils Frahm': 3.2, Tycho: 3.0, 'Ludovico Einaudi': 3.4, Jinsang: 4.0, 'Norah Jones': 2.8, 'Brian Eno': 2.4
    }
    const playable = tracks.filter((t) => t.duration_ms > 0)
    const weighted = []
    for (const t of playable) {
      const w = Math.max(1, Math.round((artistWeights[t.artist] || 2) * 3))
      for (let i = 0; i < w; i++) weighted.push(t)
    }
    for (let d = 59; d >= 0; d--) {
      const day = new Date(now - d * 86400000)
      const weekday = day.getDay()
      const boost = weekday === 5 || weekday === 6 ? 1.35 : 1
      const recent = d <= 6 ? 1.4 : d <= 20 ? 1.15 : 1
      const baseCount = Math.round((3 + rand() * 6) * boost * recent)
      // fewer plays far in the past, still varied
      const count = d > 42 ? Math.max(1, Math.round(baseCount * 0.55)) : baseCount
      for (let p = 0; p < count; p++) {
        const t = weighted[Math.floor(rand() * weighted.length)]
        const playedAt = new Date(now - d * 86400000 - Math.floor(rand() * 16 * 3600000) - Math.floor(rand() * 50 * 60000))
        if (playedAt.getTime() > now - 60000) playedAt.setTime(now - 2 * 60000 - p * 180000)
        if (d === 0 && p < 2) playedAt.setTime(now - 1800000 - p * 140000)
        const duration = Math.max(30000, t.duration_ms)
        const partial = rand() < 0.18
        const position = partial ? Math.floor(8000 + rand() * (duration * 0.45)) : Math.floor(duration * (0.88 + rand() * 0.12))
        trackRows.push({ trackId: t.id, playedAt: playedAt.toISOString(), ms: position, qualified: 1 })
      }
    }
    trackRows.sort((a, b) => Date.parse(a.playedAt) - Date.parse(b.playedAt))
    const insHistory = db.prepare('INSERT INTO music_play_history (profile_id, track_id, played_at, position_ms, qualified) VALUES (?, ?, ?, ?, ?)')
    for (const row of trackRows) insHistory.run('default', row.trackId, row.playedAt, row.ms, row.qualified)
    // Keep music_tracks.play_count roughly in sync (used by some views)
    db.exec("UPDATE music_tracks SET play_count = 0 WHERE source = 'local'")
    const counts = db.prepare("SELECT track_id, COUNT(*) AS c FROM music_play_history WHERE profile_id = 'default' AND qualified = 1 GROUP BY track_id").all()
    const updCount = db.prepare('UPDATE music_tracks SET play_count = ? WHERE id = ?')
    for (const row of counts) updCount.run(row.c, row.track_id)

    // Podcasts
    db.exec('DELETE FROM podcast_episodes')
    db.exec('DELETE FROM podcast_shows')
    db.exec('DELETE FROM podcast_settings')
    const podcasts = JSON.parse(readFileSync(join(DEMO, 'podcast-manifest.json'), 'utf8'))
    const insShow = db.prepare(
      `INSERT INTO podcast_shows (id, source, title, author, description, image_url, feed_url, language, explicit, auto_download, last_refreshed_at, refresh_etag, refresh_modified, created_at, updated_at, abs_item_id, abs_rss_url, kind, folder_path)
       VALUES (?, 'local', ?, ?, ?, ?, ?, 'en', 0, ?, ?, NULL, NULL, ?, ?, NULL, NULL, 'podcast', NULL)`
    )
    const insEpisode = db.prepare(
      `INSERT INTO podcast_episodes (id, show_id, guid, title, description, image_url, published_at, duration_ms, season, episode, enclosure_url, enclosure_type, enclosure_size, file_path, file_size, download_state, download_progress, played, finished, played_up_to_ms, last_played_at, first_seen_at, abs_episode_id, abs_file_id, abs_item_id)
       VALUES (?, ?, ?, ?, ?, NULL, ?, ?, 1, ?, NULL, NULL, NULL, NULL, NULL, 'none', 0, ?, ?, ?, ?, ?, NULL, NULL, NULL)`
    )
    mkdirSync(join(PROFILE, 'podcasts', 'art'), { recursive: true })
    let publishOrder = 0
    for (const show of podcasts) {
      if (!show.collectionId) continue
      const showId = `itunes-${show.collectionId}`
      const coverFile = join(CACHE, 'podcasts', `${show.key}.jpg`)
      if (existsSync(coverFile)) copyFileSync(coverFile, join(PROFILE, 'podcasts', 'art', `${showId}.jpg`))
      const createdAt = new Date(now - 45 * 86400000).toISOString()
      insShow.run(showId, show.title, show.author, show.description, show.artworkUrl, show.feedUrl || `https://example.invalid/${show.key}.xml`, 0, new Date(now - 3600000).toISOString(), createdAt, createdAt)
      show.episodes.forEach(([title, description, seconds], idx) => {
        publishOrder += 1
        const epId = `ep-${show.key}-${idx + 1}`
        // Make The Daily newest + in progress so it becomes the hero row
        let ageHours
        if (show.key === 'the-daily' && idx === 0) ageHours = 2
        else ageHours = 6 + publishOrder * 11 + idx * 3
        const pub = new Date(now - ageHours * 3600000).toISOString()
        const durationMs = seconds * 1000
        let played = 0
        let finished = 0
        let progressMs = 0
        let lastPlayedAt = null
        if (show.key === 'the-daily' && idx === 0) {
          progressMs = Math.round(durationMs * 0.62)
          lastPlayedAt = new Date(now - 30 * 60000).toISOString()
        } else if (show.key === 'the-daily' && idx === 1) {
          played = 1; finished = 1; progressMs = durationMs; lastPlayedAt = new Date(now - 20 * 3600000).toISOString()
        } else if (show.key === 'huberman-lab' && idx === 1) {
          progressMs = Math.round(durationMs * 0.34)
          lastPlayedAt = new Date(now - 5 * 3600000).toISOString()
        } else if (show.key === 'lex-fridman' && idx === 0) {
          progressMs = Math.round(durationMs * 0.18)
          lastPlayedAt = new Date(now - 26 * 3600000).toISOString()
        } else if (show.key === 'planet-money' && idx === 1) {
          played = 1; finished = 1; progressMs = durationMs; lastPlayedAt = new Date(now - 2 * 86400000).toISOString()
        } else if (show.key === 'hidden-brain' && idx === 2) {
          progressMs = Math.round(durationMs * 0.45)
          lastPlayedAt = new Date(now - 3 * 3600000).toISOString()
        } else if (show.key === '99-invisible' && idx === 0) {
          played = 1; finished = 1; progressMs = durationMs; lastPlayedAt = new Date(now - 4 * 86400000).toISOString()
        } else if (idx % 3 === 0) {
          played = 1; finished = 1; progressMs = durationMs; lastPlayedAt = new Date(now - (2 + idx) * 86400000).toISOString()
        }
        insEpisode.run(epId, showId, `guid-${epId}`, title, description, pub, durationMs, idx + 1, played, finished, progressMs, lastPlayedAt, pub)
      })
    }

    db.exec('COMMIT')
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  } finally {
    db.close()
  }

  // Patch book library metadata + PDF covers
  const bookLibPath = join(PROFILE, 'book-vault', 'library.json')
  try {
    const lib = JSON.parse(readFileSync(bookLibPath, 'utf8'))
    const coversDir = join(PROFILE, 'book-vault', 'covers')
    mkdirSync(coversDir, { recursive: true })
    for (const item of lib.items || []) {
      const meta =
        BOOK_META.find((b) => item.title.toLowerCase().includes(b.title.toLowerCase()) || b.title.toLowerCase().includes(item.title.toLowerCase())) ||
        BOOK_META.find((b) => item.fileName.toLowerCase().includes(slug(b.title).slice(0, 8)))
      if (!meta) continue
      item.title = meta.title
      item.author = meta.author
      item.year = meta.year
      item.language = meta.language
      item.pageCount = meta.pages
      item.description = meta.description
      if (!item.coverUrl) {
        const src = join(CACHE, 'books', `${meta.key}.jpg`)
        if (existsSync(src)) {
          const coverName = `${item.id}.jpg`
          copyFileSync(src, join(coversDir, coverName))
          item.coverUrl = `aurora-book://covers/${coverName}`
        }
      }
    }
    lib.count = (lib.items || []).length
    lib.totalBytes = (lib.items || []).reduce((a, b) => a + (b.size || 0), 0)
    lib.formats = [...new Set((lib.items || []).map((b) => b.format))]
    lib.scannedAt = new Date(now).toISOString()
    writeFileSync(bookLibPath, JSON.stringify(lib, null, 2))
    // Give PDFs sensible page progress (used by the built-in PDF reader)
    const pdfs = (lib.items || []).filter((b) => b.format === 'PDF')
    console.log('[seed] books patched:', lib.items.length, 'PDFs:', pdfs.map((b) => b.title).join(', '))
  } catch (error) {
    console.warn('[seed] book patch skipped:', error.message)
  }

  console.log('[seed] done. sessions:', allSessions.length, 'games:', entries.length)
}

async function main() {
  if (!existsSync(join(MEDIA, 'music')) || !existsSync(join(CACHE, 'games'))) {
    throw new Error('Demo assets are missing. Run `node website/scripts/prepare-assets.mjs` first.')
  }
  if (existsSync(PROFILE)) rmSync(PROFILE, { recursive: true, force: true })
  mkdirSync(PROFILE, { recursive: true })
  const settingsTemplate = join(repoRoot, 'Aurora_Showcase', 'scripts', 'demo-settings.template.json')
  const settings = JSON.parse(readFileSync(settingsTemplate, 'utf8'))
  const pkg = JSON.parse(readFileSync(join(desktopRoot, 'package.json'), 'utf8'))
  settings.language = 'en'
  settings.onboardingComplete = true
  settings.seenWizardVersion = pkg.version
  settings.closeBehavior = 'tray'
  if (settings.discord) settings.discord.enabled = false
  writeFileSync(join(PROFILE, 'settings.json'), JSON.stringify(settings, null, 2))

  // Phase 1 scan creates the SQLite schema, scans music + books through real IPC.
  await scanPhase()
  const scanData = JSON.parse(readFileSync(join(DEMO, 'scan-result.json'), 'utf8'))
  // Phase 2 direct seed (app is closed): games library, sessions, history, podcasts, book metadata.
  await directPhase(scanData)
  console.log('[seed] profile ready at', PROFILE)
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})