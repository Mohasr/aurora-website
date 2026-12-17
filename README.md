# Aurora — Official Website

The official marketing site for **Aurora**, a quiet desktop home for your games, music, podcasts and books.

- **Live site:** https://mohasr.github.io/aurora-website/
- **Hosting:** GitHub Pages (public website-only repository `Mohasr/aurora-website`)
- **Stack:** Vite 8 · React 19 · TypeScript · hand-written CSS (no UI framework)
- **Languages:** English (default) and Arabic with full RTL layout — toggle in the header or open `?lang=ar`

> The site is the public face of Aurora. The desktop app's source lives in a separate **private**
> repository (`Mohasr/aurora-desktop`) and is never published here. Nothing in this repository
> requires or exposes that source.

---

## What is on the site

| Section | Anchor | What it covers |
| --- | --- | --- |
| Hero | `#top` | Compact headline + CTAs above a cinematic preview stage: real app screenshots inside a tinted, pointer-tilting frame whose ambient light is sampled from the active screenshot, an auto-rotating workspace switcher with a progress rail, and a caption for each world |
| About | `#about` | The central idea + gold-ruled lead, the four worlds strip (one tinted card per workspace), a local-first statement card with three promises, three design beliefs and the headline numbers |
| Features | `#features` | Four alternating workspace chapters (Games, Music, Podcasts, Book) — each with a large authentic screenshot, note, three capability bullets and its workspace tint — followed by three system cards (Aurora Rewind, Make it yours, Speaks both directions) and "Also inside" chips |
| Gallery | `#gallery` | A deliberate 15-frame mosaic (three wide frames fill six 3-column rows exactly), workspace-tinted filters, glass tags, and an accessible lightbox with thumbnail rail, ←/→/Esc/Z shortcuts and a zoom mode that lets visitors pan around the full-resolution UI on any screen |
| Aurora Rewind | `#rewind` | Deep feature staged as a product console: toolbar of five views with a step counter, large crossfading screenshot and a detail card with previous/next controls |
| Design philosophy | `#design` | Editorial design system: five rules, the Settings → Templates screenshot, and "The system, up close" — type specimens (Space Grotesk, Inter, IBM Plex Sans Arabic), nine accent swatches, eight miniature template previews, motion curve + token |
| Roadmap | `#roadmap` | Honest Now / Next / Later / Exploring columns — no dates, no promises |
| FAQ | `#faq` | Nine straight answers (download status, platforms, pricing, privacy, languages, open source, screenshots) |
| Download | `#download` | **Coming Soon** panel — no installers, no fake buttons, a real GitHub link |
| Final CTA + Footer | — | GitHub follow CTA with the app mark, legal note about artwork ownership, cropped outline wordmark |

Everything is a single page with anchor navigation. The header is sticky and carries an active-section
pill plus a hairline reading-progress rail; it collapses into a full-height mobile sheet below 1100px.

### Honesty rules baked into the site

- **Download is Coming Soon.** There are no installers, no `.exe` links and no fake controls. The
  availability card is intentionally static (`span`/`div`), not a button.
- **GitHub links only point to `https://github.com/Mohasr`.** The app repository is private, so the
  site never links to it and never claims Aurora is open source (the FAQ says the opposite).
- **Every screenshot is real.** All 15 frames come from the running Electron app (see below). The
  captions say they were captured with a demo library, and the footer notes that game titles,
  artwork, album covers, podcast art and book covers belong to their respective owners.
- **Every feature claim maps to something in the app** — workspaces, shelves, Rewind, calendar,
  achievements, PDF reader, themes, languages, settings sections, importers, tray playtime
  tracking, etc.

---

## Project structure

