// SPDX-License-Identifier: GPL-3.0-or-later
import { test } from 'node:test'
import assert from 'node:assert/strict'
import createEdit from '../examples/fold/edit.js'

const host = () => createEdit(30, () => {})

test('a gesture commits once, undo and redo travel across the full gesture', () => {
  const edit = host()
  for (const n of [31, 32, 34, 38]) edit.preview(n)
  const finish = edit.submit()
  assert.equal(edit.read().confirmed, 30)
  finish(true)
  edit.step()
  assert.equal(edit.read().value, 30)
  assert.equal(edit.read().canUndo, false)
  edit.step(true)
  assert.equal(edit.read().confirmed, 38)
})

test('cancellation retires a late success without a history entry', () => {
  const edit = host()
  edit.preview(60)
  const finish = edit.submit()
  edit.cancel()
  finish(true)
  assert.equal(edit.read().confirmed, 30)
  assert.equal(edit.read().canUndo, false)
  assert.equal(edit.read().state, 'cancelled')
})

test('a delayed response cannot replace a newer accepted value', () => {
  const edit = host()
  edit.preview(34)
  const old = edit.submit()
  edit.preview(38)
  const current = edit.submit()
  current(true)
  old(true)
  old(false)
  current(false)
  assert.equal(edit.read().state, 'ready')
  assert.equal(edit.read().confirmed, 38)
  edit.step()
  assert.equal(edit.read().value, 30)
})

test('rejection preserves a redo path and the rejected input for retry', () => {
  const edit = host()
  edit.preview(47)
  edit.submit()(true)
  edit.step()
  edit.preview(21)
  edit.submit()(false)
  assert.equal(edit.read().failed, 21)
  assert.equal(edit.read().value, 30)
  assert.ok(edit.read().canRedo)
  edit.preview(edit.read().failed)
  edit.submit()(true)
  assert.equal(edit.read().value, 21)
  assert.equal(edit.read().canRedo, false)
})

test('invalid input cannot mutate a confirmed value or queue a change', () => {
  const edit = host()
  for (const n of [NaN, -1, 38.5, 91]) assert.throws(() => edit.preview(n), RangeError)
  edit.submit()(true)
  assert.equal(edit.read().value, 30)
  assert.equal(edit.read().canUndo, false)
})
