#!/usr/bin/env node
/**
 * Builds the isolated Aurora demo environment used for the official website
 * screenshots and for local showcase runs.
 *
 * Everything is written under website/.demo/ (gitignored). The user's real
 * production database in %APPDATA%/aurora-launcher is never read or written.
 *
 * Usage: node website/scripts/prepare-assets.mjs
 */
import { createWriteStream, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync, spawnSync } from 'node:child_process'
import { createRequire } from 'node:module'

const here = dirname(fileURLToPath(import.meta.url))
const websiteRoot = resolve(here, '..')
const repoRoot = resolve(websiteRoot, '..')
const desktopRoot = join(repoRoot, 'apps', 'desktop')
const require = createRequire(join(desktopRoot, 'package.json'))
const AdmZip = require('adm-zip')
const { PDFDocument, StandardFonts, rgb } = require('pdf-lib')

const DEMO = join(websiteRoot, '.demo')
const CACHE = join(DEMO, 'cache')
const MEDIA = join(DEMO, 'media')
const PROFILE = join(DEMO, 'profile')
const FFMPEG = process.env.FFMPEG_PATH || join(desktopRoot, 'node_modules', 'ffmpeg-static', 'ffmpeg.exe')
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'

const ensureDir = (dir) => mkdirSync(dir, { recursive: true })
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function download(url, dest, { optional = false } = {}) {
  if (existsSync(dest) && statSync(dest).size > 500) return true
  ensureDir(dirname(dest))
  try {
    const res = await fetch(url, { headers: { 'user-agent': UA }, redirect: 'follow' })
    if (!res.ok) {
      if (!optional) console.warn(`[download] ${res.status} ${url}`)
      return false
    }
    const buf = Buffer.from(await res.arrayBuffer())
    if (buf.length < 200) {
      if (!optional) console.warn(`[download] too small (${buf.length}) ${url}`)
      return false
    }
    await writeFile(dest, buf)
    return true
  } catch (error) {
    if (!optional) console.warn(`[download] failed ${url}: ${error.message}`)
    return false
  }
}

