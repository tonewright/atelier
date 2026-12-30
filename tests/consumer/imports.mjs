// SPDX-License-Identifier: GPL-3.0-or-later
import assert from 'node:assert/strict'
import { accessSync } from 'node:fs'
import { bindComparison, bindTimeline } from '@tonewright/atelier/time'
import { bindSurface, bindToolbar } from '@tonewright/atelier/surfaces'
import { bindTooltip } from '@tonewright/atelier/actions'
import { bindColourPicker } from '@tonewright/atelier/colour'
import { bindCollection } from '@tonewright/atelier/collection'
import { bindPrecisionRange, bindPrecisionField, bindPrecisionRow } from '@tonewright/atelier/precision'

for (const bind of [bindComparison, bindTimeline, bindSurface, bindToolbar, bindTooltip, bindColourPicker, bindCollection, bindPrecisionRange, bindPrecisionField, bindPrecisionRow]) {
  assert.equal(typeof bind, 'function')
}
for (const css of ['roles', 'fonts', 'collection', 'actions', 'precision', 'selection', 'colour', 'surfaces', 'time']) {
  accessSync(new URL(import.meta.resolve('@tonewright/atelier/' + css + '.css')))
}
for (const path of ['', '/collection.js', '/examples', '/package.json']) {
  await assert.rejects(import('@tonewright/atelier' + path), { code: 'ERR_PACKAGE_PATH_NOT_EXPORTED' })
}
