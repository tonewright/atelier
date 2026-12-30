// SPDX-License-Identifier: GPL-3.0-or-later
import { bindComparison, bindTimeline, type TimelineMessages } from '@tonewright/atelier/time'
import { bindSurface, bindToolbar } from '@tonewright/atelier/surfaces'
import { bindColourPicker, type ColourMessages } from '@tonewright/atelier/colour'
import { bindTooltip } from '@tonewright/atelier/actions'
import { bindCollection, type CollectionMessages } from '@tonewright/atelier/collection'
import { precisionGesture, bindPrecisionField, bindPrecisionRange, bindPrecisionRow } from '@tonewright/atelier/precision'

const items = [
  { id: 'dial', label: 'Main dial', group: 'Face' },
  { id: 'moon', label: 'Moon disc', group: 'Face' }
] as const
type Part = typeof items[number]['id']

export function mount(root: HTMLElement, range: HTMLInputElement, field: HTMLInputElement,
                      messages: CollectionMessages) {
  let selected: Part = 'dial'
  let value = range.valueAsNumber
  const list = bindCollection(root, {
    items, name: 'parts', state: {}, messages,
    read: () => selected,
    select(id) { selected = id },
    action(id, signal) {
      const pin = document.createElement('button')
      pin.textContent = 'Pin ' + id
      pin.addEventListener('click', () => { root.dataset.pinned = id }, { signal })
      return pin
    }
  })
  const host = {
    read: () => value,
    preview(next: number) { range.valueAsNumber = next },
    commit() { value = range.valueAsNumber },
    cancel() { range.valueAsNumber = value },
    invalid() { field.setAttribute('aria-invalid', 'true') }
  }
  const group = precisionGesture(host)
  group.preview(4)
  if (group.active()) group.cancel()
  const slider = bindPrecisionRange(range, host)
  const entry = bindPrecisionField(field, host, { explicit: true })
  list.showSelected(true)
  entry.step(-1)
  return () => { list.destroy(); entry.destroy(); slider.destroy() }
}

export function mountTime(scope: HTMLElement, root: HTMLElement, button: HTMLButtonElement, messages: TimelineMessages) {
  let frame = 0
  const timeline = bindTimeline(root, {
    samples: [0, 0.5, 1], rate: 24, messages, read: () => frame, seek(n) { frame = n }
  })
  const compare = bindComparison(button, {
    scope, change(reference) { timeline.pause(); timeline.setTrace(reference ? [0, 1, 0] : [0, 0.5, 1]) }
  })
  timeline.translate(messages)
  timeline.move(2)
  timeline.refresh()
  compare.restore()
  // @ts-expect-error Frame numbers are independent of their formatted readings.
  timeline.move('2')
  return () => { compare.destroy(); timeline.destroy() }
}

export function mountActions(root: HTMLElement, trigger: HTMLButtonElement, panel: HTMLElement) {
  const toolbar = bindToolbar(root)
  const actions = bindSurface(trigger, panel)
  actions.close()
  // @ts-expect-error A toolbar container cannot open a surface.
  bindSurface(root, panel)
  return () => { actions.destroy(); toolbar.destroy() }
}

export function mountColour(root: HTMLElement, messages: ColourMessages<'paper' | 'ink'>) {
  const values = { paper: '#FFFFFF', ink: '#000000' }
  const picker = bindColourPicker(root, {
    wells: ['paper', 'ink'] as const, palette: Object.values(values), messages,
    read: id => values[id],
    preview(id, hex) { root.dataset[id] = hex },
    commit(id, hex) { values[id] = hex }
  })
  picker.translate(messages)
  picker.cancel()
  return () => picker.destroy()
}

// @ts-expect-error The picker requires localized names, errors and actions.
bindColourPicker(document.body, { wells: ['ink'], palette: ['#FFFFFF'], read: () => '#000000', preview() {}, commit() {} })

export function mountRow(root: HTMLElement) {
  let accepted = 0
  const row = bindPrecisionRow(root, {
    entry: { parse: text => text.trim() ? Number(text) : null, format: value => String(value) },
    read: () => accepted, preview(n) { root.dataset.angle = String(n) },
    commit(n) { accepted = n },
    format: n => n + '°',
    describe: (state, value) => state + ' ' + value
  })
  row.refresh()
  return () => row.destroy()
}

// @ts-expect-error The host supplies localized status messages from the first render.
bindPrecisionRow(document.body, { read: () => 0, preview() {}, commit() {}, format: String })

export function mountHint(button: HTMLButtonElement, hint: HTMLSpanElement) {
  const binding = bindTooltip(button, hint)
  binding.hide()
  return () => binding.destroy()
}

// @ts-expect-error A read callback cannot add an ID to the fixed list.
bindCollection(document.body, { items, name: 'parts', state: {}, read: () => 'case' as const, select() {} })
// @ts-expect-error Row actions must be native buttons.
bindCollection(document.body, { items, name: 'parts', state: {}, read: () => 'dial' as const, select() {}, action: () => document.createElement('div') })
// @ts-expect-error An inline field needs a recovery path for invalid blur.
bindPrecisionField(document.createElement('input'), { preview() {}, commit() {}, cancel() {}, invalid() {} })
// @ts-expect-error Test hooks stay outside the package.
import { indexChoices } from '@tonewright/atelier/collection'
// @ts-expect-error Units reach the host as numbers.
bindPrecisionRange(document.createElement('input'), { read: () => 1, preview(n: string) {}, commit() {}, cancel() {} })
