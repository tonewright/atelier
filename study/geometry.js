// SPDX-License-Identifier: GPL-3.0-or-later
function geometry(angle, count = 52) {
  const round = n => Math.round(n * 10) / 10
  const rad = angle * Math.PI / 180
  const dx = round(220 * Math.sin(rad))
  const dy = round(220 * Math.cos(rad))
  const strokes = Array.from({length: count}, (_, i) => {
    const u = i / (count - 1)
    const a = round(dx + (u - .5) * 211)
    const b = round(dy + Math.sin(u * Math.PI) * 41 - 41)
    const c = round(-256 + u * 162)
    return `<path d="M${c} -32 C${c+73} -178 -42 50 0 0 C56 -66 ${a-80} ${b+26} ${a} ${b} S285 36 308 58"/>`
  })
  return { dx, dy, strokes }
}

if (typeof module !== 'undefined') module.exports = geometry
