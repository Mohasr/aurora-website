import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The site is published as a GitHub Pages project site:
//   https://mohasr.github.io/aurora-website/
// Override the base with SITE_BASE (e.g. "/" for a custom domain) at build time.
export default defineConfig({
  base: process.env.SITE_BASE || '/aurora-website/',
  plugins: [react()],
  build: {
    target: 'es2022',
    assetsInlineLimit: 2048
  }
})
