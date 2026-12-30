// SPDX-License-Identifier: GPL-3.0-or-later
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { compareViews } from '../tools/check-views.mjs'

function pair(t) {
  const root = mkdtempSync(join(tmpdir(), 'atelier-views-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const dirs = ['before', 'after'].map(name => join(root, name))
  for (const dir of dirs) mkdirSync(dir)
  return dirs
}

test('match all image bytes and ignore unrelated notes', t => {
  const dirs = pair(t)
  for (const dir of dirs) {
    writeFileSync(join(dir, 'edit.svg'), '<svg/>')
    writeFileSync(join(dir, 'compare.png'), Buffer.from([0, 1, 2]))
  }
  writeFileSync(join(dirs[1], 'notes.txt'), 'comparison')
  assert.deepEqual(compareViews(...dirs), { count: 2, failures: [] })
})

test('report changed, missing and additional views together', t => {
  const [a, b] = pair(t)
  writeFileSync(join(a, 'A.png'), Buffer.from([0, 1]))
  writeFileSync(join(b, 'A.png'), Buffer.from([0, 2]))
  writeFileSync(join(a, 'B.svg'), '<svg/>')
  writeFileSync(join(b, 'C.svg'), '<svg/>')
  assert.deepEqual(compareViews(a, b).failures, ['Mismatch A.png', 'Missing B.svg', 'Unexpected C.svg'])
})

test('reject self-comparisons, absent references and empty files', t => {
  const [a, b] = pair(t)
  assert.throws(() => compareViews(a, a), /different/)
  assert.throws(() => compareViews(a, b), /No reference/)
  for (const dir of [a, b]) writeFileSync(join(dir, 'empty.svg'), '')
  assert.deepEqual(compareViews(a, b).failures, ['Mismatch empty.svg'])
})
