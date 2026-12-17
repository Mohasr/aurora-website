import type { IconName } from '../components/Icon'
import type { GalleryFilter, ShotCategory, ShotId } from '../data/screenshots'

export type Lang = 'en' | 'ar'
export type StageId = 'games' | 'music' | 'podcasts' | 'books'
export type Tone = 'gold' | 'games' | 'music' | 'podcasts' | 'books' | 'muted'

export interface LinkCopy {
  label: string
  href: string
}

export interface StageTabCopy {
  label: string
  caption: string
  alt: string
}

export interface WorldCopy {
  id: StageId
  label: string
  tagline: string
  body: string
}

export interface PillarCopy {
  title: string
  body: string
}

export interface FeatureCardCopy {
  id: string
  icon: IconName
  tint: Tone
  title: string
  body: string
  chips?: string[]
  link?: LinkCopy
}

export interface ChapterBulletCopy {
  icon: IconName
  title: string
  text: string
}

export interface ChapterCopy {
  id: StageId
  tone: Tone
  icon: IconName
  kicker: string
  title: string
  body: string
  bullets: ChapterBulletCopy[]
  note: string
  alt: string
}

export interface RewindStepCopy {
  id: string
  icon: IconName
  short: string
  title: string
  body: string
  bullets: string[]
  alt: string
}

export interface RoadmapItemCopy {
  state: string
  tone: Tone
  title: string
  body: string
  bullets: string[]
}

export interface SwatchCopy {
  name: string
  hex: string
}

export interface Copy {
  meta: { title: string; description: string }
  skip: string
  nav: {
    about: string
    features: string
    gallery: string
    rewind: string
    design: string
    roadmap: string
    faq: string
  }
  navAria: string
  header: {
    comingSoon: string
    githubAria: string
    switchLang: string
    switchLangAria: string
    menu: string
    closeMenu: string
    home: string
  }
  hero: {
    badge: string
    titleA: string
    titleGrad: string
    titleB: string
    sub: string
    ctaPrimary: string
    ctaSecondary: string
    meta: string[]
    tabsAria: string
    tabs: Record<StageId, StageTabCopy>
    realTag: string
    stageNote: string
  }
  ticker: string[]
  about: {
    eyebrow: string
    title: string
    lead: string
    body: string
    localTitle: string
    localChips: string[]
    worldsAria: string
    worlds: WorldCopy[]
    stats: Array<{ value: string; label: string }>
    pillars: PillarCopy[]
    pillarsAria: string
  }
  features: {
    eyebrow: string
    title: string
    lead: string
    chapters: ChapterCopy[]
    extrasTitle: string
    extras: FeatureCardCopy[]
    alsoTitle: string
    also: string[]
  }
  gallery: {
    eyebrow: string
    title: string
    lead: string
    note: string
    filterAria: string
    empty: string
    filters: Record<GalleryFilter, string>
    shots: Record<ShotId, { title: string; caption: string }>
    lightbox: {
      open: string
      close: string
      prev: string
      next: string
      hint: string
      zoomIn: string
      zoomOut: string
      thumbsAria: string
      goTo: string
    }
  }
  rewind: {
    eyebrow: string
    title: string
    lead: string
    chip: string
    tabsAria: string
    prev: string
    next: string
    steps: RewindStepCopy[]
    captureNote: string
  }
  design: {
    eyebrow: string
    title: string
    lead: string
    principles: Array<{ title: string; body: string }>
    panelTitle: string
    typographyLabel: string
    typeDisplayName: string
    typeDisplayRole: string
    typeDisplaySample: string
    typeBodyName: string
    typeBodyRole: string
    typeBodySample: string
    typeArabicName: string
    typeArabicRole: string
    typeArabicSample: string
    swatchesLabel: string
    swatches: SwatchCopy[]
    templatesLabel: string
    templates: string[]
    motionLabel: string
    motionValue: string
    motionCurveAria: string
    captureNote: string
  }
  roadmap: {
    eyebrow: string
    title: string
    lead: string
    items: RoadmapItemCopy[]
    footnote: string
  }
  faq: {
    eyebrow: string
    title: string
    lead: string
    githubCta: string
    items: Array<{ q: string; a: string }>
  }
  download: {
    eyebrow: string
    title: string
    body: string
    expectTitle: string
    bullets: string[]
    cardTitle: string
    cardSub: string
    status: string
    rows: Array<{ label: string; value: string }>
    cardNote: string
    primary: string
    secondary: string
    fine: string
  }
  final: {
    title: string
    body: string
    cta: string
    secondary: string
  }
  footer: {
    blurb: string
    exploreTitle: string
    explore: LinkCopy[]
    moreTitle: string
    more: LinkCopy[]
    githubLabel: string
    legal: string
    copyright: string
  }
}

export const CATEGORY_BY_SHOT: Record<ShotId, ShotCategory> = {
  home: 'games',
  library: 'games',
  'game-detail': 'games',
  statistics: 'games',
  'monthly-recap': 'games',
  calendar: 'games',
  achievements: 'games',
  profile: 'games',
  'music-home': 'music',
  'music-fullscreen': 'music',
  'music-insights': 'music',
  podcasts: 'podcasts',
  books: 'books',
  'book-reader': 'books',
  'settings-templates': 'personalization'
}

export const GITHUB_URL = 'https://github.com/Mohasr'