```text
website/
├─ index.html                  HTML shell: SEO/OG/Twitter meta, JSON-LD, favicons, early RTL restore
├─ public/                     favicon-32.png, icon-192/512.png, apple-touch-icon.png, og.png,
│                              site.webmanifest, robots.txt, sitemap.xml, .nojekyll
├─ src/
│  ├─ main.tsx / App.tsx       Entry + section composition
│  ├─ styles/global.css        Design tokens, layout, every component style, RTL + responsive + motion rules
│  ├─ i18n/
│  │  ├─ copy.ts               All site copy, typed `Copy` interface + `en` and `ar` dictionaries, GITHUB_URL
│  │  └─ LanguageContext.tsx   `useLang()` — language state, localStorage, <html lang/dir>, title/description
│  ├─ data/
│  │  ├─ screenshots.ts        Imports the 15 WebP screenshots, ids, categories, dimensions
│  │  └─ tones.ts              Category → workspace tint map
│  ├─ components/              Header, Hero, HeroStage, Ticker, About, Features, Gallery, Lightbox,
│  │                           DeepFeature, DesignPhilosophy, Roadmap, Faq, Download, FinalCta, Footer,
│  │                           Reveal, Icon, ui.tsx (BrandMark, SectionHead, LensRings)
│  └─ assets/
│     ├─ fonts/                Space Grotesk, Inter, IBM Plex Sans Arabic (the app's families)
│     └─ screenshots/          Optimised 1600×1000 WebP files used by the site
├─ screenshots/originals/      The 2400×1500 PNG captures (kept as the source of truth)
├─ scripts/                    Demo environment, screenshot capture, OG renderer, verification
├─ .github/workflows/deploy.yml  Build + deploy to GitHub Pages on push to main
├─ DEPLOYMENT.md               Hosting record, update and rollback instructions
└─ .demo/                      Gitignored: isolated demo profile, asset cache, verification screenshots
```

### Design tokens

Defined once in `src/styles/global.css`:

| Token | Value | Meaning |
| --- | --- | --- |
| `--bg` | `#050507` | OLED-style page background |
| `--gold` | `#e8b04b` | Aurora brand accent (same default accent as the app) |
| `--games` / `--music` / `--podcasts` / `--books` | `#34d399` / `#c084fc` / `#fbbf24` / `#f87171` | One tint per workspace, matching the app's workspace switcher |
| `--text` / `--text-2` / `--text-3` | `#f5f2ea` / `#b7b2a6` / `#8b877d` | Three text tiers |
| `--font-display` / `--font-body` | Space Grotesk / Inter | Switched to `IBM Plex Sans Arabic` under `[data-lang="ar"]` |
| `--ease` | `cubic-bezier(0.22, 1, 0.36, 1)` | The app's default motion curve |

Tone helper classes (`.tone-gold`, `.tone-games`, `.tone-music`, `.tone-podcasts`, `.tone-books`,
`.tone-muted`) set `--tone` and `--tone-rgb`; components consume those variables so every tint
changes in one place.

---

## Local development

Requirements: Node 20.19+ or 22.12+ (Node 24 is what was used), npm, and Chrome or Edge for the
verification script.

```bash
npm install
npm run dev        # Vite dev server at http://localhost:5173/aurora-website/
npm run build      # tsc --noEmit + production build into dist/
npm run preview    # serve dist/ at http://localhost:4173/aurora-website/
npm run check      # TypeScript only
npm run verify     # full browser audit of the production build (see below)
npm run demo:og    # re-render public/og.png (needs Chrome or Edge)
```

`vite.config.ts` sets `base: '/aurora-website/'` for GitHub Pages project hosting. Override it with
`SITE_BASE` for a custom domain or root hosting:

```bash
SITE_BASE=/ npm run build
```

### Verification (`npm run verify`)

`scripts/verify-site.mjs` boots a real `vite preview` of `dist/` and drives it in Chrome/Edge with
`playwright-core`. It currently performs **99 checks**, including:

- HTTP 200, title, single `<h1>`, default `en/ltr`
- SEO/OG/Twitter/JSON-LD/canonical/favicon/OG image resolution
- Every section anchor exists; every in-page anchor resolves; external links are only
  `https://github.com/Mohasr`; no installer/archive links or fake `.exe` text
- Every button has an accessible name; every image loads and has `alt`
- Scroll reveals become visible; no horizontal overflow at 1440 px, 834 px, 390 px, or in Arabic
- Storytelling structure: four About worlds, three local-first chips, three belief rows, four
  feature chapters with loaded screenshots + 3 bullets each + the four workspace tints, two
  flipped chapters, three system cards, three type specimens, nine swatches, eight template
  previews and the motion curve/token
