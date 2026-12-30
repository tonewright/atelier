// SPDX-License-Identifier: GPL-3.0-or-later
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { checkCapture, inspectFiles } from '../tools/inspection.mjs'
import { packageFiles } from '../tools/package.mjs'

test('reject optional image metadata and trailing data', () => {
  const image = readFileSync(new URL('../docs/studies/colour.png', import.meta.url))
  checkCapture(image)
  const chunk = Buffer.alloc(12)
  chunk.write('tEXt', 4)
  assert.throws(() => checkCapture(Buffer.concat([image.subarray(0, 33), chunk, image.subarray(33)])), /metadata/)
  assert.throws(() => checkCapture(Buffer.concat([image, chunk])), /metadata/)
})

test('audit the pack list and generated metadata before installing', () => {
  const files = packageFiles()
  const names = [...files.keys()]
  inspectFiles(names, files)
  assert.throws(() => inspectFiles([...names, 'notes.txt'], files), /Unexpected package file/)
  assert.throws(() => inspectFiles(names.slice(1), files), /Missing package files/)
  files.set('package.json', JSON.stringify({ author: 'Example' }))
  assert.throws(() => inspectFiles(names, files), /Review package metadata/)
})
