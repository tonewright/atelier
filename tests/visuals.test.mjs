// SPDX-License-Identifier: GPL-3.0-or-later
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { displacement, scenes, settings } from '../examples/visuals/settings.js'
import { specimen } from '../examples/visuals/specimen.js'

test('a scene link selects independent settings without changing other defaults', () => {
  const initial = settings()
  for (const scene of scenes) {
    assert.deepEqual(settings('#scene=' + scene + '&density=compact'), {
      ...initial, scene, density: 'compact'
    })
  }
  assert.equal(initial.type, 'pair')
  assert.equal(initial.surface, 'auto')
  assert.equal(initial.motion, 'auto')
})

test('unknown scene and style values never reach the document', () => {
  assert.deepEqual(settings('#scene=nope&type=custom&density=unknown&other=test'), settings())
})

test('the trace and the wing share signed angular limits and a neutral origin', () => {
  assert.equal(displacement(0, 36, .6, 0), 0)
  assert.equal(displacement(9, 36, .6, 0), 36)
  assert.equal(displacement(27, 36, .6, 0), -36)
  assert.ok(Math.abs(displacement(45, 36, .6, 1)) < displacement(9, 36, .6, 1))
  for (let frame = 0; frame <= 120; frame++) {
    assert.ok(Math.abs(displacement(frame, 26, .6, 1.6)) <= 26)
  }
})

test('comparison artwork resolves every paint and clip within its own drawing', () => {
  const all = new Set()
  for (const name of ['working', 'reference']) {
    const svg = specimen(name)
    const ids = [...svg.matchAll(/id="([^"]+)"/g)].map(match => match[1])
    assert.ok(ids.length > 0)
    for (const id of ids) {
      assert.ok(!all.has(id))
      all.add(id)
    }
    for (const [, ref] of svg.matchAll(/url\(#([^)]+)\)/g)) assert.ok(ids.includes(ref))
  }
})
