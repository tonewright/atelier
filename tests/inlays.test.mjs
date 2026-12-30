// SPDX-License-Identifier: GPL-3.0-or-later
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { indexChoices } from '../controls/collection.js'
import { inlays, setTilt, difference } from '../examples/visuals/inlays.js'
import { snapshot } from '../examples/visuals/workspace.js'

test('each mark has a unique address and stays distinct from its neighbour', () => {
  const filter = indexChoices(inlays)
  assert.equal(filter('').length, 180)
  assert.equal(filter('', 'Right').length, 90)
  assert.equal(filter('edge', 'Left').length, 10)
  const [a] = filter('01 RIGHT edge')
  const [b] = filter('right edge 10')
  assert.notEqual(a.id, b.id)
  assert.deepEqual(filter('right edge 10', 'Left'), [])
  assert.throws(() => indexChoices([a,a]), RangeError)
})

test('search preserves the full spelling of long labels and matches accents', () => {
  const item = { id: 'a', label: 'Émail de la bordure extérieure de l’aile droite', group: 'Ailes' }
  assert.deepEqual(indexChoices([item])('exterieure email'), [item])
})

test('reverting one mark preserves other edits and the pinned comparison', () => {
  const [a,b] = inlays
  const working = setTilt({}, a.id, 38)
  const pinned = snapshot({ inlays: working })
  const next = setTilt(working, b.id, -10)
  assert.deepEqual(difference(pinned.inlays, next), [b])
  const restored = setTilt(next, a.id, 0)
  assert.deepEqual(difference({}, restored), [b])
  assert.deepEqual(difference(pinned.inlays, restored), [a,b])
  assert.equal(pinned.inlays[a.id], 38)
})
