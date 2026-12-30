// SPDX-License-Identifier: GPL-3.0-or-later
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { colourHex, toHSV, fromHSV } from '../controls/colour.js'

test('the picker accepts only six sRGB digits with an optional leading hash', () => {
  assert.equal(colourHex('  faB01f '), '#FAB01F')
  assert.equal(colourHex('#000001'), '#000001')
  for (const bad of [null, 123456, '', '#abc', '##ffffff', '#112233ff', 'red', 'foo123', 'ab cd ef']) {
    assert.equal(colourHex(bad), null)
  }
})

test('the hue strip wraps through all six sectors', () => {
  const values = ['#FF0000', '#FFFF00', '#00FF00', '#00FFFF', '#0000FF', '#FF00FF', '#FF0000']
  values.forEach((value, i) => assert.equal(fromHSV({ h: i * 60, s: 100, v: 100 }), value))
  assert.equal(fromHSV({ h: 240, s: 50, v: 100 }), '#8080FF')
})

test('neutral colours keep the last hue and black retains the chosen saturation', () => {
  assert.deepEqual(toHSV('#000000', { h: 140, s: 62 }), { h: 140, s: 62, v: 0 })
  assert.deepEqual(toHSV('#FFFFFF', { h: 220, s: 80 }), { h: 220, s: 0, v: 100 })
  assert.deepEqual(toHSV('#00FF00'), { h: 120, s: 100, v: 100 })
})

test('the unrounded picker coordinates preserve exact bytes including channel boundaries', () => {
  const bytes = ['00', '01', '0F', '40', '7F', '80', 'BF', 'FE', 'FF']
  for (const r of bytes) for (const g of bytes) for (const b of bytes) {
    const hex = '#' + r + g + b
    assert.equal(fromHSV(toHSV(hex)), hex)
  }
})
