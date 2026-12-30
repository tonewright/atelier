// SPDX-License-Identifier: GPL-3.0-or-later
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { precisionGesture } from '../controls/precision.js'
import { documentValue, userValue, reading, parameters, parameterHistory } from '../examples/visuals/values.js'
import createEdit from '../examples/fold/edit.js'

test('one continuous gesture has one ending even after duplicate release or capture loss', () => {
  const events = []
  const gesture = precisionGesture({
    preview: n => events.push(n),
    commit: () => events.push('commit'),
    cancel: () => events.push('cancel')
  })
  gesture.commit()
  gesture.preview(12)
  gesture.preview(13)
  gesture.cancel()
  gesture.commit()
  gesture.preview(14)
  gesture.commit()
  gesture.cancel()
  assert.deepEqual(events, [12, 13, 'cancel', 14, 'commit'])
  assert.throws(() => gesture.preview(NaN), RangeError)
  assert.equal(gesture.active(), false)
})

test('all displayed ticks round trip to the host without changing units or signs', () => {
  for (const [key, { min, max, step }] of Object.entries(parameters)) {
    const count = Math.round((max - min) / step)
    for (let tick = 0; tick <= count; tick++) {
      const shown = Number((min + tick * step).toFixed(1))
      assert.equal(userValue(key, documentValue(key, shown)), shown)
    }
    for (const invalid of [min - step, min + step / 2, max + step, Infinity, NaN, '0']) {
      assert.throws(() => documentValue(key, invalid), RangeError)
    }
  }
  assert.equal(documentValue('period', 650), .65)
  assert.equal(reading('period', 650), '650 ms')
  assert.equal(reading('angle', -9), '−9°')
  assert.equal(reading('angle', -0), '0°')
  assert.equal(reading('damping', 1), '1.0 /s')
})

test('history returns the right target and preserves redo through a no-op', () => {
  const history = parameterHistory()
  history.record('amplitude', 20, 28)
  history.record('period', .6, .75)
  assert.deepEqual(history.undo(), { key: 'period', value: .6 })
  history.record('amplitude', 28, 28)
  assert.equal(history.next, 'period')
  assert.deepEqual(history.redo(), { key: 'period', value: .75 })
  history.undo()
  history.record('damping', 1.6, 2)
  assert.equal(history.next, undefined)
  assert.deepEqual(history.undo(), { key: 'damping', value: 1.6 })
  assert.deepEqual(history.undo(), { key: 'amplitude', value: 20 })
  assert.equal(history.undo(), undefined)
})

test('a late rejection cannot erase a newer draft or create an error on another target', () => {
  const a = createEdit(30, () => {})
  const b = createEdit(45, () => {})
  a.preview(32)
  const late = a.submit()
  a.preview(48)
  late(false)
  assert.equal(a.read().state, 'preview')
  assert.equal(a.read().value, 48)
  assert.equal(a.read().failed, undefined)
  a.cancel()
  b.preview(60)
  b.submit()(true)
  late(true)
  assert.equal(a.read().confirmed, 30)
  assert.equal(b.read().confirmed, 60)
})