const en: Copy = {
  meta: {
    title: 'Aurora — One quiet home for your games, music, podcasts and books',
    description:
      'Aurora is a beautifully calm desktop app that brings your games, music, podcasts and books into one window. Local-first, deeply personal, coming soon to Windows.'
  },
  skip: 'Skip to content',
  nav: {
    about: 'About',
    features: 'Features',
    gallery: 'Gallery',
    rewind: 'Rewind',
    design: 'Design',
    roadmap: 'Roadmap',
    faq: 'FAQ'
  },
  navAria: 'Main navigation',
  header: {
    comingSoon: 'Coming soon',
    githubAria: 'Mohasr on GitHub',
    switchLang: 'العربية',
    switchLangAria: 'Switch language to Arabic',
    menu: 'Open menu',
    closeMenu: 'Close menu',
    home: 'Aurora — back to top'
  },
  hero: {
    badge: 'Coming soon to Windows',
    titleA: '',
    titleGrad: 'A quieter home',
    titleB: ' for everything you love.',
    sub: 'Aurora brings your games, music, podcasts and books into one beautifully calm desktop app — local-first, deeply personal and built for Windows.',
    ctaPrimary: 'Take the tour',
    ctaSecondary: 'Coming soon',
    meta: ['Four workspaces, one window', 'English & العربية', 'Local-first library'],
    tabsAria: 'Preview a workspace',
    tabs: {
      games: {
        label: 'Games',
        caption:
          'A home that picks up where you left off — then Continue Playing, Recently Played, Favorites and Most Played.',
        alt: 'Aurora Games Home showing Cyberpunk 2077 hero art, the Continue Playing shelf and recent sessions'
      },
      music: {
        label: 'Music',
        caption:
          'Your sources, your playlists, your rewind — and a player bar that keeps the music going while you browse.',
        alt: 'Aurora Music Home with the album Spaces by Nils Frahm featured and a song playing in the bottom player bar'
      },
      podcasts: {
        label: 'Podcasts',
        caption: 'Continue Listening with real progress, a shelf of your shows and the latest episodes in one calm view.',
        alt: 'Aurora Podcasts Home showing Continue Listening cards and a shelf of six subscribed shows'
      },
      books: {
        label: 'Book',
        caption:
          'Your own folders, scanned in place and turned into a calm reading space with covers, metadata and a built-in PDF reader.',
        alt: 'Aurora Book library listing fifteen books with real covers and a PDF reader button'
      }
    },
    realTag: 'Live app capture',
    stageNote: 'Real screenshots from the running app — demo library only.'
  },
  ticker: [
    'Playtime tracking that survives the tray',
    'Aurora Rewind: monthly recaps & listening stories',
    'Built-in PDF reader with night, paper & sepia',
    'Offline podcast downloads',
    '8 appearance templates',
    'Local folders + Jellyfin',
    'Full English & Arabic RTL',
    'A trophy shelf computed from your history',
    'Imports from Playnite and GOG Galaxy',
    'Discord Rich Presence'
  ],
  about: {
    eyebrow: '01 — About Aurora',
    title: 'Most launchers stop at games. Aurora keeps going.',
    lead: 'Aurora is one calm, personal space for the things you already love — the games you play, the music you return to, the podcasts that keep you company and the books you are slowly finishing.',
    body: "It is local-first by design: your libraries are scanned from folders you already own, and your playtime, progress, playlists and settings stay on your machine — in plain files and a local database, not somebody else's cloud.",
    localTitle: 'Local-first, by design',
    localChips: ['No account', 'No cloud', 'Plain files'],
    worldsAria: 'The four worlds of Aurora',
    worlds: [
      {
        id: 'games',
        label: 'Games',
        tagline: 'A library that remembers.',
        body: 'Covers, playtime, sessions, collections and a calendar — your whole gaming history in one calm place.'
      },
      {
        id: 'music',
        label: 'Music',
        tagline: 'Your collection, with room to breathe.',
        body: 'Local folders and Jellyfin, playlists and favourites, wrapped around a player worth leaving on.'
      },
      {
        id: 'podcasts',
        label: 'Podcasts',
        tagline: 'Subscriptions that keep your place.',
        body: 'A shelf of your shows with resume points, played states and downloads for the road.'
      },
      {
        id: 'books',
        label: 'Book',
        tagline: 'A reading space of your own.',
        body: 'Your folders scanned in place, covers and metadata filed neatly, and a PDF reader that stays out of the way.'
      }
    ],
    stats: [
      { value: '4', label: 'workspaces in one window' },
      { value: '8', label: 'appearance templates' },
      { value: '2', label: 'languages, full RTL included' },
      { value: '0', label: 'accounts required' }
    ],
    pillars: [
      {
        title: 'Calm by default',
        body: 'Dark, quiet surfaces with one accent at a time. Nothing blinks, nothing nags, nothing fights your attention for second place.'
      },
      {
        title: 'Yours to arrange',
        body: 'Eight appearance templates, nine accent colours, adjustable density and effects. Reshape the app around the way you like to browse.'
      },
      {
        title: 'One voice, two directions',
        body: 'Every screen is designed in English and Arabic — mirrored properly, right-to-left, never bolted on as an afterthought.'
      }
    ],
    pillarsAria: 'What Aurora believes'
  },
  features: {
    eyebrow: '02 — Features',
    title: 'Everything, considered.',
    lead: 'Four worlds, each with its own rituals — and one calm design language holding them together.',
    chapters: [
      {
        id: 'games',
        tone: 'games',
        icon: 'gamepad',
        kicker: 'Games',
        title: 'A library that remembers everything.',
        body: 'Covers, playtime, sessions and collections, arranged without effort — and a home screen that always knows where you left off.',
        bullets: [
          {
            icon: 'home',
            title: 'Home at a glance',
            text: 'A hero that picks up where you left off, with Continue Playing, Recently Played, Favorites and Most Played shelves.'
          },
          {
            icon: 'clock',
            title: 'Playtime you can trust',
            text: 'Real sessions tracked while a game runs — even minimised to the tray — with importers for Playnite and GOG Galaxy.'
          },
          {
            icon: 'library',
            title: 'Library, collections and details',
            text: "Search, sort, pin and group games into smart or manual collections; hero art, metadata and launch targets live on each game's page."
          }
        ],
        note: 'Games · Library, captured from the running app with the demo library.',
        alt: 'Aurora Games Library showing twelve games as a poster grid with titles, years and playtime'
      },
      {
        id: 'music',
        tone: 'music',
        icon: 'music',
        kicker: 'Music',
        title: 'Your collection, with room to breathe.',
        body: 'Local folders and Jellyfin side by side, wrapped in a player that treats an album like an album.',
        bullets: [
          {
            icon: 'hardDrive',
            title: 'Your sources, together',
            text: 'Scan local folders or connect Jellyfin; albums, artists, genres, playlists and favourites stay one click away.'
          },
          {
            icon: 'headphones',
            title: 'A player built for the album',
            text: 'Full-screen now playing, lyrics, queue, sleep timer, playback speed and a live seek bar that moves with the track.'
          },
          {
            icon: 'sparkles',
            title: 'Rewind and offline',
            text: 'Aurora Rewind turns your listening into a monthly story, while radio and offline downloads keep the music going anywhere.'
          }
        ],
        note: "Music · Full-screen now playing — Nils Frahm's Spaces in the demo library.",
        alt: 'Aurora full-screen music player showing the album Spaces by Nils Frahm with a soft grey ambient background and progress bar'
      },
      {
        id: 'podcasts',
        tone: 'podcasts',
        icon: 'podcast',
        kicker: 'Podcasts',
        title: 'Subscriptions that keep your place.',
        body: 'Your shows sit on a proper shelf — not buried in an endless feed.',
        bullets: [
          {
            icon: 'play',
            title: 'Continue Listening',
            text: 'Pick up mid-episode with real progress bars for every show and episode.'
          },
          {
            icon: 'library',
            title: 'A shelf for your shows',
            text: 'Subscribe by RSS feed and browse your shows, latest episodes or the whole library.'
          },
          {
            icon: 'download',
            title: 'Offline for the commute',
            text: 'Download episodes for later, mark them played and let Aurora remember exactly where you stopped.'
          }
        ],
        note: 'Podcasts · Home, with Continue Listening and six subscribed shows.',
        alt: 'Aurora Podcasts Home showing Continue Listening cards for The Daily, Huberman Lab and others above a shelf of six subscribed shows'
      },
      {
        id: 'books',
        tone: 'books',
        icon: 'book',
        kicker: 'Book',
        title: 'A quiet reading space of your own.',
        body: 'Point Aurora at the folders you already own; it files the covers, the metadata and the formats in place.',
        bullets: [
          {
            icon: 'book',
            title: 'Your formats, in place',
            text: 'PDF, EPUB, MOBI, AZW3, DJVU, CBZ, CBR, FB2 and TXT scanned in place, with covers, page counts and duplicate detection.'
          },
          {
            icon: 'eye',
            title: 'A built-in PDF reader',
            text: 'Night, paper and sepia themes, zoom, search, bookmarks, focus mode and saved progress for every book you open.'
          },
          {
            icon: 'compass',
            title: 'Discover and manage',
            text: 'Find new titles from built-in book sources and keep track of downloads right beside your local library.'
          }
        ],
        note: 'Book · Built-in PDF reader, showing Frankenstein in night mode.',
        alt: 'Aurora built-in PDF reader showing the cover of Frankenstein in night mode with reading progress, zoom and colour controls on the right'
      }
    ],
    extrasTitle: 'Beyond the workspaces',
    extras: [
      {
        id: 'rewind',
        icon: 'sparkles',
        tint: 'gold',
        title: 'Aurora Rewind',
        body: 'Monthly recaps, all-time statistics, personal records, listening insights and a calendar painted with what you played. Your history, told back to you in a way that is genuinely worth a look.',
        chips: ['Monthly recap', 'Personal records', 'Activity calendar'],
        link: { label: 'Explore Aurora Rewind', href: '#rewind' }
      },
      {
        id: 'personalise',
        icon: 'palette',
        tint: 'gold',
        title: 'Make it yours',
        body: 'Eight appearance templates from OLED to Cinematic, nine accent colours plus a custom one, adjustable density, card size, corner radius and background effects — saved as your own presets.',
        chips: ['8 templates', '9 accents', 'Custom presets']
      },
      {
        id: 'language',
        icon: 'globe',
        tint: 'gold',
        title: 'Speaks both directions',
        body: 'Every screen is translated into English and Arabic with a properly mirrored right-to-left layout, plus rebindable shortcuts and gamepad or arrow-key navigation for the couch.',
        chips: ['English & العربية', 'Rebindable shortcuts', 'Gamepad navigation']
      }
    ],
    alsoTitle: 'Also inside',
    also: [
      'English & العربية',
      '8 appearance templates',
      'Rebindable shortcuts',
      'Gamepad & arrow-key navigation',
      'Discord Rich Presence',
      'Playnite & GOG Galaxy importers',
      'Tray playtime tracking',
      'Prayer Companion',
      'Arcade mini-games',
      'Pets companions',
      'Cache & storage tools',
      'Built-in diagnostics'
    ]
  },
  gallery: {
    eyebrow: '03 — Gallery',
    title: 'The real thing, at every turn.',
    lead: 'No mockups and no renders. Every frame here was captured from the running Aurora desktop app with a demo library — real artwork, covers, feeds and pages.',
    note: 'Click any frame to open it full-size — zoom in to inspect the details.',
    filterAria: 'Filter screenshots by workspace',
    empty: 'No screenshots in this view yet.',
    filters: {
      all: 'All',
      games: 'Games',
      music: 'Music',
      podcasts: 'Podcasts',
      books: 'Book',
      personalization: 'Personalization'
    },
    shots: {
      home: {
        title: 'Home, at a glance',
        caption:
          'The hero picks up where you left off, followed by Continue Playing, Recently Played, Favorites and Most Played shelves.'
      },
      library: {
        title: 'The Library',
        caption:
          'Twelve games in a grid showing cover, year and playtime; search, sort, filter, pin and collections are one click away.'
      },
      'game-detail': {
        title: 'Game details',
        caption: 'Hero art, metadata, genres, launch target and playtime — with Advanced Metadata one tap away.'
      },
      statistics: {
        title: 'Your gaming story',
        caption: 'Playtime, games played, sessions and average length — with activity trends and playing habits.'
      },
      'monthly-recap': {
        title: 'Monthly recap',
        caption: 'A cinematic look back: Game of the Month, top games, active days and total time played.'
      },
      calendar: {
        title: 'Your gaming calendar',
        caption: 'Every day painted with the games you played and a timeline for the date you select.'
      },
      achievements: {
        title: 'Trophy shelf',
        caption: 'Milestones unlocked by your own history and habits — not scraped from a store.'
      },
      profile: {
        title: 'Player profile',
        caption: 'Your totals, trophies, most played games and favourites on a single page.'
      },
      'music-home': {
        title: 'Music home',
        caption: 'A featured album, most-played shelf, album picks and a player bar that keeps playing.'
      },
      'music-fullscreen': {
        title: 'Full-screen player',
        caption: 'Just the album, the track and time — controls stay out of the way until you move.'
      },
      'music-insights': {
        title: 'Aurora Rewind · Listening',
        caption: 'Your listening story: top artist, song, album, genre DNA and streak for the month.'
      },
      podcasts: {
        title: 'Podcasts home',
        caption: 'Continue Listening with real progress, your shows shelf and the latest episodes.'
      },
      books: {
        title: 'Book library',
        caption: 'Fifteen books scanned in place from a local folder — covers, formats, page counts and zero duplicates.'
      },
      'book-reader': {
        title: 'Built-in PDF reader',
        caption: 'Night theme, zoom, page controls, brightness and contrast — with progress saved per book.'
      },
      'settings-templates': {
        title: 'Appearance templates',
        caption: 'Eight presets from OLED to Cinematic, plus accent colours, density and card shape.'
      }
    },
    lightbox: {
      open: 'Open screenshot:',
      close: 'Close',
      prev: 'Previous screenshot',
      next: 'Next screenshot',
      hint: '← → browse · Z zoom · Esc close',
      zoomIn: 'Zoom in',
      zoomOut: 'Zoom out',
      thumbsAria: 'Screenshots in this view',
      goTo: 'Show screenshot'
    }
  },
  rewind: {
    eyebrow: '04 — Deep feature',
    title: 'Aurora Rewind: the story your library tells.',
    lead: 'Every session and every play is recorded locally. Aurora Rewind turns those quiet logs into something worth looking at — recaps for the month, statistics from a day to all time, a listening story and a calendar of your year.',
    chip: 'Computed on your PC · No cloud account',
    tabsAria: 'Aurora Rewind views',
    prev: 'Previous view',
    next: 'Next view',
    captureNote: 'Captured from the real app with a demo library.',
    steps: [
      {
        id: 'recap',
        icon: 'sparkles',
        short: 'Monthly Recap',
        title: 'Your month, in cinematic form.',
        body: 'Aurora sums up the month with a hero for your Game of the Month, total hours, games touched, active days and average session — then compares it with the month before.',
        bullets: [
          'Game of the Month with playtime, sessions and days played',
          'Top five games ranked by time',
          'Month-over-month comparison'
        ],
        alt: 'Aurora Monthly Recap for December 2026 showing 117 hours 32 minutes, Game of the Month Cyberpunk 2077 and top games'
      },
      {
        id: 'stats',
        icon: 'chart',
        short: 'Gaming Statistics',
        title: 'From today to all time.',
        body: 'Switch between Today, 7 days, week, 30 days, month, year and all time. Headline numbers sit above an activity curve, playing habits, time-of-day mix, most-played games and a full activity calendar.',
        bullets: [
          'Playtime, games played, sessions and average session',
          'Activity chart and playing habits',
          'Most played ranking and activity calendar'
        ],
        alt: 'Aurora Statistics all-time view showing 1182 hours 48 minutes, 12 games played and 336 sessions'
      },
      {
        id: 'music',
        icon: 'headphones',
        short: 'Listening Rewind',
        title: 'The month in music that stayed with you.',
        body: 'Music gets the same treatment: total listening time, your number-one artist, top song, top album, genre DNA, most-played artists and your daily streak — with Classic and Statistic views alongside the cinematic Rewind.',
        bullets: [
          'Top artist, top song and top album',
          'Genre DNA and most-played artists',
          'Daily streak and month-over-month trend'
        ],
        alt: 'Aurora listening story showing 54 minutes of music, top artist Amr Diab, top song Tamly Maak and genre Jazz'
      },
      {
        id: 'calendar',
        icon: 'calendar',
        short: 'Gaming Calendar',
        title: 'Every session, drawn on a calendar.',
        body: 'Each day is painted with the art of the games you played. Pick any date to see its timeline — what you played, for how long and when. Switch to the year view when you want the bigger picture.',
        bullets: ['Month and year views', 'Per-day playtime and game art', 'Timeline for the selected day'],
        alt: 'Aurora Calendar for December 2026 with game artwork on each day and a detail panel for December 17 showing Cyberpunk 2077'
      },
      {
        id: 'trophies',
        icon: 'trophy',
        short: 'Trophy Shelf',
        title: 'Milestones that unlock themselves.',
        body: 'Achievements are computed live from your playtime, library, habits and music — single sessions, streaks, collections, late nights and listening milestones. No store APIs, no scraping, just your own story.',
        bullets: [
          'Playtime, session and streak milestones',
          'Collection, habit and music achievements',
          "Progress bars for what's next"
        ],
        alt: 'Aurora Achievements page showing 23 of 34 unlocked trophies including playtime, lifetime playtime and session milestones'
      }
    ]
  },
  design: {
    eyebrow: '05 — Design philosophy',
    title: 'Quiet by design. Alive by detail.',
    lead: 'Aurora follows a small set of rules on every screen. They are the reason four very different workspaces feel like one product.',
    principles: [
      {
        title: 'OLED first',
        body: 'A true-dark canvas, hairline borders and glass only where it earns its place. Colour comes from one accent at a time — warm gold (#e8b04b) by default.'
      },
      {
        title: 'A colour for every world',
        body: 'Each workspace carries its own tint: emerald for Games, violet for Music, amber for Podcasts and coral for Book. You always know where you are.'
      },
      {
        title: 'Type with presence',
        body: 'Space Grotesk gives headings their character, Inter keeps the interface exact, and IBM Plex Sans Arabic carries the whole experience in Arabic — mirrored right-to-left, properly.'
      },
      {
        title: 'Motion with intent',
        body: 'Most transitions land in 220 milliseconds on a single easing curve, and only transform and opacity animate. When your system asks for reduced motion, Aurora listens.'
      },
      {
        title: 'Made to be rearranged',
        body: 'Eight templates, nine accents plus a custom colour, four card sizes, density and corner radius, background effects and motion speed — saved as your own presets.'
      }
    ],
    panelTitle: 'The system, up close',
    typographyLabel: 'Typography',
    typeDisplayName: 'Space Grotesk',
    typeDisplayRole: 'Display',
    typeDisplaySample: 'Quiet by design.',
    typeBodyName: 'Inter',
    typeBodyRole: 'Interface',
    typeBodySample: 'Every label, list and line of copy stays exact and calm.',
    typeArabicName: 'IBM Plex Sans Arabic',
    typeArabicRole: 'Arabic',
    typeArabicSample: 'هادئ في التصميم، نابض بالتفاصيل.',
    swatchesLabel: 'Accent colours',
    swatches: [
      { name: 'Gold', hex: '#e8b04b' },
      { name: 'Sky', hex: '#38bdf8' },
      { name: 'Teal', hex: '#2dd4bf' },
      { name: 'Ember', hex: '#e28b56' },
      { name: 'Violet', hex: '#c084fc' },
      { name: 'Rose', hex: '#f472b6' },
      { name: 'Emerald', hex: '#34d399' },
      { name: 'Coral', hex: '#f87171' },
      { name: 'Pearl', hex: '#f5f2ea' }
    ],
    templatesLabel: 'Templates',
    templates: ['Cinematic', 'Midnight', 'OLED', 'Glass', 'Compact', 'Showcase', 'Minimal', 'Classic'],
    motionLabel: 'Default motion',
    motionValue: '220 ms · cubic-bezier(0.22, 1, 0.36, 1)',
    motionCurveAria: 'Easing curve rising quickly at the start and settling gently',
    captureNote: 'Screenshot: Settings → Templates, running the OLED template.'
  },
  roadmap: {
    eyebrow: '06 — Roadmap',
    title: 'Where Aurora is headed.',
    lead: 'No countdowns and no promised dates. Here is what is true today, and what comes next.',
    items: [
      {
        state: 'Now',
        tone: 'gold',
        title: 'Private beta, polished daily',
        body: 'Aurora 1.9.x is in daily use and active development.',
        bullets: [
          'Games, Music, Podcasts and Book workspaces',
          'Rewind, calendar and trophy shelf',
          'Eight templates and full Arabic support'
        ]
      },
      {
        state: 'Next',
        tone: 'games',
        title: 'The first public release',
        body: 'Aurora for Windows, packaged and ready for your PC — with a clean installer and a portable build. The download will appear on this page.',
        bullets: [
          'Windows installer and portable build',
          'Download section goes live on this site',
          'Release notes published on GitHub'
        ]
      },
      {
        state: 'Later',
        tone: 'music',
        title: 'Your phone, quietly connected',
        body: 'A mobile companion that pairs with Aurora over your home Wi-Fi — control the game library from the couch, and stream your music and podcasts around the house.',
        bullets: ['Pair over local Wi-Fi', 'Remote for your game library', 'Music and podcast streaming to your phone']
      },
      {
        state: 'Exploring',
        tone: 'muted',
        title: 'Beyond Windows',
        body: "Aurora is Windows-first on purpose. Other platforms are not announced yet — if that changes, you'll read it here first.",
        bullets: ["No platform promises we can't keep", 'Quality on Windows comes first']
      }
    ],
    footnote: 'Roadmap items describe intentions, not guarantees. When something ships, it will be listed in the release notes.'
  },
  faq: {
    eyebrow: '07 — FAQ',
    title: 'Good questions, straight answers.',
    lead: "If something isn't covered here, the GitHub profile is the best place to ask.",
    githubCta: 'Find Mohasr on GitHub',
    items: [
      {
        q: 'When can I download Aurora?',
        a: 'Not yet. Aurora is finishing its final polish and the first public Windows build is coming soon. There are no installers on this site today — when there are, they will be hard to miss.'
      },
      {
        q: 'What will it run on?',
        a: 'Aurora is being prepared for Windows 10 and 11 (64-bit) first, with an installer and a portable build planned for launch.'
      },
      {
        q: 'Will Aurora be free? How much will it cost?',
        a: "Pricing hasn't been announced yet. Whatever it is, it will be stated clearly here before anything is available to download."
      },
      {
        q: 'Do I need an account or a subscription?',
        a: 'No account, no sign-in, no feed algorithm. Aurora is a desktop app for the libraries you already have.'
      },
      {
        q: 'Where does my data live?',
        a: 'On your PC. Games, playtime sessions, playlists, listening history, podcast progress and reading progress are stored in local files and a local SQLite database. The internet is only used when a feature needs it — artwork, metadata, feeds or optional online sources.'
      },
      {
        q: 'Will my music, podcasts and books work?',
        a: "Music comes from local folders and Jellyfin, podcasts from RSS feeds with offline downloads, and books are scanned from your folders in PDF, EPUB, MOBI, AZW3, DJVU, CBZ, CBR, FB2 and TXT. PDFs get the built-in reader; other formats open in your system's default app."
      },
      {
        q: 'Does it speak Arabic?',
        a: 'نعم — yes. The whole interface is available in English and Arabic with a complete right-to-left layout, and switching takes one click in Settings.'
      },
      {
        q: 'Is Aurora open source?',
        a: "Aurora's source code is private today. Progress, release notes and other projects are shared on GitHub at github.com/Mohasr."
      },
      {
        q: 'Are the screenshots on this site real?',
        a: 'Every one of them. They were captured from the running Aurora desktop app using a demo library — real code, real artwork and real interactions. Game art, covers and podcast artwork belong to their respective owners.'
      }
    ]
  },
  download: {
    eyebrow: '08 — Download',
    title: 'Aurora is coming soon.',
    body: 'There is no public installer yet — and we would rather tell you that than hand you a fake button. The first Windows release is in final polish. When it is ready, the download and release notes will land right here.',
    expectTitle: 'What to expect at launch',
    bullets: ['Windows 10 & 11 · 64-bit', 'Installer and portable build planned', 'Release notes published on GitHub first'],
    cardTitle: 'Aurora for Windows',
    cardSub: 'Desktop app · Games, Music, Podcasts, Book',
    status: 'Coming soon',
    rows: [
      { label: 'Installer', value: 'Planned' },
      { label: 'Portable build', value: 'Planned' },
      { label: 'Download link', value: 'Not available yet' }
    ],
    cardNote: 'Nothing to download today — check back soon.',
    primary: 'Follow updates on GitHub',
    secondary: 'Back to top',
    fine: 'No newsletter and no fake countdown. Just a real release when Aurora is ready.'
  },
  final: {
    title: 'One quiet home, almost ready.',
    body: 'Release notes, new screenshots and the launch announcement will appear on GitHub first. Come say hello.',
    cta: 'Visit github.com/Mohasr',
    secondary: 'Back to top'
  },
  footer: {
    blurb: 'A desktop home for your games, music, podcasts and books. Built with care by Mohasr.',
    exploreTitle: 'Explore',
    explore: [
      { label: 'About', href: '#about' },
      { label: 'Features', href: '#features' },
      { label: 'Gallery', href: '#gallery' },
      { label: 'Aurora Rewind', href: '#rewind' }
    ],
    moreTitle: 'More',
    more: [
      { label: 'Design', href: '#design' },
      { label: 'Roadmap', href: '#roadmap' },
      { label: 'FAQ', href: '#faq' },
      { label: 'Download', href: '#download' }
    ],
    githubLabel: 'Mohasr on GitHub',
    legal:
      'Screenshots are captures of the real Aurora desktop app using a demo library. Game titles, game artwork, album covers, podcast artwork and book covers belong to their respective owners and appear here only as part of that demo library.',
    copyright: '© 2026 Aurora. Built by Mohasr.'
  }
}

