// SPDX-License-Identifier: GPL-3.0-or-later
import { readFileSync, readdirSync } from 'node:fs'

const base = new URL('../react/', import.meta.url)
const read = path => readFileSync(new URL(path, base))

// Only ship compiled modules with a matching source. In particular a stale
// dist directory cannot introduce files, lifecycle scripts or build settings.
export function reactFiles() {
  const { scripts, devDependencies, files, ...manifest } = JSON.parse(read('package.json'))
  const sources = new Map([
    ['package.json', JSON.stringify(manifest, null, 2) + '\n'],
    ['README.md', read('README.md')],
    ['LICENSE', read('../LICENSE')],
    ['styles.css', read('styles.css')],
    ['tsconfig.json', read('tsconfig.json')]
  ])
  for (const name of readdirSync(new URL('src/', base)).sort()) {
    if (!/^[a-z][a-zA-Z]*\.(?:css|tsx?)$/.test(name)) throw Error('Review React source ' + name)
    sources.set('src/' + name, read('src/' + name))
    if (name.endsWith('.css')) continue
    for (const suffix of ['.js', '.d.ts']) {
      const file = 'dist/' + name.replace(/\.tsx?$/, suffix)
      sources.set(file, read(file))
    }
  }
  return sources
}
