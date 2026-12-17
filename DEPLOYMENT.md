# Deployment record — Aurora Website

## Live site

| Item | Value |
| --- | --- |
| **Public URL** | https://mohasr.github.io/aurora-website/ |
| **Hosting** | GitHub Pages (project site, HTTPS enforced) |
| **Public repository** | https://github.com/Mohasr/aurora-website (public, website-only) |
| **Pages build type** | GitHub Actions workflow (`build_type: workflow`) |
| **Deploy workflow** | `.github/workflows/deploy.yml` — *Deploy website to GitHub Pages* |
| **Successful deployments** | Run [50078755973](https://github.com/Mohasr/aurora-website/actions/runs/50078755973) — initial site, commit `3596d08` · Run [50079239396](https://github.com/Mohasr/aurora-website/actions/runs/50079239396) — deployment record, commit `6a605a8` · Run [50079771518](https://github.com/Mohasr/aurora-website/actions/runs/50079771518) — record update, commit `3f76768` · Run [50087526020](https://github.com/Mohasr/aurora-website/actions/runs/50087526020) — **premium refinement release**, commit `b9f4c23` (40s) |
| **Refinement checkpoint** | Git tag `checkpoint-pre-refinement` → `3f76768` (the pre-refinement site, kept as a recoverable rollback point) |
| **Deployed** | 2026-12-17 |
| **Production build** | Vite 8.4.4 → `dist/` (2.2 MB total: 99 KB gzip JS, 14 KB gzip CSS, 15 WebP screenshots, 3 font subsets, icons + `og.png`) |
| **Live audit** | `VERIFY_URL=https://mohasr.github.io/aurora-website/ npm run verify` → **99/99 checks passed** on the refined deployment (commit `b9f4c23`; live `index.html`, JS and CSS SHA-256 verified identical to the local `dist/`) |
| **Rollback target (pre-refinement)** | `git revert b9f4c23` or `git push --force origin 3f76768:main`, or re-run run `50079771518` |

### Refinement release — what changed (commit `b9f4c23`)

- **Hero**: a true centerpiece — the stage is now wider than the content column, framed with a
  workspace-tinted glass rig over ambient light sampled from the active screenshot (the site echo
  of the app's ADUI), pointer-driven tilt on fine pointers only, crossfading screenshots, a live
  rotation progress rail, refined workspace switcher and caption, while the copy block was tightened
  so the real app is visible in the first viewport on laptop, desktop and phone. The iris ornament
  became a thin, masked lens with a slow rotation.
- **About**: restructured around the product story — gold-ruled lead, four tinted "worlds" cards
  (Games, Music, Podcasts, Book), a local-first statement card with `No account · No cloud · Plain
  files`, three belief rows, and the stats band.
- **Features**: replaced the uniform text bento with four alternating workspace chapters, each with
  a large authentic screenshot (Library, full-screen player, Podcasts, built-in PDF reader), a note,
  a kicker with workspace tint + step number, and three capability bullets; followed by three
  system-level cards (Aurora Rewind, Make it yours, Speaks both directions) and the "Also inside"
  chips.
- **Gallery**: a deliberate 15-frame mosaic where the opening frame of Games, Music and Podcasts
  spans two columns so six 3-column rows fill exactly (no orphan card, no stretched cards); filters
  gained workspace dots; cards moved their tag onto the screenshot and clamp captions; mobile uses
  a one-row snap-scrolling filter strip and a compact single-column card.
- **Lightbox**: new top toolbar (tag, zero-padded counter, Zoom in/out, close), thumbnail rail with
  roving focus, `Z` shortcut, double-click zoom, a pannable zoomed stage (1560 px wide on desktop,
  1400 px on mobile, centred on open, reset on navigation) that stays inside the viewport on phones.
- **Aurora Rewind**: staged as a product console with a view toolbar, tinted glow that follows the
  active view, step counter, large crossfading screenshot and a detail card with previous/next
  controls.
- **Design philosophy**: "The system, up close" — typography specimens for Space Grotesk, Inter and
  IBM Plex Sans Arabic, nine accent tiles, eight miniature template previews (OLED active) and an
  SVG easing-curve graph next to the 220 ms token.
- **Navigation & flow**: hairline section dividers, a reading-progress rail in the header, an
  active-section pill, compact header, refined mobile sheet, brand mark in the final CTA and a
  cropped outline wordmark closing the footer.
- **Verification**: `scripts/verify-site.mjs` grew from 71 to **99 checks** — stage ambient/progress
  /auto-rotation stop, chapter screenshots + bullets + tints, design system counts, Rewind arrows +
  counter, lightbox thumbnails + zoom in/out + reset, mobile zoom containment, tablet 834 px layout,
  header progress, reduced-motion stage behaviour.
- **Docs**: `README.md` updated to describe the refined sections, check list and accessibility notes.

The desktop app repository (`Mohasr/aurora-desktop`) remains **private** and untouched by this
deployment. The public repository contains only the website source, the 15 PNG screenshot originals
and the same helper scripts found in this folder — no desktop app code and no demo profile.

## Why GitHub Pages?

The build environment had an authenticated GitHub CLI (`Mohasr`) with `repo` + `workflow` scopes and
no other hosting credentials (Vercel, Netlify, Cloudflare, Firebase). GitHub Pages on a new
**website-only public repository** publishes the site without changing the visibility of the private
Aurora app repository, and GitHub Actions is free for public repositories.

## How deployment works

1. Push (or merge) to `main` of `Mohasr/aurora-website`.
2. GitHub Actions runs `.github/workflows/deploy.yml`:
   - `npm ci` → `npm run build` (`tsc --noEmit && vite build`, base `/aurora-website/`)
   - `actions/configure-pages` → `actions/upload-pages-artifact` (uploads `dist/`)
   - `actions/deploy-pages` publishes the artifact to the `github-pages` environment.
3. The live URL updates in roughly 30–60 seconds. The workflow can also be triggered manually from
   the Actions tab (`workflow_dispatch`).

Workflow permissions are least-privilege: `contents: read`, `pages: write`, `id-token: write`. No
repository secrets are configured or required.

### Verify a deployment

```powershell
# quick status
gh run list -R Mohasr/aurora-website --limit 3
gh run watch <run-id> -R Mohasr/aurora-website

# full browser audit against the live URL (Chrome or Edge required)
$env:VERIFY_URL = 'https://mohasr.github.io/aurora-website/'
npm run verify
```

The live audit checks status codes, every link and asset, the lightbox/accordion/tabs interactions,
the Arabic RTL toggle, mobile layout and console/network cleanliness — the same 71 checks used for
the local production build.

## Update runbook

```powershell
# 1. Edit the site folder (C:\Users\Moha\Desktop\Aurora\Aurora\website) and rebuild / verify locally
cd website
npm run build
npm run verify

# 2. Mirror the changed files into the public repository clone
#    (a working clone lives at ..\_work\publish\aurora-website; never copy .demo, node_modules or dist)
robocopy . ..\_work\publish\aurora-website /MIR /XD .demo node_modules dist .git

# 3. Commit and push — this triggers the Pages workflow
cd ..\_work\publish\aurora-website
git add -A
git commit -m "Update website: <summary>"
git push origin main
```

> The public repository's `screenshots/originals/` is intentionally tracked (15 PNGs, ~14 MB) so the
> WebP assets can always be regenerated. `.demo/`, `node_modules/` and `dist/` are gitignored.

### Rollback

- **Fast:** re-run the *Deploy website to GitHub Pages* workflow from the last known-good commit
  (`gh run rerun <run-id>`), or revert the offending commit (`git revert <sha>` + push).
- **Nuclear:** `git push --force origin <good-sha>:main` (previous successful deploy run IDs are
  listed under the repository's Actions tab).

## Changing the base path or adding a custom domain

The site is built for `https://mohasr.github.io/aurora-website/` (`base: '/aurora-website/'` in
`vite.config.ts`). To move to a custom domain or root hosting:

1. Build with `SITE_BASE=/` (or the new sub-path): `SITE_BASE=/ npm run build`.
2. Update the canonical, Open Graph `og:url` / `og:image`, Twitter image, JSON-LD `url`/`image`
   in `index.html` (currently `https://mohasr.github.io/aurora-website/...`), plus `public/robots.txt`
   and `public/sitemap.xml`.
3. Add `public/CNAME` containing the domain and configure the custom domain in
   **Repository → Settings → Pages** (GitHub provisions the TLS certificate).
4. Re-run the workflow and the live audit.

## Hosting facts

- **Region / CDN:** GitHub Pages global CDN (Fastly), HTTPS enforced by GitHub.
- **Caching:** hashed filenames under `/assets/*` (immutable); `index.html` and `og.png` revalidate.
- **404 handling:** single-page site with in-page anchors only — no client-side routes, so no SPA
  fallback is needed.
- **Analytics / trackers:** none.
- **Cookies:** none. `localStorage` stores only the language preference (`aurora-site-lang`).

## Deployment checklist (completed 2026-12-17)

- [x] Isolated demo profile seeded at `website/.demo/profile` (production userData untouched)
- [x] 15 screenshots captured from the real Electron app → PNG originals + WebP
- [x] `public/og.png` rendered (1200×630) with the real app icon and a real screenshot
- [x] Favicons / web manifest generated from the real app icon
- [x] `npm run build` clean (`tsc --noEmit` + Vite production build)
- [x] `npm run verify` → 71/71 on the local production build
- [x] Public repository created: `Mohasr/aurora-website`
- [x] Secret/leak audit on the staged tree (no `.demo`, no `node_modules`, no tokens or local paths in text)
- [x] Pages enabled with `build_type=workflow`; workflow run 50078755973 succeeded
- [x] Live URL returns 200 with all assets + `og.png`
- [x] Live audit (`VERIFY_URL=… npm run verify`) → 71/71
- [x] `Mohasr/aurora-desktop` still private

### Refinement pass checklist (2026-12-17, later the same day)

- [x] Full audit of the live site and source at desktop 1440, laptop 1280, tablet 834 and mobile 390 in English and Arabic
- [x] Checkpoint tag `checkpoint-pre-refinement` pushed (`3f76768`) before changes
- [x] Copy and interfaces extended in both languages (`worlds`, feature `chapters`, `extras`, lightbox zoom/thumb labels, Rewind prev/next, design specimens)
- [x] Hero, About, Features, Gallery, Lightbox, Rewind, Design, Header, Final CTA and Footer refined; FAQ/Download/Roadmap kept with the shared style refresh
- [x] Overflow sweep at 320–1920 px in English and Arabic — zero horizontal overflow
- [x] `npm run build` clean; local `npm run verify` → **99/99**
- [x] Public repository synced (`b9f4c23`, 16 files changed) with no `.demo`, `node_modules` or `dist` committed
- [x] Pages workflow run `50087526020` succeeded; live `index.html`, JS and CSS hashes match local `dist/`
- [x] Live audit on the public URL → **99/99** (desktop, tablet, mobile, Arabic, reduced motion, lightbox zoom, thumbnails)
- [x] Live URL visually inspected from the deployed site (desktop + Arabic captures in `.demo/audit/live/`)
- [x] `Mohasr/aurora-desktop` still private; desktop app `1.9.51` code untouched
