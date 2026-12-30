// SPDX-License-Identifier: GPL-3.0-or-later
function colourHex(input) {
  if (typeof input !== 'string') return null
  const digits = input.trim().replace(/^#/, '')
  return /^[\da-f]{6}$/i.test(digits) ? '#' + digits.toUpperCase() : null
}

// Keep fractional coordinates between edits. Rounding them for display
// must not change a byte when the artist switches wells.
function toHSV(hex, previous = { h: 0, s: 0 }) {
  const [r, g, b] = hex.slice(1).match(/../g).map(pair => parseInt(pair, 16))
  const peak = Math.max(r, g, b)
  const span = peak - Math.min(r, g, b)
  let h = previous.h
  if (span) {
    const sector = peak === r ? (g - b) / span : peak === g ? 2 + (b - r) / span : 4 + (r - g) / span
    h = (sector * 60 + 360) % 360
  }
  return { h, s: peak ? 100 * span / peak : previous.s, v: 100 * peak / 255 }
}

function fromHSV({ h, s, v }) {
  const peak = v / 100
  const span = peak * s / 100
  const sector = h / 60
  const middle = span * (1 - Math.abs(sector % 2 - 1))
  const channels = [
    [span, middle, 0], [middle, span, 0], [0, span, middle],
    [0, middle, span], [middle, 0, span], [span, 0, middle]
  ][Math.floor(sector) % 6]
  return '#' + channels.map(n => Math.round((peak - span + n) * 255).toString(16).padStart(2, '0')).join('').toUpperCase()
}

let nextColourStatus = 0

function bindColourPicker(root, { wells, palette, messages, read, preview, commit, entry }) {
  const doc = root.ownerDocument
  const colour = value => {
    const hex = colourHex(value)
    if (!hex) throw RangeError('Expected six sRGB digits')
    return hex
  }
  const colours = palette.map(colour)
  if (!wells.length || wells.some(id => !id) || new Set(wells).size !== wells.length) {
    throw RangeError('Expected distinct, nonempty well IDs')
  }
  if (!colours.length || new Set(colours).size !== colours.length) throw RangeError('Expected distinct swatches')
  const saved = new Map(wells.map(id => [id, colour(read(id))]))
  const lifetime = new AbortController()
  const listen = (node, type, fn) => node.addEventListener(type, fn, { signal: lifetime.signal })
  root.innerHTML = `<div class="at-wells"></div>
    <div class="at-plane" aria-hidden="true"><i></i></div>
    <input class="at-hue" type="range" min="0" max="360" step="1" dir="ltr">
    <div class="at-channels">
      <label><span></span><input type="text" spellcheck="false" autocomplete="off" dir="ltr"></label>
      <label><span></span><input type="number" min="0" max="100" step="1" dir="ltr" required></label>
      <label><span></span><input type="number" min="0" max="100" step="1" dir="ltr" required></label>
    </div>
    <div class="at-swatches" role="group"></div>
    <div class="at-colour-reading" role="status"></div>
    <div class="at-colour-actions">
      <button type="button" class="at-button at-quiet"></button>
      <button type="button" class="at-button at-primary"></button>
    </div>`
  const one = selector => root.querySelector(selector)
  const plane = one('.at-plane')
  const hue = one('.at-hue')
  const fields = [...root.querySelectorAll('.at-channels input')]
  const [hex, saturation, brightness] = fields
  const numbers = new Map()
  if (entry) {
    for (const field of [saturation, brightness]) numbers.set(field, localNumber(field, entry, lifetime.signal))
  }
  const status = one('[role=status]')
  let statusId
  do { statusId = 'at-colour-status-' + ++nextColourStatus } while (doc.getElementById(statusId))
  status.id = statusId
  const [cancelButton, apply] = root.querySelectorAll('.at-colour-actions button')
  const buttons = new Map()
  const swatches = new Map()
  let target = wells[0]
  let draft = saved.get(target)
  let hsv = toHSV(draft)
  let invalid
  let rejected = false
  let pointer
  let huePointer
  let cancelledHue = false

  function buttonIn(selector) {
    const button = doc.createElement('button')
    button.type = 'button'
    one(selector).append(button)
    return button
  }
  for (const id of wells) {
    const button = buttonIn('.at-wells')
    button.innerHTML = '<i aria-hidden="true"></i><span></span><bdi dir="ltr"></bdi>'
    buttons.set(id, button)
    listen(button, 'click', () => {
      if (id === target || pending()) return
      target = id
      reset()
    })
  }
  for (const value of colours) {
    const button = buttonIn('.at-swatches')
    button.style.setProperty('--at-ink', value)
    swatches.set(value, button)
    listen(button, 'click', () => choose(value))
  }

  function pending() { return !!invalid || draft !== saved.get(target) }
  function reading(value) {
    const code = root.matches(':dir(rtl)') ? '\u2066' + value + '\u2069' : value
    const name = messages.name(value)
    return messages.reading ? messages.reading(name, code) : name + ' ' + code
  }
  function render(editing) {
    for (const [id, button] of buttons) {
      const current = saved.get(id)
      button.disabled = id !== target && pending()
      button.setAttribute('aria-pressed', id === target)
      const code = button.querySelector('bdi')
      if (code.textContent !== current) {
        button.style.setProperty('--at-ink', current)
        code.textContent = current
      }
    }
    for (const [value, button] of swatches) button.setAttribute('aria-pressed', value === draft)
    plane.style.setProperty('--at-hue', hsv.h + 'deg')
    plane.style.setProperty('--at-x', hsv.s + '%')
    plane.style.setProperty('--at-y', (100 - hsv.v) + '%')
    plane.style.setProperty('--at-ink', draft)
    hue.value = Math.round(hsv.h)
    hue.setAttribute('aria-valuetext', messages.degrees?.(hue.valueAsNumber) ?? hue.value + '°')
    const values = [draft, Math.round(hsv.s), Math.round(hsv.v)]
    fields.forEach((field, i) => {
      if (numbers.has(field)) numbers.get(field).write(values[i], field === editing)
      else if (field !== editing) field.value = values[i]
      if (field === invalid) {
        field.setAttribute('aria-invalid', 'true')
        field.setAttribute('aria-describedby', status.id)
      } else {
        field.removeAttribute('aria-invalid')
        field.removeAttribute('aria-describedby')
      }
    })
    apply.disabled = !!invalid || !pending()
    cancelButton.disabled = !pending()
    const value = reading(draft)
    const description = invalid ? (invalid === hex ? messages.invalidHex : messages.invalidPercent)
      : rejected ? messages.rejected(value) : pending() ? messages.preview(value) : value
    status.dataset.error = !!invalid || rejected
    if (status.textContent !== description) status.textContent = description
  }

  function translate(labels) {
    messages = labels
    hue.setAttribute('aria-label', labels.hue)
    for (const [id, button] of buttons) button.querySelector('span').textContent = labels.well(id)
    const names = [labels.hex, labels.saturation, labels.brightness]
    fields.forEach((field, i) => { field.previousElementSibling.textContent = names[i] })
    one('.at-swatches').setAttribute('aria-label', labels.palette)
    for (const [value, button] of swatches) {
      button.title = reading(value)
      button.setAttribute('aria-label', reading(value))
    }
    apply.textContent = labels.apply
    cancelButton.textContent = labels.cancel
    render(invalid)
  }
  function reset() {
    draft = saved.get(target)
    invalid = undefined
    rejected = false
    hsv = toHSV(draft)
    render()
  }
  function choose(value, editing) {
    if (value) hsv = toHSV(value, hsv)
    const next = value ?? fromHSV(hsv)
    if (draft !== next) preview(target, next)
    draft = next
    invalid = undefined
    rejected = false
    render(editing)
  }
  for (const field of fields) {
    function update() {
      const value = field === hex ? colourHex(field.value)
        : numbers.has(field) ? numbers.get(field).read() : field.valueAsNumber
      if (value === null || !field.validity.valid) {
        invalid = field
        render(field)
        return
      }
      if (field === hex) choose(value, field)
      else {
        hsv[field === saturation ? 's' : 'v'] = value
        choose(null, field)
      }
    }
    listen(field, 'input', event => { if (!event.isComposing) update() })
    listen(field, 'compositionend', update)
  }
  // A native range can still emit input after Escape until the pointer lifts.
  listen(hue, 'pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || hue.matches(':disabled')) return
    huePointer = event.pointerId
    cancelledHue = false
  })
  listen(doc.defaultView, 'pointerup', event => {
    if (huePointer === event.pointerId) {
      huePointer = undefined
      cancelledHue = false
    }
  })
  listen(doc.defaultView, 'pointercancel', event => {
    if (huePointer === event.pointerId) {
      cancel()
      huePointer = undefined
      cancelledHue = false
    }
  })
  listen(hue, 'keydown', () => { cancelledHue = false })
  listen(hue, 'input', () => {
    if (cancelledHue) {
      hue.value = Math.round(hsv.h)
      return
    }
    hsv.h = hue.valueAsNumber
    choose()
  })
  function position(event) {
    const rect = plane.getBoundingClientRect()
    const percent = n => Math.round(Math.max(0, Math.min(1, n)) * 100)
    hsv.s = percent((event.clientX - rect.left) / rect.width)
    hsv.v = percent((rect.bottom - event.clientY) / rect.height)
    choose()
  }
  function release() {
    if (huePointer !== undefined) {
      cancelledHue = true
    }
    if (pointer === undefined) return
    const id = pointer
    pointer = undefined
    if (plane.hasPointerCapture(id)) plane.releasePointerCapture(id)
  }
  listen(plane, 'pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || hue.matches(':disabled')) return
    event.preventDefault()
    hue.focus({ preventScroll: true })
    pointer = event.pointerId
    plane.setPointerCapture(pointer)
    position(event)
  })
  listen(plane, 'pointermove', event => { if (pointer === event.pointerId) position(event) })
  listen(plane, 'pointerup', event => { if (pointer === event.pointerId) release() })
  function cancel() {
    release()
    if (draft !== saved.get(target)) preview(target, saved.get(target))
    reset()
  }
  const interrupt = event => { if (pointer === event.pointerId) cancel() }
  listen(plane, 'lostpointercapture', interrupt)
  listen(plane, 'pointercancel', interrupt)
  const dragging = () => pointer !== undefined || huePointer !== undefined
  listen(doc.defaultView, 'blur', () => { if (dragging()) cancel() })
  function focusWell() {
    const well = buttons.get(target)
    well.focus({ preventScroll: true })
    well.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' })
  }
  function finish() {
    if (invalid || !pending()) return
    release()
    const requested = draft
    commit(target, requested)
    saved.set(target, colour(read(target)))
    if (saved.get(target) !== requested) {
      cancel()
      rejected = true
      render()
    } else reset()
    focusWell()
  }
  listen(apply, 'click', finish)
  listen(cancelButton, 'click', () => { cancel(); focusWell() })
  listen(root, 'keydown', event => {
    if (event.isComposing) return
    if (event.key === 'Escape' && (pending() || dragging())) {
      event.preventDefault()
      event.stopPropagation()
      cancel()
      focusWell()
    } else if (event.key === 'Enter' && fields.includes(event.target)) {
      event.preventDefault()
      finish()
    }
  })
  translate(messages)
  return {
    cancel, translate,
    destroy() {
      if (lifetime.signal.aborted) return
      lifetime.abort()
      cancel()
      root.replaceChildren()
    }
  }
}

if (typeof module !== 'undefined') module.exports = { colourHex, toHSV, fromHSV }
