import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8')
const base = read('src/layouts/Base.astro')
const post = read('src/pages/blog/[...id].astro')
const index = read('src/pages/blog/index.astro')
const notFound = read('src/pages/404.astro')
const rss = read('src/pages/rss.xml.js')
const pages = { base, post, index, notFound, rss }

test('a post is shared as an article, with a picture', () => {
  assert.match(post, /ogType="article"/)
  assert.match(base, /property="og:type" content=\{ogType\}/)
  assert.match(base, /property="og:image" content=\{image\}/)
  assert.match(base, /name="twitter:card" content="summary_large_image"/)
})

test('no post says when it was written: not on the page, in a link preview or in the feed', () => {
  // Naman, 1 Dec 2026: no timestamps of when he wrote them. pubDate stays in
  // the frontmatter only to put the newest post first (src/lib/posts.ts).
  for (const [name, src] of Object.entries({ base, post, index, rss })) {
    assert.doesNotMatch(src, /<time|fmtDate|pubDate|updatedDate|published_time|modified_time/, name)
  }
  const posts = read('src/lib/posts.ts')
  assert.doesNotMatch(posts, /export (function|const) (fmtDate|isoDate)/)
  assert.doesNotMatch(read('src/content.config.ts'), /updatedDate/)
})

test('every page wears the résumé: its stylesheet, its silk scene, its bar and footer', () => {
  // v8: the blog used to be a second design (Printstream black/white skins)
  assert.match(base, /import '\.\.\/\.\.\/game\/src\/resume\/resume\.css';/)
  assert.match(base, /import \{ silk \} from '\.\.\/\.\.\/game\/src\/resume\/render';/)
  assert.match(base, /<div class="scene" aria-hidden="true">/)
  assert.match(base, /set:html=\{silk\(\)\}/)
  assert.match(base, /<header class="bar-wrap">/)
  assert.match(base, /<footer class="foot">/)
  assert.doesNotMatch(base, /global\.css/)
  for (const href of ['/', '/blog/', '/play/']) assert.ok(base.includes(`href="${href}"`), href)
})

test('the posts sit on glass: in the list, around the article, and after it', () => {
  assert.match(index, /'blog-tile', 'glass'/)
  assert.match(post, /class="entry-sheet glass"/)
  assert.match(post, /class="author glass"/)
  assert.match(post, /class="entry-step glass/)
})

test("the site is Naman Gururani's: the old hub's names are gone", () => {
  for (const [name, src] of Object.entries(pages)) {
    assert.doesNotMatch(src, /Naman['’]s World|The Library|field note/i, name)
  }
  assert.match(index, /title="Blog — Naman Gururani"/)
  assert.match(post, /title=\{`\$\{post\.data\.title\} — Naman Gururani`\}/)
  assert.match(base, /property="og:site_name" content="Naman Gururani"/)
  assert.match(rss, /title: 'Naman Gururani’s blog'/)
})

test('every post ends with the author, from the résumé record, and a way to reach him', () => {
  assert.match(post, /from '\.\.\/\.\.\/\.\.\/game\/src\/data\/resume'/)
  assert.match(post, /\{PERSON\.connect\}/)
  assert.match(post, /href="\/">Résumé</)
  assert.match(post, /href=\{`mailto:\$\{PERSON\.email\}`\}/)
  assert.match(post, /href=\{PERSON\.github\}/)
  assert.match(post, /href=\{PERSON\.linkedin\}/)
})

test('long posts get contents; posts link to their neighbours', () => {
  assert.match(post, /depth === 2/)
  assert.match(post, />= 3/)
  assert.match(post, /rel="prev"/)
  assert.match(post, /rel="next"/)
})

test('the 404 page offers the places that exist and stays out of search', () => {
  for (const href of ['/', '/blog/', '/play/']) assert.ok(notFound.includes(`href="${href}"`), href)
  assert.match(notFound, /noindex/)
  assert.match(base, /<meta name="robots" content="noindex" \/>/)
})