const GAMES = [
  {
    key: 'cyberpunk-2077',
    title: 'Cyberpunk 2077',
    steam: '1091500',
    description:
      'Night City is a sprawling megacity obsessed with power, glamour and body modification. As V, a mercenary outlaw chasing a unique implant that holds the key to immortality, you shape the story through every choice.',
    genres: ['Action', 'RPG', 'Open World'],
    themes: ['Cyberpunk', 'Story Rich', 'Singleplayer'],
    developers: ['CD Projekt Red'],
    publishers: ['CD Projekt'],
    year: 2020,
    releaseDate: '2020-12-10',
    rating: 4.4,
    metacritic: 86,
    installed: true,
    playtimeHours: 142.5,
    lastPlayedDaysAgo: 1,
    favorite: true,
    completed: false,
    launchCount: 38
  },
  {
    key: 'god-of-war',
    title: 'God of War',
    steam: '1593500',
    description:
      'Kratos returns to the Norse wilds with his son Atreus. A grounded, cinematic journey about family, legacy and the cost of violence, told through one unbroken camera.',
    genres: ['Action', 'Adventure', 'Hack & Slash'],
    themes: ['Mythology', 'Story Rich', 'Singleplayer'],
    developers: ['Santa Monica Studio'],
    publishers: ['PlayStation PC LLC'],
    year: 2022,
    releaseDate: '2022-01-14',
    rating: 4.8,
    metacritic: 94,
    installed: true,
    playtimeHours: 64.2,
    lastPlayedDaysAgo: 4,
    favorite: true,
    completed: true,
    launchCount: 24
  },
  {
    key: 'god-of-war-ragnarok',
    title: 'God of War Ragnarök',
    steam: '2322010',
    description:
      'Fimbulwinter is drawing to a close. Kratos and Atreus must travel across the Nine Realms in search of answers while Asgard prepares for war.',
    genres: ['Action', 'Adventure', 'Hack & Slash'],
    themes: ['Mythology', 'Story Rich', 'Singleplayer'],
    developers: ['Santa Monica Studio'],
    publishers: ['PlayStation PC LLC'],
    year: 2024,
    releaseDate: '2024-09-19',
    rating: 4.7,
    metacritic: 93,
    installed: true,
    playtimeHours: 31.8,
    lastPlayedDaysAgo: 2,
    favorite: true,
    completed: false,
    launchCount: 12
  },
  {
    key: 'witcher-3',
    title: 'The Witcher 3: Wild Hunt',
    steam: '292030',
    description:
      'Geralt of Rivia, a monster hunter for hire, embarks on an epic journey across the Continent to find Ciri, the Child of Prophecy, while war rages around him.',
    genres: ['RPG', 'Action', 'Open World'],
    themes: ['Fantasy', 'Story Rich', 'Choices Matter'],
    developers: ['CD Projekt Red'],
    publishers: ['CD Projekt Red'],
    year: 2015,
    releaseDate: '2015-05-19',
    rating: 4.9,
    metacritic: 93,
    installed: true,
    playtimeHours: 187.4,
    lastPlayedDaysAgo: 21,
    favorite: true,
    completed: true,
    launchCount: 47
  },
  {
    key: 'bloodborne',
    title: 'Bloodborne',
    steam: null,
    coverUrl: 'https://upload.wikimedia.org/wikipedia/en/6/68/Bloodborne_Cover_Wallpaper.jpg',
    heroUrl: 'https://upload.wikimedia.org/wikipedia/en/6/68/Bloodborne_Cover_Wallpaper.jpg',
    description:
      'Face your fears in the gothic city of Yharnam, where a mysterious endemic illness has spread. Bloodborne blends precise, aggressive combat with a haunting world of cosmic horror.',
    genres: ['Action', 'RPG', 'Souls-like'],
    themes: ['Dark Fantasy', 'Gothic', 'Difficult'],
    developers: ['FromSoftware'],
    publishers: ['Sony Interactive Entertainment'],
    year: 2015,
    releaseDate: '2015-03-24',
    rating: 4.8,
    metacritic: 92,
    installed: true,
    playtimeHours: 96.7,
    lastPlayedDaysAgo: 34,
    favorite: false,
    completed: true,
    launchCount: 29,
    launchType: 'playstation'
  },
  {
    key: 'dark-souls-3',
    title: 'Dark Souls III',
    steam: '374320',
    description:
      'The Age of Fire is ending. Travel through the decaying kingdom of Lothric and face the Lords of Cinder in a defining dark-fantasy action RPG.',
    genres: ['Action', 'RPG', 'Souls-like'],
    themes: ['Dark Fantasy', 'Difficult', 'Atmospheric'],
    developers: ['FromSoftware'],
    publishers: ['Bandai Namco Entertainment'],
    year: 2016,
    releaseDate: '2016-04-12',
    rating: 4.6,
    metacritic: 89,
    installed: true,
    playtimeHours: 118.3,
    lastPlayedDaysAgo: 66,
    favorite: false,
    completed: true,
    launchCount: 33
  },
  {
    key: 'elden-ring',
    title: 'Elden Ring',
    steam: '1245620',
    description:
      'Rise, Tarnished, and be guided by grace to brandish the power of the Elden Ring in the Lands Between. An open-world action RPG shaped by Hidetaka Miyazaki and George R. R. Martin.',
    genres: ['Action', 'RPG', 'Open World'],
    themes: ['Dark Fantasy', 'Difficult', 'Exploration'],
    developers: ['FromSoftware'],
    publishers: ['Bandai Namco Entertainment'],
    year: 2022,
    releaseDate: '2022-02-25',
    rating: 4.9,
    metacritic: 94,
    installed: true,
    playtimeHours: 221.6,
    lastPlayedDaysAgo: 3,
    favorite: true,
    completed: false,
    launchCount: 62
  },
  {
    key: 'sekiro',
    title: 'Sekiro: Shadows Die Twice',
    steam: '814380',
    description:
      'Explore late 1500s Sengoku Japan as a battle-hardened warrior bound to protect his young lord. Master posture, parries and prosthetics in a razor-sharp action adventure.',
    genres: ['Action', 'Adventure', 'Souls-like'],
    themes: ['Feudal Japan', 'Difficult', 'Singleplayer'],
    developers: ['FromSoftware'],
    publishers: ['Activision'],
    year: 2019,
    releaseDate: '2019-03-22',
    rating: 4.7,
    metacritic: 90,
    installed: false,
    playtimeHours: 54.1,
    lastPlayedDaysAgo: 112,
    favorite: false,
    completed: true,
    launchCount: 18
  },
  {
    key: 'red-dead-2',
    title: 'Red Dead Redemption 2',
    steam: '1174180',
    description:
      'America, 1899. The frontier is fading and the age of outlaws is ending. Arthur Morgan and the Van der Linde gang are forced to flee across a vast, living world.',
    genres: ['Action', 'Adventure', 'Open World'],
    themes: ['Western', 'Story Rich', 'Atmospheric'],
    developers: ['Rockstar Games'],
    publishers: ['Rockstar Games'],
    year: 2019,
    releaseDate: '2019-12-05',
    rating: 4.9,
    metacritic: 93,
    installed: true,
    playtimeHours: 173.9,
    lastPlayedDaysAgo: 12,
    favorite: true,
    completed: false,
    launchCount: 41
  },
  {
    key: 'ghost-of-tsushima',
    title: 'Ghost of Tsushima',
    steam: '2215430',
    description:
      'In 1274, the Mongol empire devastates Tsushima Island. Jin Sakai, the last surviving samurai, must abandon tradition and become the Ghost to protect his people.',
    genres: ['Action', 'Adventure', 'Open World'],
    themes: ['Samurai', 'Story Rich', 'Atmospheric'],
    developers: ['Sucker Punch Productions'],
    publishers: ['PlayStation PC LLC'],
    year: 2024,
    releaseDate: '2024-05-16',
    rating: 4.6,
    metacritic: 89,
    installed: true,
    playtimeHours: 48.5,
    lastPlayedDaysAgo: 7,
    favorite: false,
    completed: false,
    launchCount: 15
  },
  {
    key: 'resident-evil-4',
    title: 'Resident Evil 4',
    steam: '2050650',
    description:
      'Six years after the Raccoon City incident, Leon S. Kennedy is sent to rescue the president’s daughter from a secluded European village. A modern reimagining of the survival-horror classic.',
    genres: ['Survival Horror', 'Action', 'Third Person'],
    themes: ['Horror', 'Story Rich', 'Atmospheric'],
    developers: ['Capcom'],
    publishers: ['Capcom'],
    year: 2023,
    releaseDate: '2023-03-24',
    rating: 4.7,
    metacritic: 93,
    installed: true,
    playtimeHours: 27.6,
    lastPlayedDaysAgo: 9,
    favorite: false,
    completed: true,
    launchCount: 11
  },
  {
    key: 'black-myth-wukong',
    title: 'Black Myth: Wukong',
    steam: '2358720',
    description:
      'Inspired by the classic Chinese novel Journey to the West, step into the shoes of the Destined One on a mythic action-RPG adventure through a world of gods and demons.',
    genres: ['Action', 'RPG', 'Souls-like'],
    themes: ['Mythology', 'Action', 'Atmospheric'],
    developers: ['Game Science'],
    publishers: ['Game Science'],
    year: 2024,
    releaseDate: '2024-08-20',
    rating: 4.5,
    metacritic: 82,
    installed: false,
    playtimeHours: 16.2,
    lastPlayedDaysAgo: 58,
    favorite: false,
    completed: false,
    launchCount: 6
  }
]

