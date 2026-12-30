// SPDX-License-Identifier: GPL-3.0-or-later
// The host owns the playhead. Time is measured from Play, never from tick count.
function createTransport({ last, rate, read, seek, running, clock }) {
  if (!Number.isSafeInteger(last) || last < 1 || !Number.isFinite(rate) || rate <= 0) {
    throw RangeError('Expected a positive frame limit and sample rate')
  }
  let pending = null
  let generation = 0

  function pause() {
    generation++
    if (pending === null) return
    clock.cancel(pending)
    pending = null
    running(false)
  }
  function move(frame) {
    if (!Number.isSafeInteger(frame)) throw RangeError('Expected a frame number')
    pause()
    seek(Math.max(0, Math.min(last, frame)))
  }
  function play() {
    if (pending !== null) return
    if (read() === last) move(0)
    const startFrame = read()
    const startTime = clock.now()
    const ticket = ++generation
    function tick(now) {
      if (ticket !== generation) return
      const elapsed = Math.max(0, now - startTime)
      const frame = Math.min(last, startFrame + Math.floor(elapsed * rate / 1000))
      if (frame > read()) seek(frame)
      if (ticket !== generation) return
      if (frame === last) pause()
      else pending = clock.request(tick)
    }
    pending = clock.request(tick)
    running(true)
  }
  return { play, pause, move, toggle: () => pending === null ? play() : pause() }
}

function animationClock() {
  return {
    now: () => performance.now(),
    request: callback => requestAnimationFrame(callback),
    cancel: id => cancelAnimationFrame(id)
  }
}

if (typeof module !== 'undefined') module.exports = { createTransport }
