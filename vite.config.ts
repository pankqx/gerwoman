import { defineConfig } from 'vitest/config'
import type { Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

// One source of truth for the security headers (security/headers.json): `vite preview` serves them, so the
// browser test runs under the production CSP, and the GitHub Pages build carries the CSP in a <meta> tag.
const security = JSON.parse(readFileSync(new URL('./security/headers.json', import.meta.url), 'utf8')) as { headers: Record<string, string> }
const csp = security.headers['Content-Security-Policy']!

// GitHub Pages cannot send HTTP headers. frame-ancestors is dropped because browsers ignore it in <meta>.
const pagesCsp = (): Plugin => ({
  name: 'pages-csp',
  transformIndexHtml: (html) =>
    process.env.PAGES === '1'
      ? html.replace('<head>', `<head>\n    <meta http-equiv="Content-Security-Policy" content="${csp.replace(/;\s*frame-ancestors[^;]*/, '')}" />`)
      : html,
})

export default defineConfig({
  // Served from a sub-path on GitHub Pages (https://pankqx.github.io/gerwoman/); '/' everywhere else.
  base: process.env.BASE_PATH ?? '/',
  plugins: [react(), tailwindcss(), pagesCsp()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  preview: { headers: security.headers },
  build: { target: 'es2022', chunkSizeWarningLimit: 900 },
  test: { environment: 'node', include: ['tests/**/*.test.ts'] },
})