const MUSIC_ALBUMS = [
  {
    artist: 'Laufey',
    album: 'Bewitched',
    term: 'Laufey Bewitched',
    genre: 'Jazz',
    tracks: ['From The Start', 'Valentine', 'Promise', 'Bewitched']
  },
  {
    artist: 'Amr Diab',
    album: 'Tamally Maak',
    term: 'Amr Diab Tamally Maak',
    genre: 'Arabic Pop',
    tracks: ['Tamly Maak', 'El Alem Allah', 'Keda Einy Einak', 'Senen']
  },
  {
    artist: 'Norah Jones',
    album: 'Come Away With Me',
    term: 'Norah Jones Come Away With Me',
    genre: 'Jazz',
    tracks: ["Don't Know Why", 'Cold Cold Heart', 'Come Away With Me', 'Seven Years']
  },
  {
    artist: 'Miles Davis',
    album: 'Kind of Blue',
    term: 'Miles Davis Kind of Blue',
    genre: 'Jazz',
    tracks: ['So What', 'Freddie Freeloader', 'Blue In Green', 'All Blues']
  },
  {
    artist: 'Bohren & der Club of Gore',
    album: 'Sunset Mission',
    term: 'Bohren & der Club of Gore Sunset Mission',
    genre: 'Dark Jazz',
    tracks: ['Prowler', 'On Demon Wings', 'Midnight Walker', 'Painless Steel']
  },
  {
    artist: 'Hania Rani',
    album: 'Esja',
    term: 'Hania Rani Esja',
    genre: 'Ambient Jazz',
    tracks: ['Eden', 'Sun', 'Hawaii Oslo', 'Biesy']
  },
  {
    artist: 'Nils Frahm',
    album: 'Spaces',
    term: 'Nils Frahm Spaces',
    genre: 'Ambient',
    tracks: ['Says', 'Said and Done', 'Went Missing', 'Familiar']
  },
  {
    artist: 'Tycho',
    album: 'Dive',
    term: 'Tycho Dive',
    genre: 'Electronic',
    tracks: ['A Walk', 'Hours', 'Dive', 'Coastal Brake']
  },
  {
    artist: 'Ludovico Einaudi',
    album: 'Una Mattina',
    term: 'Ludovico Einaudi Una Mattina',
    genre: 'Classical',
    tracks: ['Una Mattina', 'Ora', 'Resta Con Me', 'A Fuoco']
  },
  {
    artist: 'Jinsang',
    album: 'Life',
    term: 'Jinsang Life',
    genre: 'Lo-Fi Jazz',
    tracks: ['Genesis', 'Bliss', 'Herewego', 'Affection']
  },
  {
    artist: 'Brian Eno',
    album: 'Apollo: Atmospheres and Soundtracks',
    term: 'Brian Eno Apollo Atmospheres and Soundtracks',
    genre: 'Ambient',
    tracks: ['Under Stars', 'An Ending (Ascent)', 'Signals', 'Deep Blue Day']
  }
]

