// The chrome every page of the site shares, wired the same way everywhere:
// the skin toggle and the sheen that follows the pointer across glass. The
// résumé (main.ts) loads it, and so does the blog (src/layouts/Base.astro),
// which is what keeps a reader's skin the same on both.
import { THEME_KEY, initialTheme, nextTheme, type Theme } from './theme'

const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const finePointer = matchMedia('(hover: hover) and (pointer: fine)')

// ---- two skins, dark first; a diagonal wipe where view transitions exist
export function wireTheme(): void {
  const root = document.documentElement
  const btn = document.querySelector<HTMLButtonElement>('[data-theme-toggle]')
  let stored: string | null = null
  try {
    stored = localStorage.getItem(THEME_KEY)
  } catch {}
  let theme: Theme = initialTheme(stored)
  const apply = (t: Theme) => {
    root.dataset.theme = t
    btn?.setAttribute('aria-label', t === 'dark' ? 'Switch to the light skin' : 'Switch to the dark skin')
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', t === 'dark' ? '#0b0b0c' : '#f1f0ee')
  }
  apply(theme)
  btn?.addEventListener('click', () => {
    theme = nextTheme(theme)
    try {
      localStorage.setItem(THEME_KEY, theme)
    } catch {}
    const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown }
    if (doc.startViewTransition && !reduced.matches) doc.startViewTransition(() => apply(theme))
    else apply(theme)
  })
}

// ---- the specular sheen on whichever pane of glass is under a mouse or pen
export function wireSheen(): void {
  if (!finePointer.matches) return
  let frame = 0
  let last: PointerEvent | null = null
  document.addEventListener(
    'pointermove',
    (e) => {
      last = e
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        const el = (last?.target as Element | null)?.closest<HTMLElement>('.glass')
        if (!el || !last) return
        const r = el.getBoundingClientRect()
        el.style.setProperty('--px', `${last.clientX - r.left}px`)
        el.style.setProperty('--py', `${last.clientY - r.top}px`)
      })
    },
    { passive: true },
  )
}
