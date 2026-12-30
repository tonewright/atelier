// SPDX-License-Identifier: GPL-3.0-or-later
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createLook, neutral } from '../examples/finishes/look.js'

const open = () => createLook([{ id: 'dial' }, { id: 'case' }, { id: 'hand' }])
const iris = { pigment: 'Iris', strength: 70, tone: -15 }

test('a look spans parts and one undo restores the entire preceding revision', () => {
  const look = open()
  look.set(iris)
  look.apply()
  const first = look.draft
  look.select('case')
  look.set(iris)
  look.select('dial')
  look.set(neutral)
  look.select('hand')
  assert.equal(look.count, 2)
  assert.equal(look.canUndo, false)
  look.undo()
  assert.equal(look.count, 2)
  look.apply()
  assert.equal(look.count, 0)
  assert.equal(look.original.case, neutral)
  look.undo()
  assert.equal(look.selected, 'dial')
  assert.equal(look.draft, first)
  look.undo()
  assert.equal(look.draft, look.original)
  assert.equal(look.canUndo, false)
})

test('discard retains the selected part and the applied look', () => {
  const look = open()
  look.set(iris)
  look.apply()
  look.select('case')
  look.set({ ...iris, tone: 40 })
  look.discard()
  assert.equal(look.selected, 'case')
  assert.deepEqual(look.draft.dial, iris)
  assert.equal(look.draft.case, neutral)
  assert.equal(look.count, 0)
  assert.ok(look.canUndo)
})

test('a different pigment at zero strength leaves no visible edit or undo step', () => {
  const look = open()
  look.set({ ...neutral, pigment: 'Rose' })
  look.apply()
  assert.equal(look.count, 0)
  assert.equal(look.canUndo, false)
})

test('unknown parts, colours and invalid readings leave the draft intact', () => {
  const look = open()
  assert.throws(() => look.select('unknown'), RangeError)
  for (const patch of [{ pigment: 'unknown' }, { tone: -41 }, { strength: 101 }, { strength: 1.5 }]) {
    assert.throws(() => look.set({ ...iris, ...patch }), RangeError)
  }
  assert.equal(look.draft, look.original)
})
