// SPDX-License-Identifier: GPL-3.0-or-later
// Native controls own bounds, stepping, direction and keyboard semantics.
// The host owns the selection, accepted value, asynchronous results and history.
function precisionGesture({ preview, commit, cancel }) {
  let active = false
  function finish(callback) {
    if (!active) return
    active = false
    callback()
  }
  return {
    preview(value) {
      if (!Number.isFinite(value)) throw RangeError('Expected a finite value')
      active = true
      preview(value)
    },
    commit: () => finish(commit),
    cancel: () => finish(cancel),
    active: () => active
  }
}

function bindPrecisionRange(range, host) {
  const gesture = precisionGesture(host)
  const controller = new AbortController()
  const listen = (element, type, fn) => element.addEventListener(type, fn, { signal: controller.signal })
  const keys = new Set(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End','PageUp','PageDown'])
  const held = new Set()
  let pointer = null
  let suppressed = false

  // Native ranges can continue to emit input after Escape until release.
  function abort() {
    suppressed = true
    gesture.cancel()
    range.value = host.read()
  }
  function interrupt() {
    if (pointer !== null || held.size || gesture.active()) abort()
    pointer = null
    held.clear()
  }
  listen(range, 'pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return
    if (held.size) interrupt()
    pointer = e.pointerId
    suppressed = false
  })
  listen(window, 'pointerup', e => {
    if (pointer !== e.pointerId) return
    pointer = null
    suppressed = false
    gesture.commit()
  })
  listen(window, 'pointercancel', e => {
    if (pointer === e.pointerId) interrupt()
  })
  listen(range, 'keydown', e => {
    if (e.key === 'Escape' && (gesture.active() || held.size || pointer !== null)) {
      e.preventDefault()
      e.stopPropagation()
      abort()
    } else if (keys.has(e.key)) {
      if (pointer !== null || (suppressed && (held.size || e.repeat))) {
        e.preventDefault()
        return
      }
      held.add(e.key)
      suppressed = false
    } else if (host.edit && (e.key === 'Enter' || e.key === 'F2') && !gesture.active()) {
      e.preventDefault()
      host.edit()
    }
  })
  listen(range, 'keyup', e => {
    if (held.delete(e.key) && !held.size) {
      gesture.commit()
      suppressed = false
    }
  })
  listen(range, 'input', () => {
    if (suppressed) range.value = host.read()
    else gesture.preview(range.valueAsNumber)
  })
  // Assistive technology may send input/change without any pointer or key event.
  listen(range, 'change', () => {
    if (suppressed) range.value = host.read()
    else if (!held.size && pointer === null) gesture.commit()
  })
  listen(range, 'focus', () => {
    if (pointer === null && !held.size) suppressed = false
  })
  listen(window, 'blur', interrupt)
  listen(range, 'blur', interrupt)
  return {
    cancel: interrupt,
    destroy() {
      interrupt()
      controller.abort()
    }
  }
}

function bindPrecisionField(field, host, { explicit = false, numbers } = {}) {
  const controller = new AbortController()
  let dirty = false
  const listen = (type, fn) => field.addEventListener(type, fn, { signal: controller.signal })

  function preview() {
    dirty = true
    const value = numbers ? numbers.read() : field.valueAsNumber
    if (!field.validity.valid || !Number.isFinite(value)) {
      field.setAttribute('aria-invalid', 'true')
      host.invalid()
      return false
    }
    field.removeAttribute('aria-invalid')
    host.preview(value)
    return true
  }
  function commit() {
    if (field.hasAttribute('aria-invalid')) return false
    if (dirty || explicit) {
      dirty = false
      host.commit()
    }
    return true
  }
  function cancel() {
    dirty = false
    field.removeAttribute('aria-invalid')
    host.cancel()
  }
  listen('input', e => { if (!e.isComposing) preview() })
  listen('compositionend', preview)
  listen('keydown', e => {
    if (e.defaultPrevented || e.isComposing || (e.key !== 'Escape' && e.key !== 'Enter')) return
    // A surrounding dialog owns Escape when there is no inline draft.
    if (!explicit && !dirty && e.key === 'Escape') return
    e.preventDefault()
    e.stopPropagation()
    if (e.key === 'Escape') cancel()
    else commit()
  })
  if (!explicit) listen('blur', () => {
    if (!commit()) {
      dirty = false
      field.removeAttribute('aria-invalid')
      host.discard()
    }
  })
  return {
    commit, cancel,
    editing: () => dirty,
    step(direction) {
      if (numbers) numbers.step(direction)
      else if (direction > 0) field.stepUp()
      else field.stepDown()
      if (preview() && !explicit) commit()
    },
    destroy() {
      controller.abort()
      if (dirty) cancel()
    }
  }
}

