// SPDX-License-Identifier: GPL-3.0-or-later
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { packageFiles, stagePackage } from '../tools/package.mjs'
import { assetReferences, publicationIssues } from '../tools/publication.mjs'

const files = packageFiles()
const manifest = JSON.parse(files.get('package.json'))

test('the archive blocks registry publication and contains only the reviewed entry points', () => {
  assert.equal(manifest.private, true)
  assert.equal(manifest.license, 'GPL-3.0-or-later')
  for (const key of ['scripts','dependencies','peerDependencies','optionalDependencies','bundledDependencies']) {
    assert.ok(!(key in manifest), key)
  }
  assert.deepEqual(manifest.exports, {
    './actions': { types: './actions.d.ts', import: './actions.js' },
    './actions.css': './actions.css',
    './colour': { types: './colour.d.ts', import: './colour.js' },
    './colour.css': './colour.css',
    './collection': { types: './collection.d.ts', import: './collection.js' },
    './precision': { types: './precision.d.ts', import: './precision.js' },
    './precision.css': './precision.css',
    './surfaces': { types: './surfaces.d.ts', import: './surfaces.js' },
    './surfaces.css': './surfaces.css',
    './time': { types: './time.d.ts', import: './time.js' },
    './time.css': './time.css',
    './selection.css': './selection.css',
    './collection.css': './collection.css',
    './roles.css': './roles.css',
    './fonts.css': './fonts.css'
  })
})

test('the archive includes every stylesheet asset and both notices, with no unrelated files', () => {
  const expected = new Set(['package.json', 'README.md', 'LICENSE', 'numbers.js', 'fonts/Newsreader-OFL.txt', 'fonts/Plex-OFL.txt'])
  for (const entry of Object.values(manifest.exports)) {
    for (const path of typeof entry === 'string' ? [entry] : Object.values(entry)) {
      expected.add(path.slice(2))
    }
  }
  for (const [file, content] of files) {
    if (file.endsWith('.woff2')) continue
    const text = content.toString()
    assert.deepEqual(publicationIssues(file, text), [])
    for (const asset of assetReferences(file, text)) {
      assert.match(asset, /^fonts\/[\w-]+\.woff2$/)
      expected.add(asset)
    }
  }
  assert.deepEqual(new Set(files.keys()), expected)
})

test('modules load without a document and expose only the documented browser bindings', async t => {
  const parent = mkdtempSync(join(tmpdir(), 'atelier-import-'))
  t.after(() => rmSync(parent, { recursive: true, force: true }))
  const folder = stagePackage(parent)
  for (const [name, keys] of [
    ['actions', ['bindTooltip']],
    ['collection', ['bindCollection']],
    ['colour', ['bindColourPicker']],
    ['surfaces', ['bindSurface', 'bindToolbar']],
    ['time', ['bindComparison', 'bindTimeline']],
    ['precision', ['bindPrecisionField', 'bindPrecisionRange', 'bindPrecisionRow', 'precisionGesture']]
  ]) {
    const api = await import(pathToFileURL(join(folder, name + '.js')))
    assert.deepEqual(Object.keys(api), keys)
    for (const key of keys) assert.equal(typeof api[key], 'function')
  }
})
