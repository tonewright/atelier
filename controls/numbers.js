// SPDX-License-Identifier: GPL-3.0-or-later
// Native number fields can drop a separator before the host sees the draft.
// Keep the full text for parsing and use a detached number for native step validation.
function localNumber(field, entry, signal) {
  const numeric = field.cloneNode(false)
  const attrs = ['type', 'inputmode', 'role', 'aria-valuemin', 'aria-valuemax', 'aria-valuenow', 'aria-valuetext']
  const before = attrs.map(key => field.getAttribute(key))
  field.type = 'text'
  field.inputMode = 'decimal'
  field.setAttribute('role', 'spinbutton')
  field.setAttribute('aria-valuemin', numeric.min)
  field.setAttribute('aria-valuemax', numeric.max)
  let current
  function write(value, editing = false) {
    current = value
    const text = entry.format(value)
    field.setAttribute('aria-valuenow', value)
    field.setAttribute('aria-valuetext', text)
    if (!editing) field.value = text
  }
  function read() {
    const value = entry.parse(field.value)
    if (!Number.isFinite(value)) return null
    numeric.valueAsNumber = value
    return numeric.validity.valid ? value : null
  }
  function step(direction) {
    numeric.valueAsNumber = read() ?? current
    if (direction > 0) numeric.stepUp()
    else numeric.stepDown()
    write(numeric.valueAsNumber)
  }
  field.addEventListener('keydown', e => {
    if (e.isComposing || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || field.readOnly) return
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return
    e.preventDefault()
    step(e.key === 'ArrowUp' ? 1 : -1)
    field.dispatchEvent(new Event('input', { bubbles: true }))
  }, { signal })
  signal.addEventListener('abort', () => {
    attrs.forEach((name, i) => {
      if (before[i] === null) field.removeAttribute(name)
      else field.setAttribute(name, before[i])
    })
    field.valueAsNumber = current
  }, { once: true })
  return { write, read, step }
}
