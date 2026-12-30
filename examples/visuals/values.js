// SPDX-License-Identifier: GPL-3.0-or-later
// Unit conversion and history belong to the example document.
const parameters = {
  tilt: { name: 'Tilt', min: -45, max: 45, step: 1, unit: '°', spoken: 'degrees' },
  amplitude: { name: 'Swing limit', min: 5, max: 36, step: 1, unit: '°', spoken: 'degrees' },
  period: { name: 'Period', min: 300, max: 1200, step: 50, unit: 'ms', spoken: 'milliseconds', scale: 1000 },
  damping: { name: 'Damping', min: 0, max: 4, step: .1, decimals: 1, unit: '/s', spoken: 'per second' },
  angle: { name: 'Key rotation', min: -90, max: 90, step: 1, unit: '°', spoken: 'degrees' }
}

function userValue(key, value) {
  const { scale = 1, decimals = 0 } = parameters[key]
  return Number((value * scale).toFixed(decimals))
}

function documentValue(key, value) {
  const { min, max, step, scale = 1 } = parameters[key]
  const ticks = (value - min) / step
  if (!Number.isFinite(value) || value < min || value > max || Math.abs(ticks - Math.round(ticks)) > 1e-8) {
    throw RangeError('Outside the parameter scale')
  }
  return value / scale
}

function reading(key, value) {
  const { unit, decimals = 0 } = parameters[key]
  const sign = value < 0 ? '−' : key === 'angle' && value > 0 ? '+' : ''
  const digits = Math.abs(value).toFixed(decimals)
  return sign + digits + (unit === '°' ? '' : ' ') + unit
}

function parameterHistory() {
  const past = [], future = []
  return {
    record(key, before, after) {
      if (before === after) return
      past.push({ key, before, after })
      future.length = 0
    },
    undo() {
      const record = past.pop()
      if (!record) return
      future.push(record)
      return { key: record.key, value: record.before }
    },
    redo() {
      const record = future.pop()
      if (!record) return
      past.push(record)
      return { key: record.key, value: record.after }
    },
    clear() { past.length = future.length = 0 },
    get previous() { return past.at(-1)?.key },
    get next() { return future.at(-1)?.key }
  }
}

function parameterRow(key, model) {
  const { name, min, max, step } = parameters[key]
  const value = userValue(key, model[key])
  return `<div class="value">
    <div class="space"><label for="${key}">${name}</label>
      <button type="button" class="reading" id="${key}Reading" aria-haspopup="dialog"></button>
    </div>
    <input id="${key}" type="range" min="${min}" max="${max}" step="${step}" value="${value}">
  </div>`
}

function bindInspector(model, history, paint) {
  const buttons = document.getElementById('history')
  const undo = document.getElementById('undoValue')
  const redo = document.getElementById('redoValue')
  const ranges = [...document.querySelectorAll('aside .value input')]
  const bindings = []
  let active
  let closing = false

  function update() {
    if (closing) return
    for (const range of ranges) {
      const key = range.id
      const value = userValue(key, model[key])
      const text = reading(key, value)
      range.value = value
      range.setAttribute('aria-valuetext', text)
      const open = document.getElementById(key + 'Reading')
      open.textContent = text
      open.setAttribute('aria-label', `Edit ${parameters[key].name}, ${text}`)
    }
    if (!history) return
    buttons.hidden = !history.previous && !history.next
    for (const [button, key, verb] of [[undo,history.previous,'Undo'],[redo,history.next,'Redo']]) {
      button.disabled = !key || !!active
      button.title = key ? verb + ' ' + parameters[key].name : verb
      button.setAttribute('aria-label', button.title)
    }
    paint()
  }

  function step(backwards) {
    if (!history || active) return
    const action = backwards ? history.undo() : history.redo()
    if (!action) return
    model[action.key] = action.value
    update()
    document.getElementById(action.key).focus()
  }

  function shortcut(e) {
    if (!history || active || e.defaultPrevented || document.querySelector('dialog[open], main.uncluttered')) return
    if (!(e.ctrlKey || e.metaKey) || e.altKey || e.key.toLowerCase() !== 'z') return
    if (e.target.matches('input:not([type=range]), textarea, select, [contenteditable]')) return
    e.preventDefault()
    step(!e.shiftKey)
  }

  for (const range of ranges) {
    const key = range.id
    const changes = {
      read: () => userValue(key, model[key]),
      preview(value) {
        if (active && active.key !== key) return
        active ??= { key, before: model[key] }
        model[key] = documentValue(key, value)
        update()
      },
      commit() {
        if (active?.key !== key) return
        history.record(key, active.before, model[key])
        active = null
        update()
      },
      cancel() {
        if (active?.key !== key) return
        model[key] = active.before
        active = null
        update()
      },
      edit() {
        if (!active) openEntry(key, changes, model.subject)
      }
    }
    document.getElementById(key + 'Reading').onclick = changes.edit
    bindings.push(bindPrecisionRange(range, changes))
  }
  undo.onclick = () => step(true)
  redo.onclick = () => step(false)
  window.addEventListener('keydown', shortcut)
  buttons.hidden = true
  update()
  return {
    update,
    destroy() {
      closing = true
      window.removeEventListener('keydown', shortcut)
      for (const binding of bindings) binding.destroy()
      if (document.getElementById('exact').open) document.getElementById('discard').click()
      undo.onclick = redo.onclick = null
    }
  }
}

function openEntry(key, changes, subject) {
  const dialog = document.getElementById('exact')
  const field = dialog.querySelector('input')
  const { name, min, max, step, unit, spoken } = parameters[key]
  const original = changes.read()
  const message = document.getElementById('entryMessage')
  const apply = document.getElementById('accept')
  const down = document.getElementById('decrease')
  const up = document.getElementById('increase')
  document.getElementById('entryTitle').textContent = subject || name
  document.getElementById('entryUnit').textContent = unit
  document.getElementById('entryOriginal').textContent = reading(key, original)
  field.setAttribute('aria-label', name + ' in ' + spoken)
  Object.assign(field, { min, max, step, value: original })
  field.removeAttribute('aria-invalid')

  function status(invalid = false) {
    message.textContent = invalid
      ? `Enter ${min} to ${max} in steps of ${step}.`
      : `${reading(key, min)} to ${reading(key, max)} · Step ${step}`
    message.classList.toggle('error', invalid)
    apply.disabled = invalid
    down.disabled = invalid || field.valueAsNumber <= min
    up.disabled = invalid || field.valueAsNumber >= max
  }

  function finish() {
    entry.destroy()
    dialog.close()
  }
  const entry = bindPrecisionField(field, {
    preview(value) { changes.preview(value); status() },
    invalid() { changes.cancel(); status(true) },
    commit() { changes.commit(); finish() },
    cancel() { changes.cancel(); finish() }
  }, { explicit: true })
  down.onclick = () => entry.step(-1)
  up.onclick = () => entry.step(1)
  document.getElementById('discard').onclick = entry.cancel
  dialog.oncancel = e => { e.preventDefault(); entry.cancel() }
  dialog.querySelector('form').onsubmit = e => { e.preventDefault(); entry.commit() }
  status()
  dialog.showModal()
  field.focus()
  field.select()
}

if (typeof module !== 'undefined') module.exports = { parameters, userValue, documentValue, reading, parameterHistory }
