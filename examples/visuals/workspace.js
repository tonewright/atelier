// SPDX-License-Identifier: GPL-3.0-or-later
// Reference and bookmarks belong to this example, separate from numeric undo.
function snapshot({ color, amplitude, period, damping, inlays }) {
  return Object.freeze({ color, amplitude, period, damping, inlays })
}

function createWorkspace(model, { paint, render, visit, trace }) {
  const original = snapshot(model)
  let reference = original
  let peeking = false
  let returnFocus
  const marks = new Set()
  const enabled = () => model.mode !== 'study'
  const inMotion = () => enabled() && model.scene === 'Physics'
  const play = one('#play')
  const scrub = one('#scrub')
  const transport = createTransport({
    last: Number(scrub.max), rate: 60, clock: animationClock(),
    read: () => model.frame,
    seek(frame) { model.frame = frame; trace() },
    running(active) {
      play.title = active ? 'Pause' : 'Play'
      play.setAttribute('aria-label', play.title)
      play.querySelector('path').setAttribute('d', active ? 'M7 3v14m6-14v14' : 'M5 3l11 7-11 7Z')
    }
  })

  function frameControls() {
    one('#back').disabled = model.frame === 0
    one('#forward').disabled = model.frame === Number(scrub.max)
    const marked = marks.has(model.frame)
    one('#mark').setAttribute('aria-pressed', marked)
    one('#mark').title = marked ? 'Remove bookmark' : 'Bookmark frame'
  }
  play.onclick = transport.toggle
  one('#back').onclick = () => transport.move(model.frame - 1)
  one('#forward').onclick = () => transport.move(model.frame + 1)
  one('#mark').onclick = () => {
    transport.pause()
    if (marks.has(model.frame)) marks.delete(model.frame)
    else marks.add(model.frame)
    frameControls()
  }

  function review() {
    const pair = (label, a, b) => stat(label, a === b ? b : a + ' → ' + b)
    const rows = ['amplitude', 'period', 'damping'].map(key => {
      const format = source => reading(key, userValue(key, source[key]))
      return pair(parameters[key].name, format(reference), format(model))
    }).join('')
    const pilot = model.mode === 'pilot'
    const changed = pilot ? difference(reference.inlays, model.inlays) : []
    const same = (a, b) => ['color','amplitude','period','damping'].every(k => a[k] === b[k]) &&
      (!pilot || !difference(a.inlays, b.inlays).length)
    const frames = [...marks].sort((a,b) => a-b).map(frame =>
      `<button data-frame="${frame}">Frame ${frame}</button>`).join('')
    return title('Frame ' + model.frame + ' · 60 Hz', 'Comparison') +
      pair('Deflection', signed(sampleAt(reference, model.frame)), signed(sampleAt(model, model.frame))) +
      '<div class="divider">' + pair('Finish', reference.color, model.color) + rows + '</div>' +
      (pilot ? stat('Inlays changed', changed.length) : '') +
      `<div class="thin referenceTools">
        <button id="pin" ${same(reference,model) ? 'disabled' : ''}>Set as reference</button>
        <button id="original" ${same(original,reference) ? 'disabled' : ''}>Use original</button>
      </div>
      <div class="thin eyebrow">Bookmarks</div>
      <div class="marks">${frames || '<p class="note">Bookmark a frame in Physics to return to it here.</p>'}</div>`
  }
  function reviewAction(target) {
    if (target.dataset.frame !== undefined) {
      model.frame = Number(target.dataset.frame)
      visit('Physics')
      scrub.focus()
    } else {
      const chosen = target.id === 'pin' ? snapshot(model) : original
      reference = model.mode === 'pilot' ? chosen : snapshot({ ...chosen, inlays: reference.inlays })
      render()
      one('.referenceTools button:enabled')?.focus()
      if (document.activeElement === document.body) one('#review').focus()
    }
  }

  function peek(active) {
    if (peeking === active) return
    peeking = active
    one('#peek').hidden = !active
    one('main').classList.toggle('peeking', active)
    paint()
  }
  function interrupt() {
    transport.pause()
    peek(false)
  }
  function clean(active) {
    const showing = !one('#restore').hidden
    if (active === showing) return
    interrupt()
    const destination = active ? one('#restore') : returnFocus
    returnFocus = active ? document.activeElement : null
    one('main').classList.toggle('uncluttered', active)
    one('#restore').hidden = !active
    if (destination?.isConnected && destination !== document.body) destination.focus()
    else one('nav [aria-current=true]').focus()
  }
  one('#clean').onclick = () => clean(true)
  one('#restore').onclick = () => clean(false)
  window.addEventListener('keydown', e => {
    if (!enabled() || e.defaultPrevented || e.isComposing || one('dialog[open]')) return
    const key = e.key.toLowerCase()
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return
    if (key === 'escape' && !one('#restore').hidden) clean(false)
    else if (key === 'escape' && model.scene === 'Review') one('#review').click()
    else if (key === 'escape') transport.pause()
    else if (e.target.matches('input:not([type=range]), textarea, select, [contenteditable]')) return
    else if (key === 'h') clean(one('#restore').hidden)
    else if (key === 'b' && one('#restore').hidden && ['Physics','Materials','Studio'].includes(model.scene)) {
      transport.pause()
      peek(true)
    }
  })
  window.addEventListener('keyup', e => { if (e.key.toLowerCase() === 'b') peek(false) })
  window.addEventListener('blur', interrupt)
  document.addEventListener('visibilitychange', () => { if (document.hidden) interrupt() })
  function beforeAction(e) {
    if (!enabled()) return
    peek(false)
    if (!play.contains(e.target)) transport.pause()
  }
  document.addEventListener('pointerdown', beforeAction, true)
  document.addEventListener('click', beforeAction, true)
  document.addEventListener('keydown', e => {
    if (!enabled()) return
    // Restore the working picture before a slider can open its editor.
    if (e.key.toLowerCase() !== 'b') peek(false)
    if (e.target.matches('aside *, #scrub') || e.ctrlKey || e.metaKey) transport.pause()
  }, true)

  function layout() {
    transport.pause()
    peeking = false
    one('#peek').hidden = one('#restore').hidden = true
    one('#edition').textContent = { study: 'Visual studies', workspace: 'Workspace', pilot: 'Editing pilot' }[model.mode]
    one('#clean').hidden = !enabled()
    one('#mode').value = model.mode
    one('#peak').hidden = enabled()
    one('#playback').hidden = one('#frameActions').hidden = !enabled()
    one('.transport').classList.toggle('withPlayback', enabled())
    one('#review').title = enabled() ? 'Compare changes and recall bookmarks' : ''
  }

  return {
    enabled, inMotion, layout, review, reviewAction, frameControls,
    working: () => peeking ? reference : model,
    reference: () => reference,
    stop: transport.pause,
    reset() { marks.clear(); reference = original }
  }
}

if (typeof module !== 'undefined') module.exports = { snapshot }