- Hero stage: 4 tabs, ambient backdrop + progress rail, auto-rotation at load, click + arrow-key
  switching, active image alt, and auto-rotation stopping after manual selection
- Gallery: 15 cards, three wide mosaic frames, counts per filter, lightbox dialog semantics, scroll
  lock, thumbnail count, zoom in via button and out via `Z`, zoom reset on navigation, thumbnail
  jump, ←/→ navigation + wrap, Esc close, focus restore
- Rewind: 5 tabs update the detail panel and swap to a visible screenshot; previous/next arrows and
  the step counter stay in sync
- FAQ: accordion expands/collapses with `aria-expanded`
- Nav link scrolling, scroll-spy active state, header scrolled state + reading-progress transform
- Language toggle → Arabic/RTL (title, nav, localStorage, all reveals, no overflow) and back;
  `?lang=ar` direct
- Mobile 390×844: hamburger sheet opens full height, navigation closes it and unlocks scroll, stage
  tabs fit, mosaic collapses to one column, filters scroll as one row, lightbox fits the viewport,
  zoom stays inside the viewport and becomes pannable, Arabic mobile fits
- Tablet 834×1112: no overflow, stacked chapters, full-width chapter screenshots, 2-column gallery,
  single-column extras, compact nav
- Reduced motion: content visible without animation, ticker/ring animations off, hero stage not
  auto-rotating, progress rail hidden
- Zero console errors, page errors, failed requests or 4xx/5xx responses

Run the same audit against the live deployment:

```bash
VERIFY_URL=https://mohasr.github.io/aurora-website/ npm run verify
```

Verification screenshots are written to `.demo/verify/` (gitignored).

---

## Screenshots & the isolated demo library

All 15 screenshots were captured from the **real Aurora desktop app** running against a disposable
profile. No mockups, no HTML recreations, no image generation.

| Name | Screen | Category |
| --- | --- | --- |
| `home` | Games · Home (Cyberpunk 2077 hero, Continue Playing, Recently Played) | Games |
| `library` | Games · Library grid (12 games) | Games |
| `game-detail` | Games · Elden Ring detail page with real description | Games |
| `statistics` | Games · Statistics, All-time filter (1182h 48m, 12 games, 336 sessions) | Games |
| `monthly-recap` | Games · Monthly Recap for December 2026 (117h 32m, Game of the Month) | Games |
| `calendar` | Games · Calendar (December 2026, day timeline) | Games |
| `achievements` | Games · Trophy shelf (23 / 34 unlocked) | Games |
| `profile` | Games · Player profile | Games |
| `music-home` | Music · Home with a featured album playing in the player bar | Music |
| `music-fullscreen` | Music · Full-screen now playing | Music |
| `music-insights` | Music · Aurora Rewind listening story | Music |
| `podcasts` | Podcasts · Continue Listening, shows shelf, latest episodes | Podcasts |
| `books` | Book · Library (15 books, 0 duplicates) | Book |
| `book-reader` | Book · Built-in PDF reader (Frankenstein, page 1) | Book |
| `settings-templates` | Settings · Templates (8 appearance presets) | Personalization |

- PNG originals (2400×1500): `screenshots/originals/<name>.png`
- WebP used by the site (1600×1000, libwebp quality 84): `src/assets/screenshots/<name>.webp`

### Demo data (what is inside the disposable profile)

- **Games (12):** Cyberpunk 2077, God of War, God of War Ragnarök, The Witcher 3, Bloodborne, Dark
  Souls III, Elden Ring, Sekiro, Red Dead Redemption 2, Ghost of Tsushima, Resident Evil 4, Black
  Myth: Wukong — with real Steam CDN covers/hero art (Bloodborne from its Wikipedia cover), real
  descriptions, genres, developers, publishers, ratings, installed/completed/favorite flags, and
  336 seeded sessions whose durations add up to the library playtime (1182h 48m).
