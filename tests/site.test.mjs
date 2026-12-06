import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const read = (p) => readFileSync(join(root, p), 'utf8')

/** Every file under a directory, as forward-slash paths relative to it. */
function files(dir, top = dir, out = []) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name)
    if (e.isDirectory()) files(p, top, out)
    else out.push(relative(top, p).split('\\').join('/'))
  }
  return out
}

test('robots.txt lets crawlers in and points them at the sitemap', () => {
  const robots = read('public/robots.txt')
  assert.match(robots, /^User-agent: \*$/m)
  assert.match(robots, /^Sitemap: https:\/\/naman-gururani\.github\.io\/sitemap-index\.xml$/m)
})

test('the two builds never ship a file to the same path', () => {
  // Astro builds into dist first; the résumé's Vite build then copies
  // game/public over the same dist, so a shared path silently loses the blog's
  // copy. That is how the game's island icon became the whole site's favicon.
  const astro = new Set(files(join(root, 'public')))
  const clashes = files(join(root, 'game/public')).filter((f) => astro.has(f))
  assert.deepEqual(clashes, [])
})

test('the feed carries the blog under its own name', () => {
  const rss = read('src/pages/rss.xml.js')
  assert.match(rss, /title: 'Naman Gururani’s blog'/)
  assert.doesNotMatch(rss, /field notes|exactly-once pipelines/i)
})

test('the first post no longer describes the site as it used to be', () => {
  const md = read('src/content/blog/building-a-portfolio-thats-a-game.md')
  // the blog left the island's palette, the Library is gone, the résumé is not plain
  assert.doesNotMatch(md, /blog you're reading inherits|island's Library|plain résumé|next few field notes/)
  // and the posts it promised are out: it links to them
  assert.match(md, /\]\(\/blog\/searching-in-hinglish\/\)/)
  assert.match(md, /\]\(\/blog\/exactly-one-provider-gets-the-job\/\)/)
})

test('the lineage engine post is out, without its private notes', () => {
  const md = read('src/content/blog/tracing-a-payment-across-systems.md')
  // Naman, 7 Dec 2026: tested at hundreds of millions a day; nothing on whether it is in production
  assert.doesNotMatch(md, /<!--|\[CHECK\]|PRIVATE|for you only|in production|production script/i)
  assert.match(md, /tested at hundreds of millions of events a day/)
  // and why it is Redis and DynamoDB: no Postgres or MongoDB on that cloud, and a tight end-to-end SLA
  assert.match(md, /^## Why Redis, and not Postgres$/m)
  assert.match(md, /MongoDB/)
  assert.match(md, /SLA/)
  // the old outline it replaces is gone
  assert.throws(() => read('src/content/blog/_exactly-once-correlation.md'))
})
