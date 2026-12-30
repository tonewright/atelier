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

function bindCollection(root, { items, name, read, select, state, messages, action }) {
  const find = indexChoices(items, root.closest('[lang]')?.lang || 'en')
  const labels = messages ?? {
    search: 'Find ' + name, filter: 'Filter by group', all: 'All',
    show: 'Show selected', reveal: 'Reveal selected',
    count: (shown, total) => shown ? shown + ' of ' + total : 'No matches'
  }
  const lifetime = new AbortController()
  const { signal } = lifetime
  const rows = new Map()
  root.setAttribute('data-at-collection', '')
  root.innerHTML = `<div class="at-filters">
    <input type="search" autocomplete="off" spellcheck="false">
    <select class="at-select"></select>
  </div>
  <div class="at-filters at-results"><span role="status"></span><button type="button"></button></div>
  <div class="at-choices" role="group"></div>`
  const field = root.querySelector('input')
  const groups = root.querySelector('select')
  const status = root.querySelector('[role=status]')
  const reveal = root.querySelector('button')
  const list = root.querySelector('.at-choices')
  groups.setAttribute('aria-label', labels.filter)
  groups.add(new Option(labels.all, ''))
  field.dir = 'auto'
  field.placeholder = labels.search
  field.setAttribute('aria-label', field.placeholder)
  list.setAttribute('aria-label', name)
  for (const group of new Set(items.map(item => item.group))) groups.add(new Option(group, group))
  // Only the row being browsed and its optional action are in the Tab order.
  let tabStop
  function moveStop(row) {
    for (const button of tabStop?.buttons ?? []) button.tabIndex = -1
    tabStop = row
    for (const button of row?.buttons ?? []) button.tabIndex = 0
  }
  for (const item of items) {
    const choice = document.createElement('button')
    choice.type = 'button'
    choice.className = 'at-choice'
    choice.textContent = item.label
    const buttons = [choice]
    let container = choice
    if (action) {
      const extra = action(item.id, signal)
      if (extra?.localName !== 'button' || extra.parentNode) {
        throw TypeError('Expected a separate button for each row action')
      }
      extra.type = 'button'
      extra.classList.add('at-row-action')
      buttons.push(extra)
      container = document.createElement('div')
      container.className = 'at-item'
      container.append(...buttons)
    }
    const row = { choice, buttons, container }
    for (const button of buttons) {
      button.tabIndex = -1
      button.addEventListener('focus', () => moveStop(row), { signal })
    }
    choice.addEventListener('click', () => { select(item.id); refresh(true) }, { signal })
    list.append(container)
    rows.set(item.id, row)
  }

  let visible = []
  function refresh(scroll = false) {
    state.query = field.value
    state.group = groups.value
    visible = find(state.query, state.group).map(item => item.id)
    const shown = new Set(visible)
    const selected = read()
    const first = rows.get(shown.has(selected) ? selected : visible[0])
    moveStop(first)
    for (const [id, row] of rows) {
      row.container.hidden = !shown.has(id)
      row.choice.setAttribute('aria-pressed', id === selected)
    }
    const count = labels.count(visible.length, items.length)
    if (status.textContent !== count) status.textContent = count
    reveal.textContent = shown.has(selected) ? labels.show : labels.reveal
    if (scroll && first) first.container.scrollIntoView({ block: 'nearest' })
    else list.scrollTop = 0
  }
  function showSelected(focus = false) {
    const selected = read()
    if (!visible.includes(selected)) {
      if (!find(field.value).some(item => item.id === selected)) field.value = ''
      if (!find('', groups.value).some(item => item.id === selected)) groups.value = ''
    }
    refresh(true)
    if (focus) rows.get(selected)?.choice.focus()
  }
  reveal.disabled = !rows.size
  reveal.addEventListener('click', () => showSelected(true), { signal })
  field.addEventListener('input', event => { if (!event.isComposing) refresh() }, { signal })
  field.addEventListener('compositionend', () => refresh(), { signal })
  groups.addEventListener('change', () => refresh(), { signal })
  field.addEventListener('keydown', e => {
    if (e.isComposing || !visible.length || !['ArrowDown', 'Enter'].includes(e.key)) return
    e.preventDefault()
    const choice = rows.get(visible[0]).choice
    choice.focus()
    if (e.key === 'Enter') choice.click()
  }, { signal })
  list.addEventListener('keydown', e => {
    const index = visible.findIndex(id => rows.get(id) === tabStop)
    if (index === -1) return
    const to = { ArrowUp: index - 1, ArrowDown: index + 1, Home: 0, End: visible.length - 1 }[e.key]
    if (!Number.isInteger(to)) return
    e.preventDefault()
    const next = rows.get(visible[Math.max(0, Math.min(visible.length - 1, to))])
    const button = next.buttons[tabStop.buttons.indexOf(e.target)]
    if (button && !button.matches(':disabled')) button.focus()
    else next.choice.focus()
  }, { signal })
  field.value = state.query || ''
  groups.value = state.group || ''
  refresh(true)
  return {
    showSelected,
    focus: () => field.focus(),
    destroy() {
      lifetime.abort()
      if (list.parentNode === root) {
        root.removeAttribute('data-at-collection')
        root.replaceChildren()
      }
      rows.clear()
      tabStop = undefined
    }
  }
}

if (typeof module !== 'undefined') module.exports = { indexChoices }
