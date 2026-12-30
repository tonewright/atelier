// SPDX-License-Identifier: GPL-3.0-or-later
// Prefer the space above a trigger, then below it. Keep the text inside
// the viewport even when a translated label is wider than its trigger.
function hintPosition(anchor, hint, viewport) {
  const edge = 12
  const gap = 8
  const left = (anchor.left + anchor.right - hint.width) / 2
  const above = anchor.top - gap - hint.height
  const below = anchor.bottom + gap
  const top = above >= edge ? above : below
  const fit = (start, limit) => Math.max(edge, Math.min(start, limit - edge))
  return {
    left: fit(left, viewport.width - hint.width),
    top: fit(top, viewport.height - hint.height)
  }
}

const activeHints = new WeakMap()

// The host supplies the localized name, description and relationship.
// All keyboard activation and form behaviour belong to the native control.
function bindTooltip(trigger, hint) {
  const doc = trigger.ownerDocument
  const view = doc.defaultView
  const ids = trigger.getAttribute('aria-describedby')?.split(/\s+/)
  if (!hint.id || !ids?.includes(hint.id) || doc.getElementById(hint.id) !== hint ||
      hint.getAttribute('role') !== 'tooltip' || hint.getAttribute('popover') !== 'manual') {
    throw TypeError('Expected a manual tooltip referenced by aria-describedby')
  }
  const lifetime = new AbortController()
  let session
  let overTrigger = false
  let overHint = false
  let keyboard = false
  let timer
  function listen(node, type, fn) {
    node.addEventListener(type, fn, { signal: lifetime.signal })
  }
  function hide() {
    view.clearTimeout(timer)
    keyboard = overTrigger = overHint = false
    session?.abort()
    session = undefined
    if (activeHints.get(doc) === hide) activeHints.delete(doc)
    if (hint.matches(':popover-open')) hint.hidePopover()
  }
  function place() {
    const rect = trigger.getBoundingClientRect()
    const width = doc.documentElement.clientWidth
    const height = doc.documentElement.clientHeight
    if (rect.bottom <= 0 || rect.top >= height || rect.right <= 0 || rect.left >= width) {
      hide()
      return
    }
    const { left, top } = hintPosition(rect, hint.getBoundingClientRect(), { width, height })
    hint.style.left = left + 'px'
    hint.style.top = top + 'px'
  }
  function open() {
    if (!trigger.isConnected || !hint.isConnected || trigger.matches(':disabled')) return hide()
    if (!hint.matches(':popover-open')) hint.showPopover()
    place()
  }
  function request() {
    view.clearTimeout(timer)
    if (session) return schedule()
    activeHints.get(doc)?.()
    activeHints.set(doc, hide)
    session = new AbortController()
    const { signal } = session
    doc.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || event.isComposing) return
      if (hint.matches(':popover-open')) {
        // First Escape dismisses the hint. A second can close the dialog.
        event.preventDefault()
        event.stopPropagation()
      }
      hide()
    }, { capture: true, signal })
    view.addEventListener('blur', hide, { signal })
    view.addEventListener('resize', place, { signal })
    doc.addEventListener('scroll', place, { capture: true, signal })
    const observer = new MutationObserver(() => {
      if (trigger.matches(':disabled')) hide()
    })
    observer.observe(trigger, { attributes: true, attributeFilter: ['disabled'] })
    signal.addEventListener('abort', () => observer.disconnect())
    schedule()
  }
  function schedule() {
    if (keyboard) open()
    else if (!hint.matches(':popover-open')) timer = view.setTimeout(open, 350)
  }
  function leave() {
    if (overTrigger || overHint || keyboard) return
    view.clearTimeout(timer)
    // Let the pointer cross the gap between the trigger and the hint.
    timer = view.setTimeout(hide, 180)
  }
  listen(trigger, 'focus', () => {
    if (!trigger.matches(':focus-visible')) return
    keyboard = true
    request()
  })
  listen(trigger, 'blur', () => {
    keyboard = false
    if (!overTrigger && !overHint) hide()
  })
  listen(trigger, 'pointerenter', event => {
    if (event.pointerType === 'touch' || trigger.matches(':disabled')) return
    overTrigger = true
    request()
  })
  listen(trigger, 'pointerleave', () => { overTrigger = false; leave() })
  listen(hint, 'pointerenter', () => { overHint = true; view.clearTimeout(timer) })
  listen(hint, 'pointerleave', () => { overHint = false; leave() })
  listen(trigger, 'click', hide)
  const dialog = trigger.closest('dialog')
  if (dialog) listen(dialog, 'close', hide)
  return {
    hide,
    destroy() {
      lifetime.abort()
      hide()
      hint.style.removeProperty('left')
      hint.style.removeProperty('top')
    }
  }
}

if (typeof module !== 'undefined') module.exports = { hintPosition }