const ar: Copy = {
  meta: {
    title: 'أورورا — بيتٌ هادئ لألعابك وموسيقاك وبودكاستاتك وكتبك',
    description:
      'أورورا تطبيق مكتبي هادئ وأنيق يجمع ألعابك وموسيقاك وبودكاستاتك وكتبك في نافذة واحدة. يعمل محليًا أولًا، ويشبهك، وقريبًا على ويندوز.'
  },
  skip: 'تخطَّ إلى المحتوى',
  nav: {
    about: 'عن أورورا',
    features: 'المزايا',
    gallery: 'المعرض',
    rewind: 'ريوايند',
    design: 'التصميم',
    roadmap: 'خارطة الطريق',
    faq: 'الأسئلة'
  },
  navAria: 'التنقّل الرئيسي',
  header: {
    comingSoon: 'قريبًا',
    githubAria: 'حساب Mohasr على GitHub',
    switchLang: 'English',
    switchLangAria: 'التبديل إلى اللغة الإنجليزية',
    menu: 'فتح القائمة',
    closeMenu: 'إغلاق القائمة',
    home: 'أورورا — العودة إلى الأعلى'
  },
  hero: {
    badge: 'قريبًا على ويندوز',
    titleA: '',
    titleGrad: 'بيتٌ أهدأ',
    titleB: ' لكل ما تحب.',
    sub: 'تجمع Aurora ألعابك وموسيقاك وبودكاستاتك وكتبك في تطبيق مكتبي واحد هادئ وجميل — يعمل محليًا أولًا، ويشبهك، ومصمّم لويندوز.',
    ctaPrimary: 'تعرّف على التطبيق',
    ctaSecondary: 'قريبًا',
    meta: ['أربع مساحات في نافذة واحدة', 'العربية والإنجليزية', 'مكتبة محلية أولًا'],
    tabsAria: 'معاينة إحدى المساحات',
    tabs: {
      games: {
        label: 'الألعاب',
        caption: 'واجهة رئيسية تكمل من حيث توقفت — ثم «متابعة اللعب» و«لُعبت مؤخرًا» و«المفضلة» و«الأكثر لعبًا».',
        alt: 'الصفحة الرئيسية لمساحة الألعاب في أورورا وتظهر فيها لعبة Cyberpunk 2077 وصفوف متابعة اللعب والجلسات الأخيرة'
      },
      music: {
        label: 'الموسيقى',
        caption: 'مصادرك وقوائمك وملخّص استماعك — وشريط تشغيل يبقي الموسيقى مستمرة بينما تتنقّل.',
        alt: 'الصفحة الرئيسية للموسيقى في أورورا مع ألبوم Spaces لـ Nils Frahm وشريط تشغيل أغنية في الأسفل'
      },
      podcasts: {
        label: 'البودكاست',
        caption: '«متابعة الاستماع» بتقدّم حقيقي، ورفّ لبرامجك، وأحدث الحلقات في واجهة واحدة هادئة.',
        alt: 'الصفحة الرئيسية للبودكاست في أورورا وتعرض بطاقات متابعة الاستماع وستة برامج مشتركة'
      },
      books: {
        label: 'الكتب',
        caption: 'مجلداتك الخاصة تُفحص في مكانها وتتحول إلى مساحة قراءة هادئة بأغلفة وبيانات وصفية وقارئ PDF مدمج.',
        alt: 'مكتبة الكتب في أورورا وتعرض خمسة عشر كتابًا بأغلفة حقيقية وزر لفتح قارئ PDF'
      }
    },
    realTag: 'لقطة حقيقية للتطبيق',
    stageNote: 'لقطات حقيقية من التطبيق أثناء تشغيله — بمكتبة تجريبية فقط.'
  },
  ticker: [
    'تتبّع وقت اللعب حتى مع التصغير إلى شريط النظام',
    'Aurora Rewind: ملخّصات شهرية وقصص استماع',
    'قارئ PDF مدمج بسمات ليلية وورقية وبنية',
    'تنزيل حلقات البودكاست للاستماع دون اتصال',
    '8 قوالب مظهر',
    'مجلدات محلية وJellyfin',
    'واجهة كاملة بالعربية مع RTL',
    'رفّ جوائز يُحتسب من تاريخك الحقيقي',
    'استيراد من Playnite وGOG Galaxy',
    'تكامل Discord Rich Presence'
  ],
  about: {
    eyebrow: '01 — عن أورورا',
    title: 'معظم المشغّلات تتوقف عند الألعاب. أورورا تكمل الطريق.',
    lead: 'أورورا مساحة واحدة هادئة وشخصية للأشياء التي تحبها أصلًا — الألعاب التي تلعبها، والموسيقى التي تعود إليها، والبودكاست الذي يرافقك، والكتب التي تنهيها على مهل.',
    body: 'إنها محلية أولًا بطبيعتها: تُفحص مكتباتك من المجلدات التي تملكها بالفعل، ويبقى وقت لعبك وتقدّمك وقوائمك وإعداداتك على جهازك — في ملفات واضحة وقاعدة بيانات محلية، لا في سحابة أحد آخر.',
    localTitle: 'محلية أولًا، بطبيعتها',
    localChips: ['بلا حساب', 'بلا سحابة', 'ملفات واضحة'],
    worldsAria: 'عوالم أورورا الأربعة',
    worlds: [
      {
        id: 'games',
        label: 'الألعاب',
        tagline: 'مكتبة تتذكّر.',
        body: 'أغلفة ووقت لعب وجلسات ومجموعات وتقويم — تاريخ لعبك كله في مكان واحد هادئ.'
      },
      {
        id: 'music',
        label: 'الموسيقى',
        tagline: 'مجموعتك، بمساحة تتنفّس.',
        body: 'مجلدات محلية وJellyfin وقوائم ومفضلات، حول مشغّل يستحق أن يبقى مفتوحًا.'
      },
      {
        id: 'podcasts',
        label: 'البودكاست',
        tagline: 'اشتراكات تحفظ لك مكانك.',
        body: 'رفّ لبرامجك بنقاط استئناف وحالات استماع وتنزيلات للطريق.'
      },
      {
        id: 'books',
        label: 'الكتب',
        tagline: 'مساحة قراءة خاصة بك.',
        body: 'مجلداتك تُفحص في مكانها، وأغلفة وبيانات تُرتَّب بعناية، وقارئ PDF لا يقف في طريقك.'
      }
    ],
    stats: [
      { value: '4', label: 'مساحات عمل في نافذة واحدة' },
      { value: '8', label: 'قوالب مظهر جاهزة' },
      { value: '2', label: 'لغتان مع دعم كامل للاتجاه من اليمين' },
      { value: '0', label: 'حسابات مطلوبة' }
    ],
    pillars: [
      {
        title: 'الهدوء أولًا',
        body: 'أسطح داكنة ساكنة ولون تمييز واحد في كل مرة. لا شيء يومض، ولا شيء يلاحقك، ولا شيء ينافس انتباهك.'
      },
      {
        title: 'لك أن ترتّبها كما تشاء',
        body: 'ثمانية قوالب مظهر وتسعة ألوان تمييز وكثافة وتأثيرات قابلة للضبط. أعِد تشكيل التطبيق كما تحب أن تتصفّح.'
      },
      {
        title: 'اتجاهان بلغة واحدة',
        body: 'كل شاشة مصمّمة بالإنجليزية والعربية — بترتيب معكوس من اليمين إلى اليسار كما ينبغي، لا كإضافة لاحقة.'
      }
    ],
    pillarsAria: 'ما تؤمن به أورورا'
  },
  features: {
    eyebrow: '02 — المزايا',
    title: 'كل شيء، بعناية.',
    lead: 'أربعة عوالم، لكل منها طقوسه — ولغة تصميم واحدة هادئة تجمعها.',
    chapters: [
      {
        id: 'games',
        tone: 'games',
        icon: 'gamepad',
        kicker: 'الألعاب',
        title: 'مكتبة تتذكّر كل شيء.',
        body: 'أغلفة ووقت لعب وجلسات ومجموعات، مرتّبة بلا عناء — وواجهة رئيسية تعرف دائمًا من أين تكمل.',
        bullets: [
          {
            icon: 'home',
            title: 'الرئيسية بنظرة واحدة',
            text: 'واجهة تبدأ من حيث توقفت، مع صفوف «متابعة اللعب» و«لُعبت مؤخرًا» و«المفضلة» و«الأكثر لعبًا».'
          },
          {
            icon: 'clock',
            title: 'وقت لعب تثق به',
            text: 'جلسات حقيقية تُتتبَّع أثناء تشغيل اللعبة — حتى مع تصغيرها إلى شريط النظام — مع استيراد من Playnite وGOG Galaxy.'
          },
          {
            icon: 'library',
            title: 'المكتبة والمجموعات والتفاصيل',
            text: 'ابحث ورتّب وثبّت وصنّف ألعابك في مجموعات ذكية أو يدوية؛ والعمل الفني والبيانات وهدف التشغيل في صفحة كل لعبة.'
          }
        ],
        note: 'الألعاب · المكتبة، لقطة من التطبيق أثناء تشغيله بمكتبة تجريبية.',
        alt: 'مكتبة الألعاب في أورورا وتعرض اثنتي عشرة لعبة كملصقات مع العناوين والسنوات ووقت اللعب'
      },
      {
        id: 'music',
        tone: 'music',
        icon: 'music',
        kicker: 'الموسيقى',
        title: 'مجموعتك، بمساحة تتنفّس.',
        body: 'المجلدات المحلية وJellyfin جنبًا إلى جنب، داخل مشغّل يعامل الألبوم كما يستحق.',
        bullets: [
          {
            icon: 'hardDrive',
            title: 'مصادرك في مكان واحد',
            text: 'افحص المجلدات المحلية أو اتصل بـJellyfin؛ الألبومات والفنانون والأنواع وقوائم التشغيل والمفضلة على بُعد نقرة.'
          },
          {
            icon: 'headphones',
            title: 'مشغّل مصمّم للألبوم',
            text: 'ملء الشاشة بالكلمات وقائمة الانتظار ومؤقّت النوم وسرعة التشغيل وشريط تقدّم حيّ يتحرك مع الأغنية.'
          },
          {
            icon: 'sparkles',
            title: 'Rewind والعمل دون اتصال',
            text: 'يحوّل Aurora Rewind استماعك إلى قصة شهرية، بينما يُبقي الراديو والتنزيل دون اتصال الموسيقى مستمرة في أي مكان.'
          }
        ],
        note: 'الموسيقى · المشغّل بملء الشاشة — ألبوم Spaces لـNils Frahm في المكتبة التجريبية.',
        alt: 'مشغّل الموسيقى بملء الشاشة في أورورا ويعرض ألبوم Spaces لـNils Frahm بخلفية رمادية هادئة وشريط تقدّم'
      },
      {
        id: 'podcasts',
        tone: 'podcasts',
        icon: 'podcast',
        kicker: 'البودكاست',
        title: 'اشتراكات تحفظ لك مكانك.',
        body: 'برامجك تجلس على رفّ أنيق — لا مدفونة في خلاصة لا تنتهي.',
        bullets: [
          {
            icon: 'play',
            title: 'متابعة الاستماع',
            text: 'أكمل من منتصف الحلقة بأشرطة تقدّم حقيقية لكل برنامج وحلقة.'
          },
          {
            icon: 'library',
            title: 'رفّ لبرامجك',
            text: 'اشترك عبر تغذية RSS وتصفّح برامجك أو أحدث الحلقات أو المكتبة كاملة.'
          },
          {
            icon: 'download',
            title: 'دون اتصال للطريق',
            text: 'نزّل الحلقات لوقت لاحق، وحدّد ما أنهيته، ودع أورورا تتذكّر بدقة أين توقفت.'
          }
        ],
        note: 'البودكاست · الرئيسية، مع «متابعة الاستماع» وستة برامج مشتركة.',
        alt: 'الصفحة الرئيسية للبودكاست في أورورا وتعرض بطاقات متابعة الاستماع لـThe Daily وHuberman Lab وغيرها فوق رفّ من ستة برامج'
      },
      {
        id: 'books',
        tone: 'books',
        icon: 'book',
        kicker: 'الكتب',
        title: 'مساحة قراءة هادئة خاصة بك.',
        body: 'وجّه أورورا إلى المجلدات التي تملكها بالفعل؛ وستُرتّب الأغلفة والبيانات والصيغ في مكانها.',
        bullets: [
          {
            icon: 'book',
            title: 'صيغك في مكانها',
            text: 'تُفحص ملفات PDF وEPUB وMOBI وAZW3 وDJVU وCBZ وCBR وFB2 وTXT في مكانها، مع الأغلفة وعدد الصفحات وكشف التكرارات.'
          },
          {
            icon: 'eye',
            title: 'قارئ PDF مدمج',
            text: 'سمات ليلية وورقية وبنية، وتكبير وبحث وإشارات مرجعية ووضع تركيز وحفظ للتقدّم في كل كتاب تفتحه.'
          },
          {
            icon: 'compass',
            title: 'اكتشف وأدِر',
            text: 'اعثر على عناوين جديدة من مصادر الكتب المدمجة وتابع التنزيلات جانب مكتبتك المحلية.'
          }
        ],
        note: 'الكتب · قارئ PDF المدمج، ويعرض كتاب Frankenstein بالسمة الليلية.',
        alt: 'قارئ PDF المدمج في أورورا ويعرض غلاف رواية Frankenstein بالسمة الليلية مع تقدّم القراءة والتكبير وأدوات الألوان على اليمين'
      }
    ],
    extrasTitle: 'أكثر من مجرد مساحات',
    extras: [
      {
        id: 'rewind',
        icon: 'sparkles',
        tint: 'gold',
        title: 'Aurora Rewind',
        body: 'ملخّصات شهرية وإحصاءات شاملة وأرقام قياسية ورؤى للاستماع وتقويم تتراءى فيه الألعاب التي لعبتها. تاريخك يُروى لك من جديد بطريقة تستحق النظر.',
        chips: ['الملخّص الشهري', 'الأرقام الشخصية', 'تقويم النشاط'],
        link: { label: 'استكشف Aurora Rewind', href: '#rewind' }
      },
      {
        id: 'personalise',
        icon: 'palette',
        tint: 'gold',
        title: 'اجعلها على ذوقك',
        body: 'ثمانية قوالب مظهر من OLED إلى Cinematic، وتسعة ألوان تمييز مع لون مخصّص، وكثافة وحجم بطاقات واستدارة زوايا وتأثيرات خلفية قابلة للضبط — تُحفظ كقوالبك الخاصة.',
        chips: ['8 قوالب', '9 ألوان تمييز', 'قوالب مخصّصة']
      },
      {
        id: 'language',
        icon: 'globe',
        tint: 'gold',
        title: 'تتحدث الاتجاهين',
        body: 'كل شاشة مترجمة إلى الإنجليزية والعربية بتخطيط معكوس بعناية من اليمين إلى اليسار، مع اختصارات قابلة لإعادة التعيين وتنقّل بيد التحكم أو الأسهم للأريكة.',
        chips: ['العربية والإنجليزية', 'اختصارات قابلة للتخصيص', 'تنقّل بيد التحكم']
      }
    ],
    alsoTitle: 'وأيضًا بالداخل',
    also: [
      'العربية والإنجليزية',
      '8 قوالب مظهر',
      'اختصارات قابلة للتخصيص',
      'تنقّل بيد التحكم والأسهم',
      'تكامل Discord Rich Presence',
      'استيراد من Playnite وGOG Galaxy',
      'تتبّع وقت اللعب أثناء التصغير',
      'رفيق الصلاة',
      'ألعاب Arcade المصغّرة',
      'رفقاء Pets',
      'أدوات الذاكرة والتخزين',
      'تشخيصات مدمجة'
    ]
  },
  gallery: {
    eyebrow: '03 — المعرض',
    title: 'التطبيق الحقيقي، في كل زاوية.',
    lead: 'لا رسومات تسويقية ولا محاكاة. كل لقطة هنا أُخذت من تطبيق أورورا المكتبي أثناء تشغيله بمكتبة تجريبية — أعمال فنية وأغلفة وتغذيات وصفحات حقيقية.',
    note: 'اضغط على أي لقطة لعرضها بالحجم الكامل — وبإمكانك تكبيرها لفحص التفاصيل.',
    filterAria: 'تصفية اللقطات حسب المساحة',
    empty: 'لا توجد لقطات في هذا العرض بعد.',
    filters: {
      all: 'الكل',
      games: 'الألعاب',
      music: 'الموسيقى',
      podcasts: 'البودكاست',
      books: 'الكتب',
      personalization: 'التخصيص'
    },
    shots: {
      home: {
        title: 'الرئيسية بنظرة واحدة',
        caption: 'الواجهة الرئيسية تبدأ من حيث توقفت، وتليها صفوف «متابعة اللعب» و«لُعبت مؤخرًا» و«المفضلة» و«الأكثر لعبًا».'
      },
      library: {
        title: 'المكتبة',
        caption: 'اثنتا عشرة لعبة في شبكة تعرض الغلاف والسنة ووقت اللعب؛ والبحث والترتيب والتصفية والتثبيت والمجموعات على بُعد نقرة.'
      },
      'game-detail': {
        title: 'تفاصيل اللعبة',
        caption: 'عمل فني رئيسي وبيانات وصفية وتصنيفات وهدف التشغيل ووقت اللعب — مع «بيانات متقدمة» على بُعد لمسة.'
      },
      statistics: {
        title: 'قصة لعبك',
        caption: 'وقت اللعب والألعاب والجلسات ومتوسط طولها، مع منحنيات النشاط وعادات اللعب.'
      },
      'monthly-recap': {
        title: 'الملخّص الشهري',
        caption: 'نظرة سينمائية إلى الشهر: لعبة الشهر وأفضل الألعاب والأيام النشطة وإجمالي الوقت.'
      },
      calendar: {
        title: 'تقويم اللعب',
        caption: 'كل يوم مرسوم بعمل فني للعبة لعبته، وخط زمني لليوم الذي تختاره.'
      },
      achievements: {
        title: 'رفّ الجوائز',
        caption: 'إنجازات تفتحها من تاريخك وعاداتك الحقيقية — لا من بيانات متجر.'
      },
      profile: {
        title: 'ملف اللاعب',
        caption: 'إجمالياتك وجوائزك وأكثر ألعابك لعبًا ومفضلاتك في صفحة واحدة.'
      },
      'music-home': {
        title: 'الرئيسية للموسيقى',
        caption: 'ألبوم مميّز ورفّ الأكثر استماعًا وألبومات مقترحة وشريط تشغيل يواصل العزف.'
      },
      'music-fullscreen': {
        title: 'المشغّل بملء الشاشة',
        caption: 'الألبوم والأغنية والوقت فقط — تختفي الأدوات حتى تحرّك المؤشر.'
      },
      'music-insights': {
        title: 'Aurora Rewind · الاستماع',
        caption: 'قصة استماعك: أفضل فنان وأغنية وألبوم، وتركيبة الأنواع، وسلسلة أيامك خلال الشهر.'
      },
      podcasts: {
        title: 'الرئيسية للبودكاست',
        caption: '«متابعة الاستماع» بتقدّم حقيقي، ورفّ برامجك، وأحدث الحلقات.'
      },
      books: {
        title: 'مكتبة الكتب',
        caption: 'خمسة عشر كتابًا فُحصت في مكانها من مجلد محلي — أغلفة وصيغ وعدد صفحات وبلا تكرارات.'
      },
      'book-reader': {
        title: 'قارئ PDF المدمج',
        caption: 'سمة ليلية وتكبير وأدوات صفحات وتحكّم في السطوع والتباين — مع حفظ التقدّم لكل كتاب.'
      },
      'settings-templates': {
        title: 'قوالب المظهر',
        caption: 'ثمانية قوالب من OLED إلى Cinematic، مع ألوان التمييز والكثافة وشكل البطاقات.'
      }
    },
    lightbox: {
      open: 'فتح اللقطة:',
      close: 'إغلاق',
      prev: 'اللقطة السابقة',
      next: 'اللقطة التالية',
      hint: '← → للتنقّل · Z للتكبير · Esc للإغلاق',
      zoomIn: 'تكبير',
      zoomOut: 'تصغير',
      thumbsAria: 'اللقطات في هذا العرض',
      goTo: 'عرض اللقطة'
    }
  },
  rewind: {
    eyebrow: '04 — ميزة معمّقة',
    title: 'Aurora Rewind: القصة التي ترويها مكتبتك.',
    lead: 'كل جلسة وكل تشغيل يُسجَّلان محليًا. يحوّل Aurora Rewind هذه السجلات الهادئة إلى شيء يستحق النظر — ملخّصات للشهر، وإحصاءات من اليوم إلى كل الأوقات، وقصة استماع، وتقويم لسنتك.',
    chip: 'يُحتسب على جهازك · بلا حساب سحابي',
    tabsAria: 'عروض Aurora Rewind',
    prev: 'العرض السابق',
    next: 'العرض التالي',
    captureNote: 'لقطة من التطبيق الحقيقي بمكتبة تجريبية.',
    steps: [
      {
        id: 'recap',
        icon: 'sparkles',
        short: 'الملخّص الشهري',
        title: 'شهرك، بأسلوب سينمائي.',
        body: 'تلخّص أورورا الشهر بلقطة رئيسية لـ«لعبة الشهر»، وإجمالي الساعات، والألعاب التي لمستها، والأيام النشطة، ومتوسط الجلسة — ثم تقارن ذلك بالشهر السابق.',
        bullets: ['لعبة الشهر مع وقت اللعب والجلسات والأيام', 'أفضل خمس ألعاب مرتّبة بالوقت', 'مقارنة مع الشهر الماضي'],
        alt: 'الملخّص الشهري في أورورا لشهر ديسمبر 2026 ويعرض 117 ساعة و32 دقيقة ولعبة الشهر Cyberpunk 2077 وأفضل الألعاب'
      },
      {
        id: 'stats',
        icon: 'chart',
        short: 'إحصاءات اللعب',
        title: 'من اليوم إلى كل الأوقات.',
        body: 'بدّل بين اليوم و7 أيام والأسبوع و30 يومًا والشهر والسنة وكل الأوقات. تتصدّر الأرقام الرئيسية المشهد فوق منحنى النشاط وعادات اللعب وتوزيع أوقات اليوم وأكثر الألعاب لعبًا وتقويم نشاط كامل.',
        bullets: ['وقت اللعب والألعاب والجلسات ومتوسط الجلسة', 'منحنى النشاط وعادات اللعب', 'ترتيب الأكثر لعبًا وتقويم النشاط'],
        alt: 'إحصاءات أورورا لكل الأوقات وتعرض 1182 ساعة و48 دقيقة و12 لعبة و336 جلسة'
      },
      {
        id: 'music',
        icon: 'headphones',
        short: 'Rewind للاستماع',
        title: 'الشهر الموسيقي الذي بقي معك.',
        body: 'تحظى الموسيقى بالمعاملة نفسها: إجمالي الاستماع، وفنانك الأول، وأغنيتك الأولى، وألبومك الأول، وتركيبة أنواعك، وأكثر الفنانين استماعًا، وسلسلة أيامك — مع عرضين إضافيين: Classic وStatistic.',
        bullets: ['أفضل فنان وأغنية وألبوم', 'تركيبة الأنواع وأكثر الفنانين استماعًا', 'سلسلة الأيام والاتجاه مقارنة بالشهر الماضي'],
        alt: 'قصة الاستماع في أورورا وتعرض 54 دقيقة من الموسيقى وأفضل فنان Amr Diab وأفضل أغنية Tamly Maak ونوع Jazz'
      },
      {
        id: 'calendar',
        icon: 'calendar',
        short: 'تقويم اللعب',
        title: 'كل جلسة، مرسومة على التقويم.',
        body: 'يُزيَّن كل يوم بعمل فني للعبة لعبته. اختر أي تاريخ لترى خطه الزمني — ماذا لعبت، ولكم من الوقت، ومتى. وبدّل إلى عرض السنة عندما تريد الصورة الأكبر.',
        bullets: ['عرضا الشهر والسنة', 'وقت اللعب وأعمال الألعاب لكل يوم', 'خط زمني لليوم المحدد'],
        alt: 'تقويم أورورا لشهر ديسمبر 2026 وتظهر عليه أعمال الألعاب لكل يوم ولوحة تفاصيل يوم 17 ديسمبر للعبة Cyberpunk 2077'
      },
      {
        id: 'trophies',
        icon: 'trophy',
        short: 'رفّ الجوائز',
        title: 'إنجازات تفتح نفسها بنفسها.',
        body: 'تُحتسب الإنجازات مباشرةً من وقت لعبك ومكتبتك وعاداتك وموسيقاك — جلسات فردية وسلاسل ومجموعات وسهرات ومحطات استماع. بلا واجهات متاجر وبلا نسخ، فقط قصتك أنت.',
        bullets: ['محطات وقت اللعب والجلسات والسلاسل', 'إنجازات المجموعات والعادات والموسيقى', 'أشرطة تقدّم لما هو قادم'],
        alt: 'صفحة الإنجازات في أورورا وتعرض 23 إنجازًا مفتوحًا من أصل 34 تشمل محطات وقت اللعب والجلسات'
      }
    ]
  },
  design: {
    eyebrow: '05 — فلسفة التصميم',
    title: 'هادئ في التصميم. نابض بالتفاصيل.',
    lead: 'تتبع أورورا قواعد قليلة في كل شاشة. هي السبب الذي يجعل أربع مساحات مختلفة تمامًا تبدو كمنتج واحد.',
    principles: [
      {
        title: 'OLED أولًا',
        body: 'لوحة سوداء حقيقية وحدود رفيعة وزجاج لا يظهر إلا حيث يستحق. يأتي اللون من لون تمييز واحد في كل مرة — الذهبي الدافئ (#e8b04b) افتراضيًا.'
      },
      {
        title: 'لون لكل عالم',
        body: 'تحمل كل مساحة لونها الخاص: الزمردي للألعاب، والبنفسجي للموسيقى، والعنبري للبودكاست، والمرجاني للكتب. تعرف دائمًا أين أنت.'
      },
      {
        title: 'خطوط بحضور',
        body: 'يمنح Space Grotesk العناوين شخصيتها، ويُبقي Inter الواجهة دقيقة، ويحمل IBM Plex Sans Arabic التجربة كاملة بالعربية — بترتيب معكوس من اليمين إلى اليسار كما ينبغي.'
      },
      {
        title: 'حركة بهدف',
        body: 'معظم الانتقالات تكتمل في 220 مللي ثانية بمنحنى واحد، ولا يتحرك سوى التحويل والشفافية. وعندما يطلب نظامك تقليل الحركة، تستمع أورورا.'
      },
      {
        title: 'مصمّمة لتُعاد ترتيبها',
        body: 'ثمانية قوالب، وتسعة ألوان تمييز مع لون مخصّص، وأربعة أحجام بطاقات، وكثافة واستدارة زوايا وتأثيرات خلفية وسرعة حركة — تُحفظ كقوالبك الخاصة.'
      }
    ],
    panelTitle: 'النظام عن قرب',
    typographyLabel: 'الخطوط',
    typeDisplayName: 'Space Grotesk',
    typeDisplayRole: 'العناوين',
    typeDisplaySample: 'Quiet by design.',
    typeBodyName: 'Inter',
    typeBodyRole: 'الواجهة',
    typeBodySample: 'Every label, list and line of copy stays exact and calm.',
    typeArabicName: 'IBM Plex Sans Arabic',
    typeArabicRole: 'العربية',
    typeArabicSample: 'هادئ في التصميم، نابض بالتفاصيل.',
    swatchesLabel: 'ألوان التمييز',
    swatches: [
      { name: 'ذهبي', hex: '#e8b04b' },
      { name: 'سماوي', hex: '#38bdf8' },
      { name: 'فيروزي', hex: '#2dd4bf' },
      { name: 'عنبري', hex: '#e28b56' },
      { name: 'بنفسجي', hex: '#c084fc' },
      { name: 'وردي', hex: '#f472b6' },
      { name: 'زمردي', hex: '#34d399' },
      { name: 'مرجاني', hex: '#f87171' },
      { name: 'لؤلؤي', hex: '#f5f2ea' }
    ],
    templatesLabel: 'القوالب',
    templates: ['Cinematic', 'Midnight', 'OLED', 'Glass', 'Compact', 'Showcase', 'Minimal', 'Classic'],
    motionLabel: 'الحركة الافتراضية',
    motionValue: '220 ms · cubic-bezier(0.22, 1, 0.36, 1)',
    motionCurveAria: 'منحنى تسارع يرتفع سريعًا في البداية ثم يستقر بلطف',
    captureNote: 'لقطة: الإعدادات ← القوالب، أثناء استخدام قالب OLED.'
  },
  roadmap: {
    eyebrow: '06 — خارطة الطريق',
    title: 'إلى أين تتجه أورورا.',
    lead: 'بلا عدّادات تنازلية وبلا مواعيد موعودة. هذه هي الحقيقة اليوم، وهذا ما يأتي بعدها.',
    items: [
      {
        state: 'الآن',
        tone: 'gold',
        title: 'نسخة خاصة تُصقل يوميًا',
        body: 'أورورا 1.9.x قيد الاستخدام اليومي والتطوير النشط.',
        bullets: ['مساحات الألعاب والموسيقى والبودكاست والكتب', 'Rewind والتقويم ورفّ الجوائز', 'ثمانية قوالب ودعم كامل للعربية']
      },
      {
        state: 'التالي',
        tone: 'games',
        title: 'أول إصدار عام',
        body: 'أورورا لويندوز، جاهزة لجهازك — بمثبّت نظيف ونسخة محمولة. سيظهر التنزيل على هذه الصفحة.',
        bullets: ['مثبّت ويندوز ونسخة محمولة', 'إطلاق قسم التنزيل على هذا الموقع', 'نشر ملاحظات الإصدار على GitHub']
      },
      {
        state: 'لاحقًا',
        tone: 'music',
        title: 'هاتفك، متصل بهدوء',
        body: 'تطبيق مرافق للهاتف يقترن بأورورا عبر شبكة منزلك — تتحكم بمكتبة الألعاب من الأريكة، وتبثّ موسيقاك وبودكاستاتك في أرجاء البيت.',
        bullets: ['اقتران عبر شبكة Wi-Fi المحلية', 'تحكّم عن بُعد بمكتبة الألعاب', 'بثّ الموسيقى والبودكاست إلى هاتفك']
      },
      {
        state: 'قيد الاستكشاف',
        tone: 'muted',
        title: 'ما بعد ويندوز',
        body: 'أورورا لويندوز أولًا، عن قصد. لم تُعلن منصات أخرى بعد — وإن تغيّر ذلك فستقرأه هنا أولًا.',
        bullets: ['لا وعود بمنصات لا نستطيع الوفاء بها', 'الجودة على ويندوز أولًا']
      }
    ],
    footnote: 'بنود خارطة الطريق نوايا لا تعهّدات. وعندما يصدُر شيء فسيُدرج في ملاحظات الإصدار.'
  },
  faq: {
    eyebrow: '07 — الأسئلة الشائعة',
    title: 'أسئلة وجيهة، وأجوبة مباشرة.',
    lead: 'إن لم تجد ما تبحث عنه هنا، فحساب GitHub هو أفضل مكان للسؤال.',
    githubCta: 'Mohasr على GitHub',
    items: [
      {
        q: 'متى أستطيع تنزيل أورورا؟',
        a: 'ليس بعد. تُنهي أورورا صقلها الأخير وأول إصدار عام لويندوز قادم قريبًا. لا توجد مثبّتات على هذا الموقع اليوم — وعندما تتوفر لن تخفى عليك.'
      },
      {
        q: 'على أي أجهزة ستعمل؟',
        a: 'تُحضَّر أورورا لويندوز 10 و11 (64 بت) أولًا، مع مثبّت ونسخة محمولة مخطط لهما عند الإطلاق.'
      },
      {
        q: 'هل ستكون أورورا مجانية؟ وكم ستكلّف؟',
        a: 'لم يُعلن السعر بعد. وأيًّا كان فسيُذكر بوضوح هنا قبل أن يصبح أي شيء متاحًا للتنزيل.'
      },
      {
        q: 'هل أحتاج إلى حساب أو اشتراك؟',
        a: 'لا حساب ولا تسجيل دخول ولا خوارزمية خلاصة. أورورا تطبيق مكتبي لمكتباتك التي تملكها بالفعل.'
      },
      {
        q: 'أين تُحفظ بياناتي؟',
        a: 'على جهازك. الألعاب وجلسات اللعب وقوائم التشغيل وسجل الاستماع وتقدّم البودكاست وتقدّم القراءة تُحفظ في ملفات محلية وقاعدة بيانات SQLite محلية. لا يُستخدم الإنترنت إلا عندما تحتاجه ميزة ما — كالأعمال الفنية والبيانات الوصفية والتغذيات أو المصادر الإلكترونية الاختيارية.'
      },
      {
        q: 'هل ستعمل موسيقاي وبودكاستاتي وكتبي؟',
        a: 'الموسيقى من المجلدات المحلية وJellyfin، والبودكاست عبر تغذيات RSS مع تنزيل دون اتصال، والكتب تُفحص من المجلدات بصيغ PDF وEPUB وMOBI وAZW3 وDJVU وCBZ وCBR وFB2 وTXT. تحصل ملفات PDF على القارئ المدمج، وتُفتح الصيغ الأخرى في التطبيق الافتراضي لنظامك.'
      },
      {
        q: 'هل تتحدث أورورا العربية؟',
        a: 'نعم — والواجهة كاملة متاحة بالعربية والإنجليزية، بتخطيط كامل من اليمين إلى اليسار، والتبديل بنقرة واحدة من الإعدادات.'
      },
      {
        q: 'هل أورورا مفتوحة المصدر؟',
        a: 'شيفرة أورورا خاصة حاليًا. تُنشر التحديثات وملاحظات الإصدارات والمشاريع الأخرى على GitHub في github.com/Mohasr.'
      },
      {
        q: 'هل اللقطات في هذا الموقع حقيقية؟',
        a: 'كلها كذلك. أُخذت من تطبيق أورورا المكتبي أثناء تشغيله بمكتبة تجريبية — شيفرة حقيقية وأعمال فنية حقيقية وتفاعلات حقيقية. أعمال الألعاب والأغلفة وصور البودكاست ملك لأصحابها.'
      }
    ]
  },
  download: {
    eyebrow: '08 — التنزيل',
    title: 'أورورا قادمة قريبًا.',
    body: 'لا يوجد مثبّت عام بعد — ونفضّل أن نقول لك ذلك على أن نقدّم لك زرًا وهميًا. أول إصدار لويندوز في مرحلة الصقل الأخيرة. عندما يجهز، سيظهر التنزيل وملاحظات الإصدار هنا تمامًا.',
    expectTitle: 'ماذا تتوقّع عند الإطلاق',
    bullets: ['ويندوز 10 و11 · 64 بت', 'مثبّت ونسخة محمولة (مخطط لهما)', 'ملاحظات الإصدار على GitHub أولًا'],
    cardTitle: 'أورورا لويندوز',
    cardSub: 'تطبيق مكتبي · ألعاب وموسيقى وبودكاست وكتب',
    status: 'قريبًا',
    rows: [
      { label: 'المثبّت', value: 'مخطط' },
      { label: 'النسخة المحمولة', value: 'مخطط' },
      { label: 'رابط التنزيل', value: 'غير متاح بعد' }
    ],
    cardNote: 'لا شيء للتنزيل اليوم — عُد قريبًا.',
    primary: 'تابع التحديثات على GitHub',
    secondary: 'العودة إلى الأعلى',
    fine: 'لا نشرة بريدية ولا عدّاد تنازلي وهمي. مجرد إصدار حقيقي حين تجهز أورورا.'
  },
  final: {
    title: 'بيتٌ هادئ، أوشك أن يفتح أبوابه.',
    body: 'ملاحظات الإصدار واللقطات الجديدة وإعلان الإطلاق ستظهر على GitHub أولًا. تعال وألقِ التحية.',
    cta: 'زُر github.com/Mohasr',
    secondary: 'العودة إلى الأعلى'
  },
  footer: {
    blurb: 'بيت مكتبي لألعابك وموسيقاك وبودكاستاتك وكتبك. صُنع بعناية على يد Mohasr.',
    exploreTitle: 'استكشف',
    explore: [
      { label: 'عن أورورا', href: '#about' },
      { label: 'المزايا', href: '#features' },
      { label: 'المعرض', href: '#gallery' },
      { label: 'Aurora Rewind', href: '#rewind' }
    ],
    moreTitle: 'المزيد',
    more: [
      { label: 'التصميم', href: '#design' },
      { label: 'خارطة الطريق', href: '#roadmap' },
      { label: 'الأسئلة الشائعة', href: '#faq' },
      { label: 'التنزيل', href: '#download' }
    ],
    githubLabel: 'Mohasr على GitHub',
    legal:
      'اللقطات مأخوذة من تطبيق أورورا المكتبي الحقيقي بمكتبة تجريبية. أسماء الألعاب وأعمالها الفنية وأغلفة الألبومات وصور البودكاست وأغلفة الكتب ملك لأصحابها، وتظهر هنا فقط ضمن تلك المكتبة التجريبية.',
    copyright: '© 2026 أورورا. صُنع بواسطة Mohasr.'
  }
}

export const COPY: Record<Lang, Copy> = { en, ar }
