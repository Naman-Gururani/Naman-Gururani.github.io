import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'

const base = readFileSync(new URL('../src/layouts/Base.astro', import.meta.url), 'utf8')

// Since v8 the blog wears the résumé's skins: one key (pf.theme), one default
// (dark), one toggle. This runs the layout's real pre-paint script against a
// fake localStorage, so it checks what the script does, not how it is spelled.
function paint(stored) {
  const src = base.match(/<script is:inline>([\s\S]*?)<\/script>/)?.[1]
  assert.ok(src, 'Base.astro has an inline pre-paint script')
  const data = new Map(Object.entries(stored))
  const classes = new Set()
  const root = { dataset: {}, classList: { add: (c) => classes.add(c) } }
  vm.runInNewContext(src, {
    document: { documentElement: root },
    localStorage: {
      getItem: (k) => (data.has(k) ? data.get(k) : null),
      setItem: (k, v) => data.set(k, String(v)),
      removeItem: (k) => data.delete(k),
    },
  })
  return { skin: root.dataset.theme ?? 'dark', js: classes.has('js'), store: Object.fromEntries(data) }
}

test('the blog opens dark, like the résumé, unless the reader chose light', () => {
  assert.match(base, /<html lang="en" data-theme="dark">/)
  assert.deepEqual(paint({}), { skin: 'dark', js: true, store: {} })
  assert.equal(paint({ 'pf.theme': 'light' }).skin, 'light')
  assert.equal(paint({ 'pf.theme': 'dark' }).skin, 'dark')
})

test("a reader's old blog skin carries over once, then the old key goes", () => {
  // the blog kept its own skin under `theme`: black/white, and day/night before
  for (const [old, skin] of [['white', 'light'], ['day', 'light'], ['black', 'dark'], ['night', 'dark']]) {
    assert.deepEqual(paint({ theme: old }), { skin, js: true, store: { 'pf.theme': skin } }, old)
  }
})

test('a skin chosen on the résumé wins over an old blog one', () => {
  assert.deepEqual(paint({ 'pf.theme': 'dark', theme: 'white' }), { skin: 'dark', js: true, store: { 'pf.theme': 'dark' } })
})

test('the toggle is the résumé toggle, wired by the module the résumé uses', () => {
  assert.match(base, /<button type="button" class="tool js-only" data-theme-toggle aria-label="Switch to the light skin">/)
  assert.match(base, /import \{ wireSheen, wireTheme \} from '\.\.\/\.\.\/game\/src\/resume\/chrome';/)
})