const PODCASTS = [
  {
    key: 'the-daily',
    term: 'The Daily New York Times',
    episodes: [
      ['The Story Behind a Defining Week in Washington', 'Political reporters unpack the decisions, negotiations and moments that shaped the week.', 27 * 60],
      ['Inside the Race to Build the Next Generation of AI', 'A conversation with researchers about the breakthroughs — and the guardrails — arriving faster than expected.', 31 * 60],
      ['What a Changing Economy Means for Everyday Life', 'From groceries to rent, a look at the numbers behind the headlines and what comes next.', 25 * 60],
      ['A Quiet Shift in How Cities Move', 'Transit planners explain the small changes reshaping commutes across major cities.', 23 * 60]
    ]
  },
  {
    key: 'huberman-lab',
    term: 'Huberman Lab',
    episodes: [
      ['How to Optimize Sleep & Circadian Rhythm', 'Practical protocols for light exposure, temperature, caffeine timing and evening routines.', 118 * 60],
      ['The Science of Focus & Deep Work', 'Neuroscience-backed tools for attention, dopamine management and structured work blocks.', 96 * 60],
      ['Building a Sustainable Fitness Routine', 'Strength, zone-2 cardio and recovery principles explained without the hype.', 104 * 60],
      ['Nutrition Essentials: Protein, Fiber & Timing', 'A clear framework for building meals that support energy, cognition and recovery.', 89 * 60]
    ]
  },
  {
    key: 'lex-fridman',
    term: 'Lex Fridman Podcast',
    episodes: [
      ['The Art of Building Software That Lasts', 'A long-form conversation on craft, debugging, architecture and maintaining curiosity.', 142 * 60],
      ['Physics, Mathematics and the Search for Beauty', 'From symmetry to string theory — a journey through the ideas that explain reality.', 131 * 60],
      ['Lessons from a Life in Engineering', 'Stories about failure, mentorship and the quiet discipline of shipping real products.', 115 * 60]
    ]
  },
  {
    key: 'planet-money',
    term: 'Planet Money NPR',
    episodes: [
      ['The Hidden Market for Everything', 'How a small marketplace became an unexpected window into the global economy.', 29 * 60],
      ['Why Prices Feel Weird Right Now', 'A plain-language tour of inflation, expectations and the psychology of a receipt.', 27 * 60],
      ['The Business of Nostalgia', 'Inside the companies turning memories into a surprisingly durable industry.', 31 * 60],
      ['A Tiny Tax With a Huge Story', 'What one obscure policy reveals about who really pays for government.', 25 * 60]
    ]
  },
  {
    key: 'hidden-brain',
    term: 'Hidden Brain Shankar Vedantam',
    episodes: [
      ['The Patterns That Shape Our Choices', 'How subtle cues and mental shortcuts steer decisions we believe are entirely our own.', 51 * 60],
      ['Why We Resist Good Advice', 'The surprising psychology behind healthy skepticism and stubborn habits.', 46 * 60],
      ['Finding Calm in a Loud World', 'Practical ways to protect attention and make room for reflection.', 49 * 60]
    ]
  },
  {
    key: '99-invisible',
    term: '99% Invisible Roman Mars',
    episodes: [
      ['The City Designed Around Sound', 'How acoustics, architecture and a few stubborn ideas shaped an urban soundscape.', 38 * 60],
      ['The Secret Life of a Street Sign', 'A small object reveals a century of design decisions, politics and near-misses.', 34 * 60],
      ['Where the Sidewalk Ends', 'The hidden rules that decide who gets to move through a city — and how.', 41 * 60]
    ]
  }
]

