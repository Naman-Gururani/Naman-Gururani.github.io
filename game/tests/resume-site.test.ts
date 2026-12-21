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
    expect(doc.querySelector('#blog .blog-meta')?.textContent).toBe(R.POSTS[0].tags.join(' · '))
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
    expect(doc.querySelector('.foot')?.textContent).toContain('Updated Dec 2026')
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

// v8.1 — the lineage engine post goes out (7 Dec 2026). Naman's answers: say it
// was tested at hundreds of millions a day and not whether it is in production;
// union-find gets no more credit than it earns; the post is linked from the chapter.
describe('v8.1: the lineage engine, as Naman put it', () => {
  const lineage = R.JOURNEY.find((c) => c.id === 'ch-lineage')!
  const said = [lineage.lead, ...lineage.points, ...lineage.metrics.map((m) => `${m.value} ${m.label}`)].join(' ')

  it('says it was tested at hundreds of millions a day, and not whether it is in production', () => {
    expect(said).not.toMatch(/in production/i)
    expect(lineage.metrics).toContainEqual({ value: '100s of millions', label: 'payments a day, in testing' })
  })

  it('does the same in the game: the lineage card and its coaster stop', async () => {
    const { ZONES } = await import('../src/data/content')
    const card = ZONES.find((z) => z.id === 'lineage')!.content
    expect(`${card.kicker} ${(card.body ?? []).join(' ')}`).not.toMatch(/in production/i)
    expect(card.kicker).toBe('PROJECT · TESTED AT SCALE')
    expect((card.body ?? [])[0]).toContain('tested at scale on hundreds of millions of records a day')
  })

  it('gives union-find no more credit than it earns', () => {
    expect(said).not.toMatch(/union-find/i)
  })

  it('links the write-up from the chapter, in the same tab', () => {
    const a = doc.querySelector('#ch-lineage .ch-lead a')
    expect(a?.getAttribute('href')).toBe('/blog/tracing-a-payment-across-systems/')
    expect(a?.hasAttribute('target')).toBe(false)
  })

  it('shows the three newest posts, then All posts', () => {
    const titles = [...doc.querySelectorAll('#blog .blog-tile .blog-title')].map((a) => a.textContent)
    expect(titles).toEqual(R.POSTS.slice(0, 3).map((p) => p.title))
    expect(titles[0]).toBe('Tracing a payment’s journey across many systems with no shared ID')
  })
})

// 22 Dec 2026 — the university is written the way the degree certificate
// addresses it (SRM Nagar, Kattankulathur) and the way his résumé does. The
// certificate names no campus, so the page claims none.
describe('v8.2: the university, as the degree has it', () => {
  it('says Kattankulathur, and names no campus', () => {
    const edu = doc.querySelector('#education')?.textContent ?? ''
    expect(edu).toContain('Kattankulathur')
    expect(doc.body.textContent).not.toMatch(/NCR|campus/i)
  })
})