// Compose the native controls around one accepted reading. The host can
// reject a commit by retaining its previous value. Async edits use the
// individual bindings so the host can manage pending and stale results.
function bindPrecisionRow(root, host) {
  const field = root.querySelector('input[type=number]')
  const range = root.querySelector('input[type=range]')
  const down = root.querySelector('button[data-step="-1"]')
  const up = root.querySelector('button[data-step="1"]')
  const status = root.querySelector('[role=status]')
  if (!field || !range || !down || !up || !status) throw TypeError('Incomplete precision row')

  const min = Number(field.min)
  const max = Number(field.max)
  const step = Number(field.step)
  if (!field.min || !field.max || ![min, max, step].every(Number.isFinite) || min >= max || step <= 0) {
    throw RangeError('Expected finite ordered bounds and a positive step')
  }
  for (const key of ['min', 'max', 'step']) range[key] = field[key]
  range.valueAsNumber = max
  if (range.valueAsNumber !== max) throw RangeError('Maximum must fall on a step')
  function accepted() {
    const value = host.read()
    if (!Number.isFinite(value)) throw RangeError('Expected a finite reading')
    range.valueAsNumber = value
    if (range.valueAsNumber !== value) throw RangeError('Reading outside the available steps')
    return value
  }
  let original = accepted()
  const lifetime = new AbortController()
  const numbers = host.entry && localNumber(field, host.entry, lifetime.signal)
  function render(value, state, keepDraft = false) {
    if (numbers) numbers.write(value, keepDraft)
    else if (!keepDraft) field.valueAsNumber = value
    range.valueAsNumber = value
    range.setAttribute('aria-valuetext', host.format(value))
    range.style.setProperty('--at-progress', 100 * (value - min) / (max - min) + '%')
    down.setAttribute('aria-disabled', String(value <= min))
    up.setAttribute('aria-disabled', String(value >= max))
    root.dataset.state = state
    const text = host.describe(state, original)
    if (status.textContent !== text) status.textContent = text
  }
  function restore(state) {
    host.preview(original)
    render(original, state, state === 'invalid')
  }
  function commit() {
    const value = range.valueAsNumber
    if (value !== original) host.commit(value)
    original = accepted()
    if (original !== value) restore('rejected')
    else render(original, 'ready')
  }
  const cancel = () => restore('ready')
  const entry = bindPrecisionField(field, {
    preview(value) { host.preview(value); render(value, 'preview', true) },
    invalid() { restore('invalid') },
    discard: cancel, cancel, commit
  }, { numbers })
  const slider = bindPrecisionRange(range, {
    read: () => original,
    preview(value) { host.preview(value); render(value, 'preview') },
    edit() { field.focus(); field.select() },
    cancel, commit
  })
  function stepOnce(event) {
    const button = event.currentTarget
    if (button.getAttribute('aria-disabled') === 'true') return
    entry.step(Number(button.dataset.step))
  }
  for (const button of [down, up]) button.addEventListener('click', stepOnce)
  render(original, 'ready')
  return {
    refresh() {
      original = accepted()
      slider.cancel()
      if (entry.editing()) entry.cancel()
      render(original, 'ready')
    },
    destroy() {
      for (const button of [down, up]) button.removeEventListener('click', stepOnce)
      slider.destroy()
      entry.destroy()
      lifetime.abort()
    }
  }
}

if (typeof module !== 'undefined') module.exports = { precisionGesture }
