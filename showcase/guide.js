// SPDX-License-Identifier: GPL-3.0-or-later
const pages = [...document.querySelectorAll('[data-page]')]
const words = () => ({ ...guideWords[language.value], ...workspaceWords[language.value], ...motionWords[language.value] })
let selected = 'stars'
let current

function showPage(moveFocus = false) {
  const name = location.hash.slice(1)
  current = pages.find(node => node.dataset.page === name) || pages[0]
  const colourPage = current.dataset.page === 'colour'
  if (!colourPage) picker.cancel()
  byId('roles').hidden = !colourPage
  showInspector(current.dataset.page === 'workspace')
  showTime(current.dataset.page === 'time')
  for (const panel of pages) panel.hidden = panel !== current
  for (const link of document.querySelectorAll('nav a')) {
    if (link.hash.slice(1) === current.dataset.page) link.setAttribute('aria-current', 'page')
    else link.removeAttribute('aria-current')
  }
  const heading = document.querySelector('h1')
  heading.textContent = words()[current.dataset.page]
  document.title = heading.textContent + ' · Atelier'
  document.querySelector('.description').textContent = words().about[current.dataset.page]
  document.querySelector('details').open = false
  if (moveFocus) heading.focus()
}

const filters = {}
let layers
let previousWords
function mountGuide() {
  const copy = languages[language.value]
  const labels = words()
  const items = Object.keys(opacity).map(id => ({
    id, label: copy[id], group: id === 'guides' ? labels.view : labels.art
  }))
  const buttons = new Map()
  const settings = byId('opacity')
  function update() {
    updateInspector()
    byId('target').textContent = copy[selected]
    for (const [id, button] of buttons) button.setAttribute('aria-pressed', byId(id).checked)
    settings.disabled = !byId(selected).checked
    const inclusion = selected === 'guides' ? labels.viewOnly : labels.inPrint
    byId('layerNote').textContent = settings.disabled ? labels.hidden(copy[selected]) : inclusion
    for (const radio of settings.elements) radio.checked = Number(radio.value) === opacity[selected]
  }
  if (previousWords && filters.group) {
    filters.group = filters.group === previousWords.art ? labels.art : labels.view
  }
  previousWords = labels
  layers?.destroy()
  layers = bindCollection(document.querySelector('.collection'), {
    items, messages: labels, name: copy.layers, state: filters,
    read: () => selected,
    select(id) { selected = id; update() },
    action(id, signal) {
      const button = document.createElement('button')
      button.className = 'at-button at-quiet at-icon'
      button.setAttribute('aria-label', labels.visibility(copy[id]))
      button.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M2 12Q12 -3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3.1"/>
        <path class="slash" d="M3 3L21 21"/>
      </svg>`
      button.addEventListener('click', () => byId(id).click(), { signal })
      buttons.set(id, button)
      return button
    }
  })
  for (const { id } of items) byId(id).oninput = update
  const percent = new Intl.NumberFormat(language.value, { style: 'percent' })
  for (const radio of settings.elements) {
    radio.nextElementSibling.textContent = percent.format(Number(radio.value) / 100)
  }
  settings.onchange = event => {
    opacity[selected] = Number(event.target.value)
    updateInspector()
    applyOpacity()
  }
  updateReadings()
  update()
  showPage()
}

function property(id, options) {
  return bindPrecisionRow(byId(id + 'Row'), {
    ...options,
    describe(state, original) {
      const reading = options.format(original)
      const bounds = words()[id].bounds
      if (state === 'invalid') return words().invalid(bounds, reading)
      if (state === 'rejected') return words().rejected(reading)
      if (state === 'preview') return words().preview(reading)
      return bounds
    }
  })
}
const zoomRow = property('scale', {
  read: () => zoomPercent,
  preview: value => frame(value / 100),
  commit(value) { zoomPercent = value },
  format: value => new Intl.NumberFormat(language.value, { style: 'percent' }).format(value / 100)
})
const sunRow = property('offset', {
  read: () => sunOffset,
  preview: moveSun,
  commit(value) { sunOffset = value },
  format: value => value.toLocaleString(language.value) + ' ' + words().pixel
})
function updateReadings() {
  for (const id of ['scale', 'offset']) {
    const root = byId(id + 'Row')
    root.querySelector('[data-step="-1"]').setAttribute('aria-label', words()[id].decrease)
    root.querySelector('[data-step="1"]').setAttribute('aria-label', words()[id].increase)
  }
  zoomRow.refresh()
  sunRow.refresh()
}

const inspect = byId('inspect')
const tip = bindTooltip(inspect, byId('hint'))
inspect.onclick = () => setZoom(2)
window.addEventListener('hashchange', () => { tip.hide(); showPage(true) })
for (const role of ['surface-canvas', 'surface-panel', 'text-main', 'text-quiet', 'state-selection', 'state-focus']) {
  const value = getComputedStyle(document.documentElement).getPropertyValue('--' + role).trim()
  const row = document.createElement('div')
  row.className = 'row'
  row.dir = 'ltr'
  row.innerHTML = '<i aria-hidden="true"></i><span></span><code></code>'
  row.querySelector('i').style.background = value
  row.querySelector('span').textContent = role
  const code = row.querySelector('code')
  code.textContent = value
  code.dataset.hex = value
  byId('palette').append(row)
}

byId('format').onchange = event => {
  for (const row of byId('palette').children) {
    const code = row.querySelector('code')
    code.textContent = event.target.value === 'rgb' ? row.querySelector('i').style.backgroundColor : code.dataset.hex
  }
}

const details = document.querySelector('details')
function showMarkup() {
  if (!details.open) return
  const sample = current.cloneNode(true)
  if (current.dataset.page === 'time') sample.append(byId('timeBar').cloneNode(true))
  for (const node of sample.querySelectorAll('[data-copy]')) node.removeAttribute('data-copy')
  for (const input of sample.querySelectorAll('input')) {
    if (input.type === 'checkbox' || input.type === 'radio') input.toggleAttribute('checked', input.checked)
    else input.setAttribute('value', input.value)
  }
  const filter = current.querySelector('select')
  for (const option of sample.querySelectorAll('option')) {
    option.toggleAttribute('selected', filter.value === option.value)
  }
  const markup = sample.innerHTML.trim().replace(/^ {12}/gm, '')
  document.querySelector('pre code').textContent = markup
}
details.ontoggle = showMarkup
for (const event of ['input', 'change', 'click', 'keyup', 'focusout']) {
  document.querySelector('main').addEventListener(event, showMarkup)
}
translate()
