// SPDX-License-Identifier: GPL-3.0-or-later
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = new URL('../', import.meta.url)
const read = path => readFileSync(new URL(path, root))

// Offline studies load classic scripts. Replace only the exact Node test
// footer, keeping the implementation identical and test hooks module-local.
function moduleSource(name, testHook, bindings) {
  const script = read('controls/' + name + '.js').toString()
  const footer = `if (typeof module !== 'undefined') module.exports = { ${testHook} }\n`
  if (!script.endsWith(footer)) throw Error('Review the test footer in ' + name)
  const imports = ['precision', 'colour'].includes(name) ? "import { localNumber } from './numbers.js'\n" : ''
  return imports + script.slice(0, -footer.length) + 'export { ' + bindings.join(', ') + ' }\n'
}

// Every output has a named source. Never copy a directory or reuse a build.
export function packageFiles() {
  const files = new Map([
    ['package.json', read('package/manifest.json')],
    ['README.md', read('package/README.md')],
    ['LICENSE', read('LICENSE')],
    ['numbers.js', read('controls/numbers.js').toString() + 'export { localNumber }\n'],
    ['actions.js', moduleSource('actions', 'hintPosition', ['bindTooltip'])],
    ['actions.d.ts', read('package/actions.d.ts')],
    ['actions.css', read('controls/actions.css')],
    ['colour.js', moduleSource('colour', 'colourHex, toHSV, fromHSV', ['bindColourPicker'])],
    ['colour.d.ts', read('package/colour.d.ts')],
    ['colour.css', read('controls/colour.css')],
    ['collection.js', moduleSource('collection', 'indexChoices', ['bindCollection'])],
    ['precision.js', moduleSource('precision', 'precisionGesture', ['precisionGesture', 'bindPrecisionRange', 'bindPrecisionField', 'bindPrecisionRow'])],
    ['precision.css', read('controls/precision.css')],
    ['collection.d.ts', read('package/collection.d.ts')],
    ['precision.d.ts', read('package/precision.d.ts')],
    ['surfaces.js', moduleSource('surfaces', 'toolbarIndex, surfacePosition', ['bindSurface', 'bindToolbar'])],
    ['surfaces.d.ts', read('package/surfaces.d.ts')],
    ['surfaces.css', read('controls/surfaces.css')],
    ['time.js', moduleSource('time', 'createTransport, tracePath', ['bindComparison', 'bindTimeline'])],
    ['time.d.ts', read('package/time.d.ts')],
    ['time.css', read('controls/time.css')],
    ['selection.css', read('controls/selection.css')],
    ['collection.css', read('controls/collection.css')],
    ['roles.css', read('foundations/roles.css')],
    ['fonts.css', read('foundations/fonts.css')]
  ])
  for (const name of [
    'Newsreader-OFL.txt', 'Plex-OFL.txt', 'ibm-plex-sans-latin-wght-normal.woff2',
    'newsreader-latin-wght-italic.woff2', 'newsreader-latin-wght-normal.woff2'
  ]) {
    files.set('fonts/' + name, read('foundations/fonts/' + name))
  }
  return files
}

export function stagePackage(parent) {
  const files = packageFiles()
  const path = mkdtempSync(join(parent, 'atelier-'))
  for (const [name, content] of files) {
    const target = join(path, name)
    mkdirSync(dirname(target), { recursive: true })
    writeFileSync(target, content)
  }
  return path
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const dist = fileURLToPath(new URL('dist/', root))
  mkdirSync(dist, { recursive: true })
  console.log(stagePackage(dist))
}
