// SPDX-License-Identifier: GPL-3.0-or-later
'use strict'

const one = selector => document.querySelector(selector)
const look = createLook(parts)
const draw = mountPreview(one('figure'))
const editor = [one('section'), one('aside')]
const statusText = one('#status')
const feedback = one('#feedback')
const readings = []
let detail = false
let original = false
let peek = false
let clean = false
let returnFocus
let gesture
const finish = () => look.draft[look.selected]
const collection = bindCollection(one('.collection'), {
  name: 'parts', items: parts, state: {}, read: () => look.selected,
  select(id) { look.select(id); render() }
})

function render() {
  const comparing = original || peek
  const source = comparing ? look.original : look.draft
  const value = source[look.selected]
  const count = look.count
  draw(source, detail)
  one('h2').textContent = parts.find(part => part.id === look.selected).label
  one('#colour').textContent = value.strength ? value.pigment : 'Untinted'
  for (const button of document.querySelectorAll('.swatches button')) {
    button.setAttribute('aria-pressed', !!value.strength && value.pigment === button.title)
  }
  for (const { key, range, field } of readings) {
    range.value = value[key]
    range.setAttribute('aria-valuetext', value[key] + '%')
    if (field !== document.activeElement) field.value = value[key]
  }
  for (const panel of editor) panel.inert = comparing || clean
  one('#original').setAttribute('aria-pressed', comparing)
  one('#working').setAttribute('aria-pressed', !comparing)
  one('#fit').setAttribute('aria-pressed', !detail)
  one('#detail').setAttribute('aria-pressed', detail)
  // A valid typed entry joins the draft on blur, before a button click.
  // A live range gesture can still be cancelled when it loses focus.
  const entry = one('#sliders input[type=number]:focus')
  const blocked = comparing || (entry ? !entry.validity.valid : !!gesture)
  one('#undo').disabled = blocked || !look.canUndo
  one('#discard').disabled = one('#apply').disabled = blocked || !count
  one('#reset').disabled = !value.strength && !value.tone
  one('#hint').textContent = gesture ? 'Was ' + gesture.before[gesture.key] + '%' : ''
  statusText.textContent = comparing ? 'Original' : gesture ? 'Preview' :
    count ? count + (count === 1 ? ' part pending' : ' parts pending') : 'No pending edits'
}

function change(value) {
  feedback.textContent = ''
  look.set(value)
  render()
}

for (const [name, colour] of Object.entries(pigments)) {
  const button = document.createElement('button')
  button.title = name
  button.setAttribute('aria-label', name)
  button.style.backgroundColor = colour
  button.onclick = () => change({ ...finish(), pigment: name, strength: finish().strength || 70 })
  one('.swatches').append(button)
}

function addParameter(key, label) {
  const [min, max] = limits[key]
  const row = document.createElement('div')
  row.innerHTML = `<div class="line"><label for="${key}">${label}</label>
    <span><input type="number" aria-describedby="feedback" aria-label="${label} in percent" min="${min}" max="${max}" required>%</span></div>
    <input type="range" min="${min}" max="${max}" id="${key}">`
  one('#sliders').append(row)
  const field = row.querySelector('input')
  const range = one('#' + key)
  readings.push({ key, range, field })
  function end(cancel, message = '') {
    if (cancel && gesture) look.set(gesture.before)
    gesture = null
    field.value = finish()[key]
    feedback.textContent = message
    render()
  }
  const host = {
    read: () => finish()[key],
    preview(value) {
      gesture ??= { key, before: finish() }
      change({ ...finish(), [key]: value })
    },
    commit: () => end(false),
    cancel: () => end(true),
    edit() { field.focus(); field.select() }
  }
  bindPrecisionRange(range, host)
  bindPrecisionField(field, {
    ...host,
    invalid() {
      if (gesture) look.set(gesture.before)
      render()
      feedback.textContent = `Enter a whole number from ${min} to ${max}.`
    },
    discard() { end(true, 'Invalid entry discarded.') }
  })
}
addParameter('strength', 'Tint strength')
addParameter('tone', 'Brightness')

function resolve(action) {
  look[action]()
  if (action === 'undo') collection.showSelected()
  feedback.textContent = ''
  render()
  one('#strength').focus()
}
for (const action of ['apply', 'discard', 'undo']) one('#' + action).onclick = () => resolve(action)
one('#reset').onclick = () => { change(neutral); one('#strength').focus() }
one('#original').onclick = () => { original = true; render() }
one('#working').onclick = () => { original = false; render() }
one('#fit').onclick = () => { detail = false; render() }
one('#detail').onclick = () => { detail = true; render() }
one('#display').onclick = () => one('dialog').showModal()
one('#close').onclick = () => one('dialog').close()
bindTooltip(one('#close'), one('#closeHint'))
one('#compact').onchange = e => { document.documentElement.dataset.density = e.target.checked ? 'compact' : 'regular' }
one('#solid').onchange = e => { document.documentElement.classList.toggle('solid', e.target.checked) }

function toggleTools() {
  if (!clean) returnFocus = document.activeElement
  clean = !clean
  document.body.classList.toggle('clean', clean)
  one('#clean').textContent = clean ? 'Show tools' : 'Clean view'
  render()
  if (clean || returnFocus === document.body) one('#clean').focus()
  else returnFocus.focus()
}
one('#clean').onclick = toggleTools

function stopPeek() {
  if (!peek) return
  peek = false
  render()
  returnFocus.focus()
}
window.addEventListener('keydown', e => {
  if (e.defaultPrevented || e.repeat || e.isComposing || e.ctrlKey || e.metaKey || e.altKey ||
      one('dialog').open || gesture || e.target.matches('input:not([type=range]), select')) return
  const key = e.key.toLowerCase()
  if (key !== 'b') stopPeek()
  if (key === 'h' || (clean && key === 'escape')) toggleTools()
  else if (key === 'escape' && original) one('#working').click()
  else if (key === 'b' && !clean && !original) {
    returnFocus = document.activeElement
    peek = true
    render()
  }
})
window.addEventListener('keyup', e => { if (e.key.toLowerCase() === 'b') stopPeek() })
window.addEventListener('blur', stopPeek)
document.addEventListener('pointerdown', stopPeek, true)
render()