const BOOKS = [
  {
    key: 'great-gatsby',
    title: 'The Great Gatsby',
    author: 'F. Scott Fitzgerald',
    year: '1925',
    isbn: '9780743273565',
    category: 'Fiction',
    pages: 180,
    language: 'en',
    description: 'A vivid portrait of the Jazz Age and one man’s impossible dream, told through the eyes of his neighbor Nick Carraway.'
  },
  {
    key: 'nineteen-eighty-four',
    title: '1984',
    author: 'George Orwell',
    year: '1949',
    isbn: '9780451524935',
    category: 'Fiction',
    pages: 328,
    language: 'en',
    description: 'Winston Smith works for the Ministry of Truth, rewriting history in a world where language itself is being reshaped by power.'
  },
  {
    key: 'dune',
    title: 'Dune',
    author: 'Frank Herbert',
    year: '1965',
    isbn: '9780441172719',
    category: 'Science Fiction',
    pages: 688,
    language: 'en',
    description: 'On the desert planet Arrakis, young Paul Atreides is drawn into a struggle for power, survival and the future of humanity.'
  },
  {
    key: 'foundation',
    title: 'Foundation',
    author: 'Isaac Asimov',
    year: '1951',
    isbn: '9780553293357',
    category: 'Science Fiction',
    pages: 244,
    language: 'en',
    description: 'A mathematician predicts the fall of a galactic empire and creates a foundation to shorten the dark age that will follow.'
  },
  {
    key: 'thinking-fast-and-slow',
    title: 'Thinking, Fast and Slow',
    author: 'Daniel Kahneman',
    year: '2011',
    isbn: '9780374533557',
    category: 'Psychology',
    pages: 499,
    language: 'en',
    description: 'A tour of the two systems that drive the way we think — intuitive, fast and emotional versus deliberate, slow and logical.'
  },
  {
    key: 'pragmatic-programmer',
    title: 'The Pragmatic Programmer',
    author: 'Andrew Hunt & David Thomas',
    year: '2019',
    isbn: '9780135957059',
    category: 'Technology',
    pages: 352,
    language: 'en',
    description: 'Timeless advice for software craftspeople: pragmatic habits, careful trade-offs and the mindset behind durable code.'
  },
  {
    key: 'clean-architecture',
    title: 'Clean Architecture',
    author: 'Robert C. Martin',
    year: '2017',
    isbn: '9780134494166',
    category: 'Technology',
    pages: 432,
    language: 'en',
    description: 'A practical guide to structuring software around boundaries, use cases and maintainable architecture.'
  },
  {
    key: 'meditations',
    title: 'Meditations',
    author: 'Marcus Aurelius',
    year: '180',
    isbn: '9780812968255',
    category: 'Philosophy',
    pages: 254,
    language: 'en',
    description: 'Private notes from the Roman emperor on duty, resilience, friendship and living with integrity.'
  },
  {
    key: 'the-prophet',
    title: 'The Prophet',
    author: 'Kahlil Gibran',
    year: '1923',
    isbn: '9780394404288',
    category: 'Philosophy',
    pages: 107,
    language: 'en',
    description: 'Poetic meditations on love, work, freedom and joy, gathered through the voice of a departing prophet.'
  },
  {
    key: 'sapiens',
    title: 'Sapiens: A Brief History of Humankind',
    author: 'Yuval Noah Harari',
    year: '2011',
    isbn: '9780062316097',
    category: 'History',
    pages: 498,
    language: 'en',
    description: 'A sweeping account of how an ordinary ape became the planet’s dominant species through shared stories.'
  },
  {
    key: 'silk-roads',
    title: 'The Silk Roads: A New History of the World',
    author: 'Peter Frankopan',
    year: '2015',
    isbn: '9781101912379',
    category: 'History',
    pages: 645,
    language: 'en',
    description: 'A reimagining of world history told from the crossroads of Asia, the Middle East and the Mediterranean.'
  },
  {
    key: 'atomic-habits',
    title: 'Atomic Habits',
    author: 'James Clear',
    year: '2018',
    isbn: '9780735211292',
    category: 'Personal Development',
    pages: 320,
    language: 'en',
    description: 'A practical framework for building good habits and breaking bad ones through small, compounding changes.'
  },
  {
    key: 'deep-work',
    title: 'Deep Work',
    author: 'Cal Newport',
    year: '2016',
    isbn: '9781455586691',
    category: 'Personal Development',
    pages: 304,
    language: 'en',
    description: 'Rules for cultivating focused, distraction-free work in a world designed to fragment attention.'
  }
]

function slug(value) {
  return value
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 70)
}

async function jsonFetch(url) {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(url, { headers: { 'user-agent': UA } })
      if (res.ok) return await res.json()
    } catch {
      /* retry */
    }
    await sleep(500 * (attempt + 1))
  }
  return null
}

async function prepareGames() {
  console.log('[demo] games art...')
  for (const game of GAMES) {
    const dir = join(CACHE, 'games', game.key)
    ensureDir(dir)
    if (game.steam) {
      game.coverFile = join(dir, 'cover.jpg')
      game.heroFile = join(dir, 'hero.jpg')
      await download(`https://cdn.cloudflare.steamstatic.com/steam/apps/${game.steam}/library_600x900.jpg`, game.coverFile)
      await download(`https://cdn.cloudflare.steamstatic.com/steam/apps/${game.steam}/library_hero.jpg`, game.heroFile)
    } else {
      game.coverFile = join(dir, 'cover.jpg')
      game.heroFile = join(dir, 'hero.jpg')
      await download(game.coverUrl, game.coverFile)
      await download(game.heroUrl, game.heroFile)
      delete game.coverUrl
      delete game.heroUrl
    }
  }
}

