// SPDX-License-Identifier: GPL-3.0-or-later
const pages = [...document.querySelectorAll('[data-page]')]
const words = () => guideWords[language.value]
let selected = 'stars'
let current

function showPage(moveFocus = false) {
  const name = location.hash.slice(1)
  current = pages.find(node => node.dataset.page === name) || pages[0]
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

function mountGuide() {
  const copy = languages[language.value]
  const items = ['stars', 'birds', 'guides'].map(id => ({
    id, label: copy[id], group: id === 'guides' ? words().view : words().art
  }))
  const update = () => {
    byId('target').textContent = copy[selected]
    byId('visible').checked = byId(selected).checked
  }
  bindCollection(document.querySelector('.collection'), {
    items, messages: words(), name: copy.layers, state: {},
    read: () => selected,
    select(id) { selected = id; update() }
  })
  for (const { id } of items) byId(id).oninput = update
  byId('visible').onchange = event => {
    byId(selected).checked = event.target.checked
    byId(selected).onchange()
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
  row.querySelector('code').textContent = value
  byId('palette').append(row)
}

const details = document.querySelector('details')
function showMarkup() {
  if (!details.open) return
  const sample = current.cloneNode(true)
  for (const node of sample.querySelectorAll('[data-copy]')) node.removeAttribute('data-copy')
  for (const input of sample.querySelectorAll('input')) {
    if (input.type === 'checkbox') input.toggleAttribute('checked', input.checked)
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
