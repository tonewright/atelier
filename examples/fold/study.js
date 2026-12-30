// SPDX-License-Identifier: GPL-3.0-or-later
'use strict'

const byId = id => document.getElementById(id)
const angle = byId('range')
const field = byId('number')
const statusText = byId('status')
const response = byId('response')
const host = createEdit(30, render)
const ticks = Array.from({length: 120}, (_, i) =>
  `<path transform="rotate(${i*3})" d="M0 -274V${i%5 ? -270 : -261}"/>`).join('')

function draw(id, degrees) {
  const view = byId(id).querySelector('svg')
  const {dx, dy, strokes} = geometry(degrees, 64)
  const colour = id === 'working' ? 'var(--state-selection)' : 'var(--art-middle)'
  const vector = `M0 0L${dx} ${dy}`
  view.setAttribute('aria-label', (id === 'working' ? 'Working' : 'Reference') + ' fold, ' + degrees + ' degrees')
  view.innerHTML = `<defs>
    <linearGradient id="${id}-silk" x1="0" x2="1" y1="0" y2="0.35">
      <stop stop-color="var(--start)"/><stop offset=".35" stop-color="var(--middle)"/>
      <stop offset=".57" stop-color="var(--art-light)"/><stop offset="1" stop-color="var(--end)"/>
    </linearGradient></defs>
    <g class="dial" fill="none" stroke="var(--art-ornament)">
      <circle r="250" opacity=".65"/>${ticks}
    </g>
    <g stroke="url(#${id}-silk)" stroke-width="1.35" opacity=".87" fill="none">${strokes.join('')}</g>
    <g class="guide">
      <path d="M0 -130V250" stroke="var(--text-quiet)" stroke-dasharray="4 7"/>
      <path d="${vector}" stroke="var(--state-edge)" stroke-width="5"/>
      <path d="${vector}" stroke="${colour}" stroke-width="2.5"/>
      <circle r="9" stroke="var(--text-main)" stroke-width="3" fill="var(--state-edge)"/>
      <circle cx="${dx}" cy="${dy}" r="9" stroke="var(--state-edge)" stroke-width="3" fill="${colour}"/>
    </g>`
}

function render({value, confirmed, canUndo, canRedo, state, failed}) {
  const active = state === 'preview' || state === 'waiting'
  byId('undo').disabled = active || !canUndo
  byId('redo').disabled = active || !canRedo
  byId('cancel').hidden = !active
  byId('retry').hidden = state !== 'rejected'
  byId('reset').disabled = value === 30 && !active
  byId('minus').disabled = value === 0
  byId('plus').disabled = value === 90
  field.value = value
  field.removeAttribute('aria-invalid')
  angle.value = value
  angle.setAttribute('aria-valuetext', value + ' degrees')
  statusText.dataset.state = state
  statusText.textContent = {
    ready: value === 30 ? 'Matches the reference.' : `${value > 30 ? '+' : '−'}${Math.abs(value-30)}° from reference`,
    preview: `Previewing a change from ${confirmed}°.`,
    waiting: `Showing ${confirmed}°. Waiting for ${value}°.`,
    rejected: `The study rejected ${failed}°. Restored ${confirmed}°.`,
    cancelled: `Cancelled. Kept ${confirmed}°.`
  }[state]
  const pictured = state === 'waiting' ? confirmed : value
  byId('visibleAngle').textContent = pictured + '°'
  draw('working', pictured)
}

function commit() {
  const finish = host.submit()
  if (response.value === 'slow') setTimeout(() => finish(true), 2000)
  else if (response.value === 'reject') {
    response.value = 'instant'
    finish(false)
  } else finish(true)
}

function set(n) {
  host.preview(n)
  commit()
}

function cancelEdit() {
  if (dragging) suppressDrag = true
  direct = null
  host.cancel()
  angle.focus()
}

function enterValue() {
  if (!field.validity.valid) {
    field.setAttribute('aria-invalid', 'true')
    statusText.dataset.state = 'rejected'
    statusText.textContent = 'Enter a whole number from 0 to 90.'
    return
  }
  if (field.valueAsNumber !== host.read().value) set(field.valueAsNumber)
  else render(host.read())
}

field.addEventListener('change', enterValue)
field.addEventListener('keydown', e => {
  if (e.key === 'Enter') { e.preventDefault(); enterValue() }
})
let dragging = false
let suppressDrag = false
let direct = null
angle.onpointerdown = () => { dragging = true; suppressDrag = false }
angle.onpointercancel = () => { dragging = false; suppressDrag = true; host.cancel() }
window.addEventListener('pointerup', () => { dragging = false })
angle.onkeydown = e => { if (!dragging && e.key !== 'Escape') suppressDrag = false }
angle.oninput = () => {
  // Native range inputs keep sending events after Escape until the pointer lifts.
  if (suppressDrag) angle.value = host.read().value
  else host.preview(angle.valueAsNumber)
}
angle.onchange = () => {
  if (suppressDrag) angle.value = host.read().value
  else if (host.read().state === 'preview') commit()
}

const diagram = byId('working').querySelector('svg')
function point(e) {
  const local = new DOMPoint(e.clientX, e.clientY).matrixTransform(diagram.getScreenCTM().inverse())
  const degrees = Math.round(Math.atan2(local.x, local.y) * 180 / Math.PI)
  host.preview(Math.min(90, Math.max(0, degrees)))
}
diagram.onpointerdown = e => {
  if (e.button !== 0 || !e.isPrimary || direct !== null) return
  const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(diagram.getScreenCTM().inverse())
  if (p.x < -15 || p.y < -15) return
  direct = e.pointerId
  diagram.setPointerCapture(direct)
  point(e)
}
diagram.onpointermove = e => { if (e.pointerId === direct) point(e) }
diagram.onpointerup = e => {
  if (e.pointerId !== direct) return
  direct = null
  commit()
}
diagram.onlostpointercapture = e => {
  if (e.pointerId === direct) cancelEdit()
}
window.addEventListener('blur', () => { if (direct !== null || dragging) cancelEdit() })
byId('plus').onclick = () => set(host.read().value + 1)
byId('minus').onclick = () => set(host.read().value - 1)
byId('reset').onclick = () => set(30)
byId('undo').onclick = () => host.step()
byId('redo').onclick = () => host.step(true)
byId('cancel').onclick = cancelEdit
byId('retry').onclick = () => { set(host.read().failed); angle.focus() }

function changeView() {
  const pair = location.hash === '#compare'
  byId('reference').hidden = !pair
  byId('compare').setAttribute('aria-pressed', pair)
  byId('edit').setAttribute('aria-pressed', !pair)
  document.body.classList.toggle('paired', pair)
}
byId('edit').onclick = () => { location.hash = 'edit' }
byId('compare').onclick = () => { location.hash = 'compare' }
window.addEventListener('hashchange', changeView)
window.addEventListener('keydown', e => {
  if (e.key === 'Escape' && (dragging || e.target === field || ['preview','waiting'].includes(host.read().state))) {
    e.preventDefault()
    cancelEdit()
  }
  if (e.target !== field && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
    e.preventDefault()
    host.step(e.shiftKey)
  }
})
function display() {
  for (const id of ['type', 'density']) document.body.dataset[id] = byId(id).value
  for (const id of ['ornament','bright','guide']) document.body.classList.toggle(id + '-on', byId(id).checked)
  byId('title').textContent = byId('long').checked ? 'Seidenband mit asymmetrischer Außenfalte' : 'Ribbon'
}
for (const id of ['type','density','ornament','bright','guide','long']) byId(id).onchange = display
changeView()
display()
draw('reference', 30)
set(38)
