# Deployment record — Aurora Website

## Live site

| Item | Value |
| --- | --- |
| **Public URL** | https://mohasr.github.io/aurora-website/ |
| **Hosting** | GitHub Pages (project site, HTTPS enforced) |
| **Public repository** | https://github.com/Mohasr/aurora-website (public, website-only) |
| **Pages build type** | GitHub Actions workflow (`build_type: workflow`) |
| **Deploy workflow** | `.github/workflows/deploy.yml` — *Deploy website to GitHub Pages* |
| **Successful deployments** | Run [50078755973](https://github.com/Mohasr/aurora-website/actions/runs/50078755973) — initial site, commit `3596d08` (build 19s, deploy 14s) · Run [50079239396](https://github.com/Mohasr/aurora-website/actions/runs/50079239396) — deployment record, commit `6a605a8` |
| **Deployed** | 2026-12-17 |
| **Production build** | Vite 8.4.4 → `dist/` (2.1 MB total: 94 KB gzip JS, 10 KB gzip CSS, 15 WebP screenshots, 3 font subsets, icons + `og.png`) |
| **Live audit** | `VERIFY_URL=https://mohasr.github.io/aurora-website/ npm run verify` → **71/71 checks passed** (run 2026-12-17 after the first deployment) |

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