- **Collections:** Open Worlds, FromSoftware, Story Rich (manual) plus the app's smart collections.
- **Music:** 11 real albums / 43 real tracks across Lo-Fi Jazz, Dark Jazz, Ambient Jazz, Jazz,
  Arabic Pop, Ambient, Electronic and Classical (Laufey, Amr Diab, Norah Jones, Miles Davis,
  Bohren & der Club of Gore, Hania Rani, Nils Frahm, Tycho, Ludovico Einaudi, Jinsang, Brian Eno).
  Covers and 30-second previews come from the public iTunes Search API; ffmpeg packs each preview
  into MP3 with ID3 tags and embedded cover art, and the app's own local scanner imports them.
  Six manual playlists (curated with real covers), 15 favourites and 60 days of listening history
  are seeded so Rewind, most-played shelves and favourites have something believable to show.
- **Podcasts (6):** The Daily, Huberman Lab, Lex Fridman Podcast, Planet Money, Hidden Brain,
  99% Invisible — real artwork resolved via the iTunes podcast directory and real feed URLs, with
  21 hand-written episodes, durations, played/finished flags and resume positions (The Daily's
  latest episode is the Continue Listening hero).
- **Books (15):** 13 EPUBs (The Great Gatsby, 1984, Dune, Foundation, Thinking Fast and Slow, The
  Pragmatic Programmer, Clean Architecture, Meditations, The Prophet, Sapiens, The Silk Roads,
  Atomic Habits, Deep Work) plus 2 PDFs (The Art of War, Frankenstein) so the built-in PDF reader
  has distinct books to open. Covers come from Open Library; the app scans the folder, extracts
  EPUB metadata and covers, and the seed then fills missing details from the same catalogue.
- **Settings:** English UI, onboarding complete, tray close behaviour, Discord disabled.

### Reproducing or resetting the demo (inside the private Aurora workspace)

The scripts in `scripts/` expect to live at `<Aurora workspace>/website/scripts` because they reuse
Electron, `ffmpeg-static`, `adm-zip` and `pdf-lib` from `apps/desktop`. They are published here for
transparency; in the standalone public repository only `verify-site.mjs` and `make-og.mjs` run
without the desktop workspace.

```powershell
# from the Aurora workspace root, Node 24 on PATH
node website/scripts/prepare-assets.mjs     # download/cache art, build tagged MP3s, EPUBs, PDFs
node website/scripts/seed-demo.mjs          # launch the real app once (scan), then seed profile
node website/scripts/capture-screenshots.mjs  # drive the app via CDP, save PNG + WebP
node website/scripts/make-og.mjs            # render public/og.png

node website/scripts/reset-demo.mjs         # rebuild only the profile (fast)
node website/scripts/reset-demo.mjs --all   # wipe website/.demo and refetch everything
node website/scripts/demo-app.mjs start     # start the demo app for manual previews (CDP :9231)
node website/scripts/demo-app.mjs stop
```

How the isolation works:

- All generated data lives under `website/.demo/` (`cache/`, `media/`, `profile/`), which is
  gitignored.
- `seed-demo.mjs` launches Electron with `AURORA_USER_DATA` and `LAUNCHER_USER_DATA` pointed at
  `website/.demo/profile`; it never reads or writes `%APPDATA%/aurora-launcher`.
- Re-running `seed-demo.mjs` deletes and recreates only `.demo/profile`.
- `capture-screenshots.mjs` kills any previous demo instance, launches the app on the isolated
  profile, sets the page viewport to 1600×1000 at 1.5× device scale (2400×1500 PNG), navigates by
  clicking the real UI, and converts each PNG to WebP with ffmpeg (`scale=1600:-2`, quality 84).

The capture uses demo audio previews (30 seconds each) so that playback, progress and the "now
playing" state in the screenshots are genuine.

---

## Updating the site

### Copy

All strings live in `src/i18n/copy.ts`. The `Copy` interface guarantees the Arabic dictionary has
every key the English one has. Edit both languages, then run `npm run build` and `npm run verify`.

### Adding or replacing a screenshot

1. Add/replace `screenshots/originals/<name>.png` and `src/assets/screenshots/<name>.webp` (or
   re-run the demo + capture scripts).
2. Register the id, import and category in `src/data/screenshots.ts`.
3. Add its `title`, `caption` and `alt` text to `gallery.shots` in **both** dictionaries in
   `copy.ts` (TypeScript will point at anything missing).