async function prepareMusic() {
  console.log('[demo] music previews + covers...')
  const manifest = []
  for (const album of MUSIC_ALBUMS) {
    const search = await jsonFetch(`https://itunes.apple.com/search?term=${encodeURIComponent(album.term)}&entity=album&limit=6`)
    const results = search?.results ?? []
    const hit =
      results.find(
        (r) =>
          (r.artistName || '').toLowerCase().includes(album.artist.toLowerCase().split(' ')[0].toLowerCase()) &&
          (r.collectionName || '').toLowerCase().includes(album.album.toLowerCase().split(/[ :]/)[0].toLowerCase())
      ) ?? results[0]
    if (!hit) {
      console.warn('[music] album not found:', album.artist, album.album)
      continue
    }
    const lookup = await jsonFetch(`https://itunes.apple.com/lookup?id=${hit.collectionId}&entity=song&limit=50`)
    const tracksRaw = (lookup?.results ?? []).filter((r) => r.wrapperType === 'track' && r.previewUrl)
    const dir = join(MEDIA, 'music', slug(album.artist), slug(album.album))
    ensureDir(dir)
    const coverUrl = String(hit.artworkUrl100 || '').replace(/\/100x100bb\.jpg$/, '/1000x1000bb.jpg')
    const coverFile = join(CACHE, 'music', `${slug(album.artist)}-${slug(album.album)}.jpg`)
    await download(coverUrl, coverFile)
    const albumTracks = []
    let trackNo = 0
    for (const wanted of album.tracks) {
      const found =
        tracksRaw.find((t) => (t.trackName || '').toLowerCase() === wanted.toLowerCase()) ??
        tracksRaw.find((t) => (t.trackName || '').toLowerCase().includes(wanted.toLowerCase())) ??
        tracksRaw.find((t) => wanted.toLowerCase().includes((t.trackName || '').toLowerCase()))
      if (!found) continue
      trackNo += 1
      const previewFile = join(CACHE, 'music', 'previews', `${slug(album.artist)}-${slug(found.trackName)}.m4a`)
      const ok = await download(found.previewUrl, previewFile)
      if (!ok) continue
      const outFile = join(dir, `${String(trackNo).padStart(2, '0')} - ${slug(found.trackName)}.mp3`)
      if (!existsSync(outFile)) {
        const args = [
          '-y', '-loglevel', 'error',
          '-i', previewFile,
          '-i', coverFile,
          '-map', '0:a', '-map', '1:v',
          '-c:a', 'libmp3lame', '-b:a', '128k', '-ar', '44100', '-ac', '2',
          '-c:v', 'mjpeg', '-disposition:v', 'attached_pic',
          '-id3v2_version', '3',
          '-metadata', `title=${found.trackName}`,
          '-metadata', `artist=${album.artist}`,
          '-metadata', `album_artist=${album.artist}`,
          '-metadata', `album=${album.album}`,
          '-metadata', `genre=${album.genre}`,
          '-metadata', `date=${(found.releaseDate || hit.releaseDate || '2020').slice(0, 4)}`,
          '-metadata', `track=${trackNo}/${album.tracks.length}`,
          '-metadata:s:v', 'title=Album cover',
          '-metadata:s:v', 'comment=Cover (front)',
          outFile
        ]
        const res = spawnSync(FFMPEG, args, { encoding: 'utf8' })
        if (res.status !== 0) {
          console.warn('[music] ffmpeg failed', found.trackName, res.stderr?.slice(0, 200))
          continue
        }
      }
      const durationMs = Number(found.trackTimeMillis) || 30000
      albumTracks.push({
        title: found.trackName,
        trackNumber: trackNo,
        durationMs: Math.min(durationMs, 30000),
        file: outFile
      })
      console.log(`  ${album.artist} — ${found.trackName}`)
      await sleep(120)
    }
    manifest.push({
      artist: album.artist,
      album: album.album,
      genre: album.genre,
      year: String(hit.releaseDate || '').slice(0, 4),
      coverFile,
      tracks: albumTracks
    })
  }
  writeFileSync(join(DEMO, 'music-manifest.json'), JSON.stringify(manifest, null, 2))
}

async function fetchOpenLibraryCover(book) {
  const dest = join(CACHE, 'books', `${book.key}.jpg`)
  if (existsSync(dest) && statSync(dest).size > 2000) return dest
  const candidates = []
  if (book.isbn) candidates.push(`https://covers.openlibrary.org/b/isbn/${book.isbn}-L.jpg`)
  const search = await jsonFetch(`https://openlibrary.org/search.json?title=${encodeURIComponent(book.title)}&author=${encodeURIComponent(book.author.split('&')[0].trim())}&limit=3`)
  for (const doc of search?.docs ?? []) {
    if (doc.cover_i) candidates.push(`https://covers.openlibrary.org/b/id/${doc.cover_i}-L.jpg`)
  }
  candidates.push(`https://covers.openlibrary.org/b/isbn/${book.isbn}-M.jpg`)
  for (const url of candidates) {
    ensureDir(dirname(dest))
    try {
      const res = await fetch(url, { headers: { 'user-agent': UA } })
      if (!res.ok) continue
      const buf = Buffer.from(await res.arrayBuffer())
      const type = res.headers.get('content-type') || ''
      if (buf.length > 4000 && /image/i.test(type)) {
        await writeFile(dest, buf)
        return dest
      }
    } catch {
      /* try next */
    }
  }
  return null
}

