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

// Samples are normalized by the host. A value of one is the top of the trace.
function tracePath(samples, last) {
  if (samples.length !== last + 1) throw RangeError('Expected one sample per frame')
  const points = []
  for (let i = 0; i <= last; i++) {
    const value = samples[i]
    if (!Number.isFinite(value) || value < 0 || value > 1) throw RangeError('Expected samples between zero and one')
    points.push((i ? 'L' : 'M') + (1000 * i / last).toFixed(2) + ' ' + (100 - value * 100).toFixed(2))
  }
  return points.join('')
}

function bindTimeline(root, { samples, rate, messages, read, seek, clock = animationClock(), running }) {
  const doc = root.ownerDocument
  const last = samples.length - 1
  const lifetime = new AbortController()
  const listen = (node, type, fn) => node.addEventListener(type, fn, { signal: lifetime.signal })
  let active = false
  let values = Array.from(samples)
  const transport = createTransport({
    last, rate, clock, read,
    seek(frame) { seek(frame); render() },
    running(playing) {
      active = playing
      playLabel()
      running?.(playing)
    }
  })
  function current() {
    const frame = read()
    if (!Number.isSafeInteger(frame) || frame < 0 || frame > last) throw RangeError('Expected a frame within the timeline')
    return frame
  }
  current()
  const path = tracePath(values, last)
  root.innerHTML = `<div class="at-playback">
    <div class="at-steps" dir="ltr"></div>
    <span class="at-frame" aria-live="off"></span>
    <span class="at-step-status" role="status"></span>
  </div>
  <div class="at-trace">
    <div class="at-trace-label"><strong></strong><span></span></div>
    <div class="at-track" dir="ltr">
      <div class="at-plot" aria-hidden="true">
        <svg viewBox="0 0 1000 100" preserveAspectRatio="none">
          <path fill="currentColor" fill-opacity=".09"/>
          <path fill="none" stroke="currentColor" stroke-width="2" vector-effect="non-scaling-stroke"/>
        </svg>
        <i></i>
      </div>
      <input type="range" dir="ltr" min="0" step="1">
    </div>
    <div class="at-ticks" dir="ltr" aria-hidden="true"></div>
  </div>`
  const one = selector => root.querySelector(selector)
  const slider = one('input')
  slider.max = last
  const plot = one('.at-plot')
  function draw(d) {
    const [area, line] = plot.querySelectorAll('path')
    area.setAttribute('d', d + 'L1000 100H0Z')
    line.setAttribute('d', d)
  }
  draw(path)
  function action(d, click) {
    const button = doc.createElement('button')
    button.type = 'button'
    button.className = 'at-button at-quiet at-icon'
    button.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' + d + '"/></svg>'
    one('.at-steps').append(button)
    listen(button, 'click', click)
    return button
  }
  function step(delta) {
    transport.move(current() + delta)
    one('.at-step-status').textContent = slider.getAttribute('aria-valuetext')
  }
  const back = action('M6 5V19M18 5L8 12L18 19Z', () => step(-1))
  const play = action('', transport.toggle)
  const forward = action('M18 5V19M6 5L16 12L6 19Z', () => step(1))
  function label(button, name) {
    button.setAttribute('aria-label', name)
    button.title = name
  }
  function playLabel() {
    label(play, active ? messages.pause : messages.play)
    play.querySelector('path').setAttribute('d', active ? 'M8 5V19M16 5V19' : 'M6 4L19 12L6 20Z')
  }
  function render() {
    const frame = current()
    slider.value = frame
    one('.at-step-status').textContent = ''
    const text = messages.frame(frame, last)
    slider.setAttribute('aria-valuetext', messages.describe?.(frame, last) ?? text)
    one('.at-frame').textContent = text
    plot.style.setProperty('--at-progress', frame / last * 100 + '%')
    plot.style.setProperty('--at-level', (1 - values[frame]) * 100 + '%')
    const focused = doc.activeElement
    back.disabled = frame === 0
    forward.disabled = frame === last
    if ((focused === back || focused === forward) && focused.disabled) play.focus()
  }
  function translate(copy) {
    messages = copy
    label(back, copy.previous)
    label(forward, copy.next)
    playLabel()
    slider.setAttribute('aria-label', copy.label)
    one('.at-trace-label strong').textContent = copy.label
    one('.at-trace-label span').textContent = copy.rate(rate)
    const ticks = one('.at-ticks')
    ticks.replaceChildren()
    for (let i = 0; i <= 4; i++) {
      const tick = doc.createElement('bdi')
      tick.textContent = copy.time(last / rate * i / 4)
      ticks.append(tick)
    }
    render()
  }
  translate(messages)
  listen(slider, 'pointerdown', transport.pause)
  listen(slider, 'input', () => transport.move(slider.valueAsNumber))
  listen(root, 'keydown', event => {
    if (event.key === 'Escape' && !event.isComposing && active) {
      event.preventDefault()
      transport.pause()
    }
  })
  listen(doc.defaultView, 'blur', transport.pause)
  listen(doc, 'visibilitychange', () => { if (doc.hidden) transport.pause() })
  return {
    pause: transport.pause, move: transport.move, translate,
    refresh() { transport.pause(); render() },
    setTrace(samples) {
      const next = Array.from(samples)
      draw(tracePath(next, last))
      values = next
      render()
    },
    destroy() {
      if (lifetime.signal.aborted) return
      lifetime.abort()
      transport.pause()
      root.replaceChildren()
    }
  }
}

// A click latches the reference. Holding B within the editing area is temporary.
function bindComparison(button, { scope, change }) {
  if (button.type !== 'button' || !scope.contains(button)) throw TypeError('Expected a comparison button in its scope')
  const doc = button.ownerDocument
  const lifetime = new AbortController()
  const { signal } = lifetime
  let mode = 'working'
  function show(next) {
    if (mode === next) return
    mode = next
    button.setAttribute('aria-pressed', mode !== 'working')
    change(mode !== 'working')
  }
  const restore = () => show('working')
  const release = () => { if (mode === 'held') restore() }
  button.setAttribute('aria-pressed', 'false')
  button.addEventListener('click', () => show(mode === 'working' ? 'fixed' : 'working'), { signal })
  scope.addEventListener('keydown', event => {
    if (event.defaultPrevented || event.isComposing || event.repeat) return
    if (event.key === 'Escape' && mode !== 'working') {
      event.preventDefault()
      restore()
      return
    }
    if (event.ctrlKey || event.metaKey || event.altKey || event.key.toLowerCase() !== 'b') return release()
    if (event.target.isContentEditable || event.target.closest('input:not([type=range]), textarea, select')) return
    if (mode === 'working' && !button.matches(':disabled') && button.getClientRects().length) show('held')
  }, { signal })
  doc.defaultView.addEventListener('keyup', e => { if (e.key.toLowerCase() === 'b') release() }, { signal })
  doc.defaultView.addEventListener('blur', release, { signal })
  doc.addEventListener('pointerdown', release, { capture: true, signal })
  doc.addEventListener('visibilitychange', () => { if (doc.hidden) release() }, { signal })
  scope.addEventListener('focusout', event => { if (!scope.contains(event.relatedTarget)) release() }, { signal })
  return {
    restore,
    destroy() {
      if (signal.aborted) return
      lifetime.abort()
      restore()
      button.removeAttribute('aria-pressed')
    }
  }
}

if (typeof module !== 'undefined') module.exports = { createTransport, tracePath }
