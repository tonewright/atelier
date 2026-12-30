// SPDX-License-Identifier: GPL-3.0-or-later
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { toolbarIndex, surfacePosition } from '../controls/surfaces.js'

test('toolbar arrows follow reading direction, wrap and leave Tab to the browser', () => {
  for (const rtl of [false, true]) {
    const next = rtl ? 'ArrowLeft' : 'ArrowRight'
    const back = rtl ? 'ArrowRight' : 'ArrowLeft'
    assert.equal(toolbarIndex(next, 2, 3, rtl), 0)
    assert.equal(toolbarIndex(back, 0, 3, rtl), 2)
    assert.equal(toolbarIndex('Home', 1, 3, rtl), 0)
    assert.equal(toolbarIndex('End', 1, 3, rtl), 2)
    assert.equal(toolbarIndex('Tab', 1, 3, rtl), -1)
    assert.equal(toolbarIndex(next, 0, 0, rtl), -1)
  }
})

const anchor = { left: 620, right: 664, top: 125, bottom: 169 }
const size = { width: 250, height: 160 }
const view = { width: 900, height: 500 }

test('a popover follows the trailing edge and flips above a low trigger', () => {
  assert.deepEqual(surfacePosition(anchor, size, view, false, false), { left: 414, top: 177 })
  assert.deepEqual(surfacePosition(anchor, size, view, true, false), { left: 620, top: 177 })
  const low = { ...anchor, top: 400, bottom: 444 }
  assert.equal(surfacePosition(low, size, view, false, false).top, 232)
})

test('dialog stays by its inspector and both surfaces respect viewport edges', () => {
  assert.deepEqual(surfacePosition(anchor, size, view, false, true), { left: 414, top: 170 })
  const small = { width: 274, height: 184 }
  for (const modal of [true, false]) for (const rtl of [true, false]) {
    assert.deepEqual(surfacePosition(anchor, size, small, rtl, modal), { left: 12, top: 12 })
  }
})