// Shipped as real PDFs (in addition to the EPUB set) so the built-in PDF
// reader has distinct books to open — no duplicate titles in the library.
const PDF_BOOKS = [
  {
    key: 'art-of-war',
    title: 'The Art of War',
    author: 'Sun Tzu',
    year: '1910',
    isbn: '9781599869773',
    category: 'Philosophy',
    pages: 68,
    language: 'en',
    description: 'The classic treatise on strategy, leadership and reading a situation before the first move is made.'
  },
  {
    key: 'frankenstein',
    title: 'Frankenstein',
    author: 'Mary Shelley',
    year: '1818',
    isbn: '9780486282114',
    category: 'Fiction',
    pages: 288,
    language: 'en',
    description: 'Victor Frankenstein creates life from death and must live with the consequences of what he has made.'
  }
]

async function prepareBooks() {
  console.log('[demo] book covers + EPUB/PDF files...')
  const dir = join(MEDIA, 'books')
  ensureDir(dir)
  for (const existing of readdirSync(dir)) {
    if (/\.(epub|pdf)$/i.test(existing)) rmSync(join(dir, existing), { force: true })
  }
  for (const book of BOOKS) {
    const cover = await fetchOpenLibraryCover(book)
    book.coverFile = cover
    console.log(`  ${book.title}${cover ? '' : ' (no cover)'}`)
    const coverBytes = cover ? readFileSync(cover) : null
    // EPUB
    const zip = new AdmZip()
    zip.addFile('mimetype', Buffer.from('application/epub+zip'))
    zip.addFile(
      'META-INF/container.xml',
      Buffer.from(
        '<?xml version="1.0" encoding="UTF-8"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>'
      )
    )
    const coverName = coverBytes ? 'cover.jpg' : null
    if (coverBytes) zip.addFile('OEBPS/cover.jpg', coverBytes)
    const chapters = 4
    const spine = []
    for (let i = 1; i <= chapters; i++) {
      zip.addFile(
        `OEBPS/chapter${i}.xhtml`,
        Buffer.from(
          `<?xml version="1.0" encoding="UTF-8"?><html xmlns="http://www.w3.org/1999/xhtml"><head><title>${book.title}</title></head><body><h1>${book.title}</h1><p>${book.description}</p><p>Chapter ${i} — a demonstration chapter packaged for the Aurora Books library.</p></body></html>`
        )
      )
      spine.push(`<itemref idref="chapter${i}"/>`)
    }
    const manifest = [`<item id="ncx" href="toc.ncx" media-type="application/x-dtbncx+xml"/>`]
    for (let i = 1; i <= chapters; i++) manifest.push(`<item id="chapter${i}" href="chapter${i}.xhtml" media-type="application/xhtml+xml"/>`)
    if (coverBytes) manifest.push(`<item id="cover-image" href="cover.jpg" media-type="image/jpeg" properties="cover-image"/>`)
    const opf = `<?xml version="1.0" encoding="UTF-8"?>
<package xmlns="http://www.idpf.org/2007/opf" unique-identifier="BookId" version="3.0">
<metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
<dc:identifier id="BookId">aurora-demo-${book.key}</dc:identifier>
<dc:title>${escapeXml(book.title)}</dc:title>
<dc:creator>${escapeXml(book.author)}</dc:creator>
<dc:language>${book.language}</dc:language>
<dc:date>${book.year}</dc:date>
<dc:description>${escapeXml(book.description)}</dc:description>
<meta property="dcterms:modified">2026-12-17T00:00:00Z</meta>
${coverBytes ? '<meta name="cover" content="cover-image"/>' : ''}
</metadata>
<manifest>${manifest.join('')}</manifest>
<spine toc="ncx">${spine.join('')}</spine>
</package>`
    zip.addFile('OEBPS/content.opf', Buffer.from(opf))
    zip.addFile(
      'OEBPS/toc.ncx',
      Buffer.from(
        `<?xml version="1.0" encoding="UTF-8"?><ncx xmlns="http://www.daisy.org/z3986/2005/ncx/" version="2005-1"><head/><docTitle><text>${escapeXml(book.title)}</text></docTitle><navMap>${Array.from({ length: chapters }, (_, i) => `<navPoint id="c${i + 1}" playOrder="${i + 1}"><navLabel><text>Chapter ${i + 1}</text></navLabel><content src="chapter${i + 1}.xhtml"/></navPoint>`).join('')}</navMap></ncx>`
      )
    )
    zip.writeZip(join(dir, `${book.title.replace(/[<>:"/\\|?*]/g, '').slice(0, 80)}.epub`))
    book.format = 'EPUB'
    await sleep(80)
  }
  // Two real PDFs so the built-in PDF reader has something to open.
  const pdfBooks = PDF_BOOKS
  for (const book of pdfBooks) {
    const coverPath = await fetchOpenLibraryCover(book)
    book.coverFile = coverPath
    console.log(`  ${book.title}${coverPath ? '' : ' (no cover)'}`)
    const coverBytes = coverPath ? readFileSync(coverPath) : null
    const pdf = await PDFDocument.create()
    pdf.setTitle(book.title)
    pdf.setAuthor(book.author)
    pdf.setSubject(book.description)
    pdf.setKeywords([book.category, 'Aurora demo library'])
    const font = await pdf.embedFont(StandardFonts.TimesRoman)
    const bold = await pdf.embedFont(StandardFonts.TimesRomanBold)
    const cover = coverBytes ? await pdf.embedJpg(coverBytes).catch(() => null) : null
    for (let i = 0; i < 6; i++) {
      const page = pdf.addPage([480, 720])
      if (i === 0 && cover) {
        page.drawImage(cover, { x: 40, y: 130, width: 400, height: 560 })
        page.drawText(book.title, { x: 40, y: 80, size: 18, font: bold, color: rgb(0.1, 0.1, 0.1) })
        page.drawText(book.author, { x: 40, y: 56, size: 11, font, color: rgb(0.3, 0.3, 0.3) })
      } else {
        page.drawText(i === 1 ? 'Chapter One' : `Chapter ${i}`, { x: 48, y: 650, size: 20, font: bold, color: rgb(0.1, 0.1, 0.1) })
        const lines = [
          book.description,
          '',
          'The room was quiet except for the rain against the window. A single lamp cast a warm pool of light across the desk, and for a moment the whole city seemed to hold its breath.',
          '',
          'This page is part of the Aurora demonstration library. It exists so the built-in PDF reader, progress saving and bookmarks can be explored with a real file.',
          '',
          'Every screenshot on the Aurora website comes from the running application using an isolated demo profile. No personal library data is included.'
        ]
        let y = 600
        for (const line of lines) {
          const wrapped = wrapText(line, 62)
          for (const part of wrapped) {
            page.drawText(part, { x: 48, y, size: 11.5, font, color: rgb(0.15, 0.15, 0.15), lineHeight: 17 })
            y -= 18
          }
          y -= 8
        }
        page.drawText(String(i + 1), { x: 235, y: 30, size: 9, font, color: rgb(0.5, 0.5, 0.5) })
      }
    }
    const bytes = await pdf.save()
    await writeFile(join(dir, `${book.title.replace(/[<>:"/\\|?*]/g, '').slice(0, 80)}.pdf`), bytes)
  }
}

