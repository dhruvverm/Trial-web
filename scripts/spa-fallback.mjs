/**
 * Static-host SPA fallback
 * ---------------------------------------------------------------
 * GitHub Pages has no rewrite rules. A direct visit to a deep link
 * such as /destinations/canada is looked up on disk, finds nothing
 * and is answered with 404.html — which renders fine once the app
 * boots, but is still sent with a 404 status, so crawlers drop the
 * page and link unfurlers give up on it.
 *
 * So every route the sitemap advertises gets a real file: a copy of
 * index.html at <route>/index.html, served with a 200 like any other
 * static page. The client router then takes over on the URL that was
 * asked for. 404.html stays as the catch-all for everything else —
 * a mistyped URL should still land on the app's own 404 page.
 *
 * `.nojekyll` stops Pages running the output through Jekyll, which
 * would otherwise drop files and folders whose names start with `_`.
 *
 * Hosts with real rewrites (Netlify, Cloudflare, Vercel) use
 * public/_redirects and vercel.json instead and ignore all of this.
 */

import { copyFileSync, mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const dist = resolve(root, 'dist')
const index = resolve(dist, 'index.html')
const sitemap = resolve(dist, 'sitemap.xml')

if (!existsSync(index)) {
  console.error('spa-fallback: dist/index.html is missing — run the build first.')
  process.exit(1)
}

copyFileSync(index, resolve(dist, '404.html'))
writeFileSync(resolve(dist, '.nojekyll'), '')

if (!existsSync(sitemap)) {
  console.log('spa-fallback: wrote dist/404.html and dist/.nojekyll (no sitemap, no route copies)')
  process.exit(0)
}

/* The sitemap already lists every indexable route, built from the same
   data the router reads, so it cannot drift from the app. */
const locs = [...readFileSync(sitemap, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])

/* Sitemap URLs carry whatever sub-path the site is published under
   (none at a domain root, /<repo> on a github.io URL). dist is the root
   of whatever that sub-path is, so
   the prefix comes back off before anything is written. */
const { brand } = await import(pathToFileURL(resolve(root, 'src/config/brand.js')).href)
const prefix = new URL(brand.siteUrl).pathname.replace(/^\/+|\/+$/g, '')

let written = 0
for (const loc of locs) {
  const route = new URL(loc).pathname.replace(/^\/+|\/+$/g, '')
  const relative = prefix && route === prefix ? '' : prefix ? route.slice(prefix.length + 1) : route
  if (!relative) continue // the home page is already dist/index.html
  const dir = resolve(dist, relative)
  if (!dir.startsWith(dist + '/')) continue
  mkdirSync(dir, { recursive: true })
  copyFileSync(index, resolve(dir, 'index.html'))
  written += 1
}

console.log(`spa-fallback: wrote dist/404.html, dist/.nojekyll and ${written} route page(s)`)