4. If it should appear in the hero stage, the feature chapters, the Rewind tabs or the wide mosaic
   frames, update `STAGES` in `components/HeroStage.tsx`, `CHAPTER_SHOT` in
   `components/Features.tsx`, `STEP_SHOT` in `components/DeepFeature.tsx` or `WIDE_IDS` in
   `components/Gallery.tsx`. (The mosaic's three wide frames — `home`, `music-home`, `podcasts` —
   are chosen so 15 cards fill six 3-column rows with no orphan; adjust if the set size changes.)

### When Aurora's public release is ready

1. `components/Download.tsx` — replace the static "Coming soon" status card with real download
   actions (installer + portable), and update the note.
2. `copy.ts` → `download`, the download-related FAQ entries, and the “Coming soon” labels in
   `header`, `hero` and `roadmap` (both languages).
3. `index.html` — meta description / OG copy if the positioning changes, and `public/og.png`
   (re-run `npm run demo:og` after editing `scripts/make-og.mjs`).
4. Keep `verify-site.mjs` updated: the "no installer links" check is specific to the pre-release
   state and should be swapped for a "download links resolve" check at that point.
5. Run `npm run build && npm run verify`, then push to `main` — GitHub Actions redeploys Pages.

### Language

The toggle stores `aurora-site-lang` in `localStorage`; `?lang=ar` or `?lang=en` forces a language
for a visit without writing storage until the visitor toggles. On change the site updates
`<html lang>`, `<html dir>`, the document title and the meta description. `index.html` contains a
tiny inline script so returning Arabic readers never see an LTR flash.

### Accessibility & motion notes

- Skip link, one `<h1>`, landmark elements (`header`, `nav`, `main`, `footer`), labelled sections.
- Tabs (hero stage, Rewind) implement `role="tablist"/"tab"/"tabpanel"`, `aria-selected`, roving
  `tabindex` and arrow/Home/End keys; the Rewind panel has labelled previous/next controls and a
  visible step counter, and the hero stage caption announces the active workspace.
- Gallery cards are real buttons with descriptive `aria-label`; the lightbox is an `aria-modal`
  dialog with focus trap, Esc/←/→ support, `Z`/button zoom with `aria-pressed`, a thumbnail rail
  (roving `tabindex`, `aria-current`), scroll lock and focus restoration.
- Decorative layers — hero ambient lights, screenshot glows, template miniatures, the footer
  wordmark, the film grain and the ticker — are `aria-hidden`; the ticker and lens rings pause
  under reduced motion.
- FAQ uses `aria-expanded` + `aria-controls` and collapses with CSS grid rows (no height hacks).
- `prefers-reduced-motion` disables reveals, ticker, ring rotation, pointer tilt, auto-rotation of
  the hero stage, the stage progress rail, smooth scrolling and all transitions; hero-stage
  auto-rotation also stops permanently after any manual selection and pauses on hover.
- Motion stays on one curve (`cubic-bezier(0.22, 1, 0.36, 1)`) with 160/240/420 ms steps; only
  transform, opacity, background and box-shadow animate.
- Focus-visible rings are gold with 3px offset on every interactive element.

### SEO & social

- Title, description, canonical, Open Graph (title, description, image 1200×630, alt), Twitter
  summary_large_image card, `SoftwareApplication` JSON-LD, `robots.txt`, `sitemap.xml`,
  `site.webmanifest`, 32/180/192/512 px PNG icons taken from the real app icon.

---

## Deployment

See [`DEPLOYMENT.md`](./DEPLOYMENT.md) for the hosting record and operational runbook. In short:
push to `main` of `Mohasr/aurora-website`; the `Deploy website to GitHub Pages` workflow builds
`dist/` and publishes it to https://mohasr.github.io/aurora-website/.

---

## Credits & ownership

- Design, code and copy: built for Aurora by Mohasr.
- Fonts: Space Grotesk (Florian Karsten), Inter (Rasmus Andersson), IBM Plex Sans Arabic (IBM) —
  the same families the desktop app bundles.
- Screenshots contain third-party game artwork, album covers, podcast artwork and book covers used
  only to depict the app's demo library; all rights remain with their respective owners.
