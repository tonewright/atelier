// SPDX-License-Identifier: GPL-3.0-or-later
// Ten columns follow the sweep of each forewing. Each row has a distinct name.
const bands = ['Edge', 'Crown', 'Shoulder', 'Outer vein', 'Centre', 'Inner vein', 'Fan', 'Base', 'Fringe']
// Usable vertical span at each column, inset from the enamel rim.
const topEdge = [-82,-98,-116,-131,-146,-160,-171,-182,-191,-198]
const bottomEdge = [-17,-17,-18,-20,-27,-34,-54,-66,-86,-126]
function position(x, column, row) {
  const top = topEdge[column], bottom = bottomEdge[column]
  for (const [cx, cy, radius] of [[179,-95,34], [249,-165,18]]) {
    if (Math.abs(x - cx) >= radius) continue
    const gap = Math.sqrt(radius ** 2 - (x - cx) ** 2)
    const offset = (bottom - top - 2 * gap) * row / (bands.length - 1)
    return top + offset + (top + offset > cy - gap ? 2 * gap : 0)
  }
  return top + (bottom - top) * row / (bands.length - 1)
}
const inlays = ['Left', 'Right'].flatMap(group => bands.flatMap((band, row) =>
  Array.from({ length: 10 }, (_, column) => {
    const number = String(column + 1).padStart(2, '0')
    const x = 53 + column * 24
    return {
      id: group + row + number,
      group,
      label: group + ' ' + band.toLowerCase() + ' ' + number,
      x, y: position(x, column, row),
      slope: -30 + row * 2
    }
  })
))

function difference(a, b) {
  return inlays.filter(({ id }) => (a?.[id] || 0) !== (b?.[id] || 0))
}

function setTilt(angles, id, value) {
  const next = { ...angles }
  if (value) next[id] = value
  else delete next[id]
  return Object.freeze(next)
}

function createPilot(model, workspace) {
  const enabled = () => model.mode === 'pilot'
  const first = inlays.find(item => item.label === 'Right edge 01')
  let selected = first
  let filters = {}
  let collection
  const empty = Object.freeze({})
  const history = parameterHistory()
  const index = new Map(inlays.map(item => [item.id, item]))
  const field = {
    get tilt() { return model.inlays[selected.id] || 0 },
    set tilt(value) { model.inlays = setTilt(model.inlays, selected.id, value) },
    get subject() { return selected.label }
  }

  function parts() {
    return title('Forewings', 'Inlays') + `<div class="collection"></div>
      <div class="thin"><strong id="selectedInlay"></strong>
      ${parameterRow('tilt', field)}</div>
      <button id="inspectFinish" class="inspect" data-scene="Materials">Inspect material ↗</button>`
  }
  function materials() {
    return `<div class="detail" data-color="${model.color}" data-side="${selected.group}">
      <svg role="img" aria-label="Magnified ${selected.label}" viewBox="${selected.x-38} ${selected.y-18} 76 36">
        <use href="#detail-${selected.group}"/>
      </svg></div>
      <button id="inspectInlay" class="inspect" data-scene="Parts">${selected.label} ↗</button>`
  }

  // The number field stays mounted. Undo follows the ID that owned the
  // original edit, even when the current query hides its row.
  function replay(action) {
    if (!action) return
    selected = index.get(action.key)
    collection.showSelected()
    return { key: 'tilt', value: action.value }
  }
  const edits = {
    record(key, before, after) { history.record(selected.id, before, after) },
    undo: () => replay(history.undo()),
    redo: () => replay(history.redo()),
    get previous() { return history.previous && 'tilt' },
    get next() { return history.next && 'tilt' }
  }

  function bind(paint) {
    const inspector = bindInspector(field, edits, paint)
    collection = bindCollection(one('aside .collection'), {
      items: inlays, name: 'inlays', state: filters,
      read: () => selected.id,
      select(id) { selected = index.get(id); inspector.update() }
    })
    // Comparison rebuilds the inspector. Restore the browsed row even if
    // the artist has not selected it.
    one('.collection input').id = 'findInlay'
    one('.collection select').id = 'inlaySide'
    one('.collection .at-results button').id = 'showInlay'
    all('.collection .at-choices button').forEach((row, i) => { row.id = 'inlay-' + inlays[i].id })
    return inspector
  }

  function mount(selector, prefix) {
    const nodes = new Map()
    const sides = all(selector + ' .fore')
    for (const [i, group] of ['Left', 'Right'].entries()) {
      const parent = sides[i]
      if (prefix === 'working') parent.id = 'detail-' + group
      const layer = inlays.filter(item => item.group === group).map(item =>
        `<g transform="translate(${item.x} ${item.y})" data-inlay="${item.id}">
          <path d="M-6 0Q-2 -2.5 6 0Q-2 2.5 -6 0Z" fill="url(#${prefix}-foil)"/>
          <circle r="9" fill="none" stroke="#131625" stroke-width="3"/>
          <circle r="9" fill="none" stroke="#ffe0a2" stroke-width="1.5"/>
        </g>`).join('')
      parent.insertAdjacentHTML('beforeend', `<g class="inlays">${layer}</g>`)
      for (const node of parent.querySelectorAll('[data-inlay]')) nodes.set(node.dataset.inlay, node)
    }
    let previous, marked
    return (angles, show) => {
      if (previous !== angles) {
        for (const item of previous ? difference(previous, angles) : inlays) {
          const angle = item.slope + (angles[item.id] || 0)
          nodes.get(item.id).firstElementChild.setAttribute('transform', 'rotate(' + angle + ')')
        }
        previous = angles
      }
      const next = show ? nodes.get(selected.id) : null
      if (marked !== next) {
        marked?.classList.remove('chosen')
        next?.classList.add('chosen')
        marked = next
      }
    }
  }

  let working, reference
  function paint() {
    one('main').classList.toggle('pilot', enabled())
    if (!enabled()) return
    working ??= mount('.current', 'working')
    const source = workspace.working()
    working(source.inlays || empty, ['Parts','Materials'].includes(model.scene))
    if (model.scene === 'Review') {
      reference ??= mount('.reference', 'reference')
      reference(workspace.reference().inlays || empty, false)
    }
    if (model.scene === 'Parts') one('#selectedInlay').textContent = selected.label
  }
  function reset() {
    selected = first
    filters = {}
    history.clear()
  }
  return { enabled, parts, materials, bind, paint, reset }
}

if (typeof module !== 'undefined') module.exports = { inlays, difference, setTilt }
