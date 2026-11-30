// v8 — one site (1 Dec 2026). The blog now wears the résumé's design, so the
// two have to behave as one place: links between them stay in the tab, the
// chrome they share lives in one module, the "updated" date has one source,
// and the game keeps a tab icon of its own instead of lending one to the site.
// @vitest-environment happy-dom
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import * as R from '../src/data/resume'
import { renderHead, renderResume } from '../src/resume/render'

const doc = new DOMParser().parseFromString(
  `<!doctype html><html><head>${renderHead()}</head><body>${renderResume()}</body></html>`,
  'text/html',
)
// paths, not URLs: under happy-dom `URL` is happy-dom's, which fs won't take
const read = (p: string) => readFileSync(resolve(__dirname, '..', p), 'utf8')

describe('v8: the résumé and the blog are one site', () => {
  it('opens the blog and its posts in the same tab, by path', () => {
    const toBlog = [...doc.querySelectorAll('body a[href^="/blog/"]')]
    // every post tile, the "All posts" tile, and the contact and footer links
    expect(toBlog.length).toBeGreaterThanOrEqual(R.POSTS.length + 3)
    for (const a of toBlog) expect(a.hasAttribute('target'), a.getAttribute('href') ?? '').toBe(false)
    expect(doc.querySelectorAll('body a[href^="https://naman-gururani.github.io"]')).toHaveLength(0)
  })

  it('shows no dates on the blog tiles', () => {
    // Naman, 1 Dec 2026: no timestamps of when he wrote the posts
    expect(doc.querySelectorAll('#blog time')).toHaveLength(0)
    for (const p of R.POSTS) expect(p).not.toHaveProperty('date')
    // the tags still say what each one is about
    expect(doc.querySelector('#blog .blog-meta')?.textContent).toBe('postgres · concurrency · typescript · enlacey')
  })

  it('still opens other sites in a new tab', () => {
    const out = [...doc.querySelectorAll('body a[href^="https://github.com/"]')]
    expect(out.length).toBeGreaterThan(0)
    for (const a of out) expect(a.getAttribute('target')).toBe('_blank')
  })

  it('dates the structured data and the footer from one record', () => {
    expect(R.UPDATED).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    const ld = JSON.parse(doc.querySelector('script[type="application/ld+json"]')?.textContent ?? '{}')
    expect(ld.dateModified).toBe(R.UPDATED)
    expect(doc.querySelector('.foot')?.textContent).toContain('Updated Nov 2026')
  })

  it('keeps the skin toggle and the glass sheen in a module the blog can load too', () => {
    const chrome = read('src/resume/chrome.ts')
    expect(chrome).toMatch(/export function wireTheme\(\)/)
    expect(chrome).toMatch(/export function wireSheen\(\)/)
    const main = read('src/resume/main.ts')
    expect(main).toMatch(/import \{ wireSheen, wireTheme \} from '\.\/chrome'/)
    expect(main).not.toMatch(/function wireTheme|function wireSheen/)
  })

  it('marks the current page in the bar whichever way a page says it', () => {
    // the résumé's scroll spy says aria-current="true"; the blog says "page"
    const css = read('src/resume/resume.css')
    expect(css).toMatch(/\.bar-links a\[aria-current\] \{/)
    expect(css).toMatch(/\.bar-links a\[aria-current\]::after \{/)
    expect(css).not.toMatch(/\.bar-links a\[aria-current='true'\]/)
  })

  it('gives the game page the share picture its card type promises', () => {
    // it said summary_large_image from the start, but never named an image
    const play = read('play/index.html')
    const img = 'https://naman-gururani\\.github\\.io/play/og\\.jpg'
    expect(play).toMatch(/<meta name="twitter:card" content="summary_large_image" \/>/)
    expect(play).toMatch(new RegExp(`<meta property="og:image" content="${img}" />`))
    expect(play).toMatch(new RegExp(`<meta name="twitter:image" content="${img}" />`))
    expect(existsSync(resolve(__dirname, '../public/play/og.jpg'))).toBe(true)
  })

  it('gives the game its own tab icon and leaves /favicon.svg to the site', () => {
    expect(read('play/index.html')).toMatch(/<link rel="icon" type="image\/svg\+xml" href="%BASE_URL%play\/favicon\.svg" \/>/)
    expect(read('public/play/favicon.svg')).toMatch(/Ferris wheel/)
    // the site's own mark: the NG monogram from the résumé's bar
    expect(read('public/favicon.svg')).toMatch(/NG monogram/)
    expect(existsSync(resolve(__dirname, '../public/favicon.ico'))).toBe(true)
  })
})
