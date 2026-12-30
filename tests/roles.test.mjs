// SPDX-License-Identifier: GPL-3.0-or-later
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { resolve, source, stylesheet, contrast } from '../tools/roles.mjs'

test('JSON round trip preserves role values and exports only semantic CSS', () => {
  const restored = JSON.parse(JSON.stringify(source))
  assert.deepEqual(resolve(restored), resolve(source))
  assert.match(stylesheet(restored), /--state-selection: #d9c08a;/)
  assert.match(stylesheet(restored), /--size-label: 0.875rem;/)
  assert.doesNotMatch(stylesheet(restored), /--palette-/)
})

test('changing focus leaves selection and ornament alone', () => {
  const trial = structuredClone(source)
  trial.state.focus.$value = '{palette.rose}'
  const before = resolve(source)
  const after = resolve(trial)
  assert.deepEqual([...before.keys()].filter(k => before.get(k) !== after.get(k)), ['state.focus'])
})

for (const [name, value, reason] of [
  ['unresolved', '{palette.missing}', /Unknown reference/],
  ['recursive', '{state.focus}', /Circular reference/],
  ['wrong type', '{size.body}', /Type mismatch/],
  ['malformed', 'blue', /Malformed reference/],
  ['out of gamut', { colorSpace: 'srgb', components: [-1,0,0] }, /Invalid colour/]
]) test('rejects ' + name + ' colour', () => {
  const trial = structuredClone(source)
  trial.state.focus.$value = value
  assert.throws(() => stylesheet(trial), reason)
})

test('converts only supported units', () => {
  const trial = structuredClone(source)
  trial.size.title.$value.unit = 'pt'
  assert.throws(() => stylesheet(trial), /Invalid dimension/)
})

test('contrast uses relative luminance and evaluates the actual pairs', () => {
  assert.equal(contrast('#ffffff','#000000'), 21)
  assert.equal(contrast('#777777','#777777'), 1)
  assert.ok(Math.abs(contrast('#777777','#ffffff') - 4.478) < .001)
  const values = resolve(source)
  function check(fg, bg, minimum) {
    const ratio = contrast(values.get(fg), values.get(bg))
    assert.ok(ratio >= minimum, fg + ' on ' + bg + ' has ratio ' + ratio)
  }
  for (const bg of ['surface.canvas','surface.panel','surface.hover']) {
    for (const fg of ['text.main','text.quiet','state.selection','state.failure']) check(fg, bg, 4.5)
    for (const fg of ['state.focus','surface.border']) check(fg, bg, 3)
  }
  check('surface.border','surface.canvas',4.5)
  check('text.inverse','state.selection',4.5)
  check('state.edge','state.focus',3)
  check('state.edge','art.light',3)
  check('state.focus','art.dark',3)
})
