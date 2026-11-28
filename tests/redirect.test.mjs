import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const html = readFileSync(new URL('../public/lineage/index.html', import.meta.url), 'utf8')

/** Every .astro file under src — `fs.globSync` is too new to rely on here. */
function astroFiles(dir = 'src', out = []) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name)
    if (e.isDirectory()) astroFiles(p, out)
    else if (e.name.endsWith('.astro')) out.push(p)
  }
  return out
}

test('the redirect keeps the query and the hash', () => {
  assert.match(html, /location\.search/)
  assert.match(html, /location\.hash/)
})

test('old /lineage/ links land on the game at /play/', () => {
  // The résumé is the site root now (v7); the game the old links meant is /play/.
  assert.match(html, /location\.replace\('\/play\/' \+ location\.search \+ location\.hash\)/)
  assert.match(html, /http-equiv="refresh" content="0; url=\/play\/"/)
  assert.match(html, /rel="canonical" href="https:\/\/naman-gururani\.github\.io\/play\/"/)
})

test('old /portfolio/ links keep working: the résumé is at /, the game at /play/', () => {
  // The portfolio repo's own Pages serves these paths while it exists; these
  // copies take over if that repo's Pages is ever switched off.
  const resume = readFileSync(new URL('../public/portfolio/index.html', import.meta.url), 'utf8')
  const play = readFileSync(new URL('../public/portfolio/play/index.html', import.meta.url), 'utf8')
  assert.match(resume, /\['fresh', 'cheat', 'word', 'duck', 'st'\]/)
  assert.match(resume, /'\/play\/' \+ location\.search \+ location\.hash/)
  assert.match(resume, /'\/' \+ location\.search \+ location\.hash/)
  assert.match(play, /location\.replace\('\/play\/' \+ location\.search \+ location\.hash\)/)
})

test('the site root belongs to the résumé, not to an Astro page', () => {
  assert.equal(astroFiles().some((f) => /pages[\\/]index\.astro$/.test(f)), false)
})

test('no page still links to /lineage/', () => {
  for (const f of astroFiles()) {
    assert.doesNotMatch(readFileSync(f, 'utf8'), /href="\/lineage\//, `${f} still points at /lineage/`)
  }
})
