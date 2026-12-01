/**
 * Static-host SPA fallback
 * ---------------------------------------------------------------
 * GitHub Pages has no rewrite rules: a direct visit to a deep link
 * such as /destinations/canada is served from disk, finds nothing and
 * returns the host's 404 page. Pages does, however, serve `404.html`
 * for any unmatched path, so a byte-for-byte copy of index.html put
 * there boots the app and the client router takes over on the URL the
 * visitor actually asked for.
 *
 * `.nojekyll` stops Pages running the output through Jekyll, which
 * would otherwise drop files and folders whose names start with `_`.
 *
 * Hosts with real rewrites (Netlify, Cloudflare, Vercel) use
 * public/_redirects and vercel.json instead and ignore both files.
 */

import { copyFileSync, writeFileSync, existsSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const dist = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'dist')
const index = resolve(dist, 'index.html')

if (!existsSync(index)) {
  console.error('spa-fallback: dist/index.html is missing — run the build first.')
  process.exit(1)
}

copyFileSync(index, resolve(dist, '404.html'))
writeFileSync(resolve(dist, '.nojekyll'), '')
console.log('spa-fallback: wrote dist/404.html and dist/.nojekyll')
