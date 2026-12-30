// SPDX-License-Identifier: GPL-3.0-or-later
import assert from 'node:assert/strict'
import { accessSync } from 'node:fs'
import { bindComparison, bindTimeline } from '@tonewright/atelier/time'
import { bindSurface, bindToolbar } from '@tonewright/atelier/surfaces'
import { bindTooltip } from '@tonewright/atelier/actions'
import { bindColourPicker } from '@tonewright/atelier/colour'
import { bindCollection } from '@tonewright/atelier/collection'
import { precisionGesture, bindPrecisionRange, bindPrecisionField, bindPrecisionRow } from '@tonewright/atelier/precision'

for (const bind of [precisionGesture, bindComparison, bindTimeline, bindSurface, bindToolbar, bindTooltip, bindColourPicker, bindCollection, bindPrecisionRange, bindPrecisionField, bindPrecisionRow]) {
  assert.equal(typeof bind, 'function')
}
for (const css of ['roles', 'fonts', 'collection', 'actions', 'precision', 'selection', 'colour', 'surfaces', 'time']) {
  accessSync(new URL(import.meta.resolve('@tonewright/atelier/' + css + '.css')))
}
for (const path of ['', '/collection.js', '/examples', '/package.json']) {
  await assert.rejects(import('@tonewright/atelier' + path), { code: 'ERR_PACKAGE_PATH_NOT_EXPORTED' })
}
// A widget can still report release after Escape.
let saved = 25
let shown = saved
const undo = []
const group = precisionGesture({
  preview(value) { shown = value },
  commit() {
    if (shown !== saved) undo.push(saved)
    saved = shown
  },
  cancel() { shown = saved }
})
group.preview(40)
group.preview(55)
group.commit()
group.commit()
group.preview(70)
assert.ok(group.active())
group.cancel()
group.commit()
assert.equal(group.active(), false)
assert.deepEqual({ saved, shown, undo }, { saved: 55, shown: 55, undo: [25] })
assert.throws(() => group.preview(Infinity), RangeError)
