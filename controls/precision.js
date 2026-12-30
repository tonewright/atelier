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

function bindPrecisionField(field, host, { explicit = false } = {}) {
  const controller = new AbortController()
  let dirty = false
  const listen = (type, fn) => field.addEventListener(type, fn, { signal: controller.signal })

  function preview() {
    dirty = true
    if (!field.validity.valid || !Number.isFinite(field.valueAsNumber)) {
      field.setAttribute('aria-invalid', 'true')
      host.invalid()
      return false
    }
    field.removeAttribute('aria-invalid')
    host.preview(field.valueAsNumber)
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
    if (e.isComposing || (e.key !== 'Escape' && e.key !== 'Enter')) return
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
      if (direction > 0) field.stepUp()
      else field.stepDown()
      if (preview() && !explicit) commit()
    },
    destroy() {
      controller.abort()
      if (dirty) cancel()
    }
  }
}

if (typeof module !== 'undefined') module.exports = { precisionGesture }
