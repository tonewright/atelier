// SPDX-License-Identifier: GPL-3.0-or-later
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readings, parseReading } from '../showcase/region.js'

test('localized numbers round trip signed values independently of the storage unit', () => {
  for (const id of ['en', 'fr', 'ar']) {
    const { entry } = readings(id)
    for (const value of [-120, -0.5, 0, 0.125, 100, 120]) {
      assert.equal(entry.parse(entry.format(value)), value)
    }
    for (const invalid of ['', ' ', '-', '+', '..', '1,2.3', '6٫5٫0', '1 234', '15px', '0x10', '1e2']) {
      assert.equal(entry.parse(invalid), null)
    }
  }
  assert.equal(parseReading('−٣٫٥', 'ar'), -3.5)
  assert.equal(parseReading('6٫5', 'ar'), 6.5)
  assert.equal(parseReading('-3,5', 'fr'), -3.5)
  assert.equal(parseReading('3,5', 'en'), null)
})