function wrapText(text, width) {
  const words = String(text || '').split(/\s+/).filter(Boolean)
  const lines = []
  let line = ''
  for (const word of words) {
    if ((line + ' ' + word).trim().length > width) {
      if (line) lines.push(line)
      line = word
    } else {
      line = (line + ' ' + word).trim()
    }
  }
  if (line) lines.push(line)
  return lines.length ? lines : ['']
}
function escapeXml(value) {
  return String(value ?? '').replace(/[<>&'"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' })[c])
}

async function preparePodcasts() {
  console.log('[demo] podcast covers...')
  for (const show of PODCASTS) {
    const search = await jsonFetch(`https://itunes.apple.com/search?term=${encodeURIComponent(show.term)}&media=podcast&entity=podcast&limit=6`)
    const hit = search?.results?.[0]
    if (!hit) {
      console.warn('[podcast] not found', show.term)
      continue
    }
    show.collectionId = hit.collectionId
    show.title = hit.collectionName || show.term
    show.author = hit.artistName || show.title
    show.genre = hit.primaryGenreName || 'Podcast'
    show.feedUrl = hit.feedUrl || ''
    show.artworkUrl = String(hit.artworkUrl600 || hit.artworkUrl100 || '').replace(/\/100x100bb\.jpg$/, '/600x600bb.jpg')
    show.description = `${show.title} — thoughtful conversations and reporting, curated for the Aurora demo library.`
    show.coverFile = join(CACHE, 'podcasts', `${show.key}.jpg`)
    await download(show.artworkUrl, show.coverFile)
    console.log(`  ${show.title} (${show.author})`)
    await sleep(200)
  }
  writeFileSync(join(DEMO, 'podcast-manifest.json'), JSON.stringify(PODCASTS, null, 2))
}

async function main() {
  ensureDir(DEMO)
  ensureDir(CACHE)
  ensureDir(MEDIA)
  if (!existsSync(FFMPEG)) throw new Error(`ffmpeg not found at ${FFMPEG}`)
  await prepareGames()
  await prepareMusic()
  await prepareBooks()
  await preparePodcasts()
  console.log('[demo] assets ready in', CACHE)
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
