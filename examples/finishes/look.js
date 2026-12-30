// SPDX-License-Identifier: GPL-3.0-or-later
// A swatch is a local choice until it contributes to the visible colour.
const pigments = {
  Lagoon: '#3ab9b1', Azure: '#528ae8', Iris: '#a582e3',
  Rose: '#de6884', Copper: '#e59a65', Honey: '#edca85'
}
const limits = { strength: [0, 100], tone: [-40, 40] }
const neutral = Object.freeze({ pigment: 'Lagoon', strength: 0, tone: 0 })

function createLook(parts) {
  const ids = parts.map(part => part.id)
  const original = Object.freeze(Object.fromEntries(ids.map(id => [id, neutral])))
  const same = (a, b) => a.tone === b.tone && a.strength === b.strength &&
    (!a.strength || a.pigment === b.pigment)
  const history = []
  let current = original
  let draft = current
  let selected = ids[0]
  const changed = () => ids.filter(id => !same(current[id], draft[id]))
  return {
    original,
    get draft() { return draft },
    get selected() { return selected },
    get count() { return changed().length },
    get canUndo() { return history.length > 0 && !changed().length },
    select(id) {
      if (!ids.includes(id)) throw RangeError('Unknown part')
      selected = id
    },
    set(finish) {
      if (!Object.hasOwn(pigments, finish.pigment)) throw RangeError('Unknown pigment')
      for (const [key, [min, max]] of Object.entries(limits)) {
        const value = finish[key]
        if (!Number.isInteger(value) || value < min || value > max) throw RangeError('Invalid ' + key)
      }
      draft = Object.freeze({ ...draft, [selected]: Object.freeze({ ...finish }) })
    },
    apply() {
      const changes = changed()
      if (!changes.length) return
      history.push({ before: current, target: changes.includes(selected) ? selected : changes[0] })
      current = draft
    },
    discard() { draft = current },
    undo() {
      if (!this.canUndo) return
      const { before, target } = history.pop()
      current = draft = before
      selected = target
    }
  }
}

if (typeof module !== 'undefined') module.exports = { createLook, neutral }
