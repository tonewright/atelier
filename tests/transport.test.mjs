// SPDX-License-Identifier: GPL-3.0-or-later
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createTransport, tracePath } from '../controls/time.js'
import { sampleAt } from '../examples/visuals/settings.js'
import { snapshot } from '../examples/visuals/workspace.js'

test('a trace covers the full time span and rejects missing or invalid samples', () => {
  assert.equal(tracePath([0, .5, 1], 2), 'M0.00 100.00L500.00 50.00L1000.00 0.00')
  for (const samples of [[0], [1, 2], [-.1, 1], [0, NaN], [Infinity, 0], [, 1]]) {
    assert.throws(() => tracePath(samples, 1), RangeError)
  }
  for (const [last, rate] of [[0, 60], [1.5, 60], [1, 0], [1, Infinity]]) {
    assert.throws(() => createTransport({ last, rate }), RangeError)
  }
})

function setup(frame) {
  const events = []
  const queued = new Map()
  let id = 0
  const clock = {
    now: () => 100,
    request(fn) { queued.set(id, fn); return id++ },
    cancel(key) { queued.delete(key) }
  }
  const player = createTransport({
    last: 120, rate: 60, read: () => frame, clock,
    seek(n) { frame = n; events.push(n) },
    running(active) { events.push(active ? 'play' : 'pause') }
  })
  function next() {
    assert.equal(queued.size, 1)
    const [key, fn] = queued.entries().next().value
    queued.delete(key)
    return fn
  }
  return { player, events, queued, next }
}

test('elapsed time advances the trace through skipped ticks and stops on its last sample', () => {
  const { player, events, next, queued } = setup(8)
  player.play()
  player.play()
  next()(99)
  next()(101)
  next()(600)
  next()(2600)
  assert.deepEqual(events, ['play', 38, 120, 'pause'])
  assert.equal(queued.size, 0)
  player.toggle()
  next()(200)
  player.toggle()
  assert.deepEqual(events.slice(-4), [0, 'play', 6, 'pause'])
  assert.equal(queued.size, 0)
})

test('old animation callbacks cannot replace a seek or advance a new playback', () => {
  const { player, events, next, queued } = setup(1)
  player.play()
  const late = next()
  player.move(27)
  player.play()
  late(2000)
  next()(200)
  player.pause()
  player.pause()
  assert.deepEqual(events, ['play', 'pause', 27, 'play', 33, 'pause'])
  assert.equal(queued.size, 0)
})

test('frame stepping respects both endpoints and rejects incomplete frame numbers', () => {
  const { player, events } = setup(0)
  player.move(-1)
  player.move(121)
  for (const n of [NaN, 1.5, '8', Infinity]) assert.throws(() => player.move(n), RangeError)
  assert.deepEqual(events, [0, 120])
})

test('a pinned finish and response stay independent of lighting, frame and subsequent edits', () => {
  const work = { amplitude: 36, period: .6, damping: 0, color: 'Iris', frame: 9, light: 'Daylight' }
  const pinned = snapshot(work)
  work.period = 1.2
  work.frame = 27
  work.color = 'Amber'
  assert.equal(pinned.color, 'Iris')
  assert.equal(pinned.frame, undefined)
  assert.equal(pinned.light, undefined)
  assert.equal(sampleAt(pinned, work.frame), -36)
  assert.ok(sampleAt(work, work.frame) > 25)
})
