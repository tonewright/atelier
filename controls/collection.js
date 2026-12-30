// SPDX-License-Identifier: GPL-3.0-or-later
// Rows keep their identity when a query changes which choices are visible.
function indexChoices(items, locale = 'en') {
  // Fold Latin accents only. Removing every mark conflates kana such as は and ば.
  const clean = text => text.toLocaleLowerCase(locale).normalize('NFKD')
    .replace(/(\p{Script=Latin})\p{M}+/gu, '$1').normalize('NFC')
  const labels = new Map()
  for (const { id, label, group } of items) {
    if (!id || labels.has(id)) throw RangeError('Expected distinct choice IDs')
    labels.set(id, clean(group + ' ' + label))
  }
  return (query, group = '') => {
    const words = clean(query).trim().split(/\s+/)
    return items.filter(item => (!group || item.group === group) &&
      words.every(word => labels.get(item.id).includes(word)))
  }
}

function bindCollection(root, { items, name, read, select, state, messages }) {
  const find = indexChoices(items, root.closest('[lang]')?.lang || 'en')
  const labels = messages ?? {
    search: 'Find ' + name, filter: 'Filter by group', all: 'All',
    show: 'Show selected', reveal: 'Reveal selected',
    count: (shown, total) => shown ? shown + ' of ' + total : 'No matches'
  }
  const rows = new Map()
  root.innerHTML = `<div class="filters">
    <input type="search" autocomplete="off" spellcheck="false">
    <select></select>
  </div>
  <div class="filters results"><span role="status"></span><button type="button"></button></div>
  <div class="choices" role="group"></div>`
  const field = root.querySelector('input')
  const groups = root.querySelector('select')
  const status = root.querySelector('[role=status]')
  const reveal = root.querySelector('button')
  const list = root.querySelector('.choices')
  groups.setAttribute('aria-label', labels.filter)
  groups.add(new Option(labels.all, ''))
  field.placeholder = labels.search
  field.setAttribute('aria-label', field.placeholder)
  list.setAttribute('aria-label', name)
  for (const group of new Set(items.map(item => item.group))) groups.add(new Option(group, group))
  let tabStop
  function moveStop(row) {
    if (tabStop) tabStop.tabIndex = -1
    tabStop = row
    if (row) row.tabIndex = 0
  }
  for (const item of items) {
    const row = document.createElement('button')
    row.type = 'button'
    row.textContent = item.label
    row.tabIndex = -1
    row.onfocus = () => moveStop(row)
    row.onclick = () => { select(item.id); refresh(true) }
    list.append(row)
    rows.set(item.id, row)
  }

  let visible = []
  function refresh(scroll = false) {
    state.query = field.value
    state.group = groups.value
    visible = find(state.query, state.group).map(item => item.id)
    const shown = new Set(visible)
    const selected = read()
    const first = shown.has(selected) ? selected : visible[0]
    moveStop(rows.get(first))
    for (const [id, row] of rows) {
      row.hidden = !shown.has(id)
      row.setAttribute('aria-pressed', id === selected)
    }
    status.textContent = labels.count(visible.length, items.length)
    reveal.textContent = shown.has(selected) ? labels.show : labels.reveal
    if (scroll && first) rows.get(first).scrollIntoView({ block: 'nearest' })
    else list.scrollTop = 0
  }
  function showSelected(focus = false) {
    if (!visible.includes(read())) field.value = groups.value = ''
    refresh(true)
    if (focus) rows.get(read())?.focus()
  }
  reveal.disabled = !rows.size
  reveal.onclick = () => showSelected(true)
  field.oninput = groups.onchange = () => refresh()
  field.onkeydown = e => {
    if (e.isComposing || !visible.length || !['ArrowDown', 'Enter'].includes(e.key)) return
    e.preventDefault()
    const row = rows.get(visible[0])
    row.focus()
    if (e.key === 'Enter') row.click()
  }
  list.onkeydown = e => {
    const index = visible.findIndex(id => rows.get(id) === e.target)
    if (index === -1) return
    const to = { ArrowUp: index - 1, ArrowDown: index + 1, Home: 0, End: visible.length - 1 }[e.key]
    if (!Number.isInteger(to)) return
    e.preventDefault()
    rows.get(visible[Math.max(0, Math.min(visible.length - 1, to))]).focus()
  }
  field.value = state.query || ''
  groups.value = state.group || ''
  refresh(true)
  return { showSelected, focus: () => field.focus() }
}

if (typeof module !== 'undefined') module.exports = { indexChoices }
