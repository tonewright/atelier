// SPDX-License-Identifier: GPL-3.0-or-later
function toolbarIndex(key, current, count, rtl) {
  if (!count) return -1
  if (key === 'Home') return 0
  if (key === 'End') return count - 1
  if (key !== 'ArrowLeft' && key !== 'ArrowRight') return -1
  const forward = (key === 'ArrowRight') !== rtl
  return (current + (forward ? 1 : -1) + count) % count
}

function bindToolbar(root) {
  const buttons = [...root.querySelectorAll(':scope > button')]
  if (root.getAttribute('role') !== 'toolbar' || !buttons.length) {
    throw TypeError('Expected a horizontal toolbar with direct button children')
  }
  const original = buttons.map(button => button.getAttribute('tabindex'))
  const enabled = () => buttons.filter(b => !b.hidden && !b.matches(':disabled'))
  let stop
  function select(button) {
    stop = button
    for (const item of buttons) item.tabIndex = item === stop ? 0 : -1
  }
  function refresh() {
    const choices = enabled()
    if (!choices.includes(stop)) select(choices[0])
  }
  function onFocus(event) {
    if (buttons.includes(event.target)) select(event.target)
  }
  function onKey(event) {
    if (event.isComposing || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    const choices = enabled()
    const index = choices.indexOf(event.target)
    if (index < 0) return
    const next = toolbarIndex(event.key, index, choices.length, root.matches(':dir(rtl)'))
    if (next < 0) return
    event.preventDefault()
    choices[next].focus()
  }
  const observer = new MutationObserver(refresh)
  observer.observe(root, { subtree: true, attributes: true, attributeFilter: ['disabled', 'hidden'] })
  root.addEventListener('focusin', onFocus)
  root.addEventListener('keydown', onKey)
  refresh()
  return {
    destroy() {
      observer.disconnect()
      root.removeEventListener('focusin', onFocus)
      root.removeEventListener('keydown', onKey)
      buttons.forEach((button, i) => {
        if (original[i] === null) button.removeAttribute('tabindex')
        else button.setAttribute('tabindex', original[i])
      })
    }
  }
}

// Align to the inspector edge. Prefer the side with room for the whole panel.
function surfacePosition(anchor, panel, viewport, rtl, modal) {
  const edge = 12
  const gap = 8
  const below = anchor.bottom + gap
  const above = anchor.top - gap - panel.height
  const fit = (start, end) => Math.max(edge, Math.min(start, end - edge))
  const top = modal ? (viewport.height - panel.height) / 2
    : below + panel.height + edge <= viewport.height || above < edge ? below : above
  return {
    left: fit(rtl ? anchor.left : anchor.right - panel.width, viewport.width - panel.width),
    top: fit(top, viewport.height - panel.height)
  }
}

// Native top-layer elements own modality, Escape, light dismissal and focus
// return. Keep a child dialog inside its popover so closing it reveals the parent.
function bindSurface(trigger, panel) {
  const doc = trigger.ownerDocument
  const view = doc.defaultView
  const modal = panel.localName === 'dialog'
  if (trigger.localName !== 'button' || trigger.type !== 'button' || !panel.id || doc.getElementById(panel.id) !== panel ||
      (modal ? panel.hasAttribute('popover') : panel.popover !== 'auto')) {
    throw TypeError('Expected a button and an identified auto popover or modal dialog')
  }
  const lifetime = new AbortController()
  const { signal } = lifetime
  let session
  const isOpen = () => modal ? panel.open : panel.matches(':popover-open')
  function close() {
    if (!isOpen()) return
    for (const dialog of panel.querySelectorAll('dialog[open]')) dialog.close()
    if (modal) panel.close()
    else panel.hidePopover()
  }
  function place() {
    if (!isOpen()) return
    const anchor = modal ? trigger.closest(':popover-open') ?? trigger : trigger
    const rect = anchor.getBoundingClientRect()
    const viewport = { width: doc.documentElement.clientWidth, height: doc.documentElement.clientHeight }
    if (!modal && !panel.querySelector('dialog[open]') &&
        (rect.bottom <= 0 || rect.top >= viewport.height || rect.right <= 0 || rect.left >= viewport.width)) {
      close()
      return
    }
    const pos = surfacePosition(rect, panel.getBoundingClientRect(), viewport, trigger.matches(':dir(rtl)'), modal)
    panel.style.setProperty('--at-left', pos.left + 'px')
    panel.style.setProperty('--at-top', pos.top + 'px')
  }
  function stop() {
    session?.abort()
    session = undefined
    panel.style.removeProperty('--at-left')
    panel.style.removeProperty('--at-top')
  }
  function track() {
    if (lifetime.signal.aborted || !isOpen() || session) return
    session = new AbortController()
    if (!modal) trigger.setAttribute('aria-expanded', 'true')
    const { signal: active } = session
    view.addEventListener('resize', place, { signal: active })
    doc.addEventListener('scroll', place, { capture: true, signal: active })
    const observer = new ResizeObserver(place)
    observer.observe(trigger)
    observer.observe(panel)
    active.addEventListener('abort', () => observer.disconnect())
    place()
  }
  if (modal) {
    trigger.addEventListener('click', () => {
      if (panel.open) return
      trigger.focus({ preventScroll: true })
      panel.showModal()
      track()
    }, { signal })
    panel.addEventListener('close', () => { if (!panel.open) stop() }, { signal })
  } else {
    doc.addEventListener('focusin', event => {
      if (event.target !== trigger && !panel.contains(event.target)) close()
    }, { signal })
    trigger.popoverTargetElement = panel
    trigger.setAttribute('aria-expanded', 'false')
    panel.addEventListener('beforetoggle', event => {
      if (event.newState === 'open') view.requestAnimationFrame(track)
      else {
        trigger.setAttribute('aria-expanded', 'false')
        stop()
      }
    }, { signal })
    panel.addEventListener('focusin', track, { signal })
    panel.addEventListener('toggle', track, { signal })
  }
  return {
    close,
    destroy() {
      if (signal.aborted) return
      close()
      stop()
      lifetime.abort()
      if (!modal) {
        trigger.removeAttribute('popovertarget')
        trigger.removeAttribute('aria-expanded')
      }
    }
  }
}

if (typeof module !== 'undefined') module.exports = { toolbarIndex, surfacePosition }
