// SPDX-License-Identifier: GPL-3.0-or-later
// Draw the A0 research plates. All dimensions below are SVG user units.
import { readFileSync, writeFileSync } from 'node:fs'

const ground = '#0a0b0f'
const ink = '#eceef2'
const muted = '#a8aebd'
const warm = '#d9c08a'
const blue = '#98c6dc'
const line = '#343948'
const roman = 'Georgia, DejaVu Serif, serif'
const sans = 'Segoe UI, DejaVu Sans, sans-serif'
const round = n => Math.round(n * 10) / 10

function label(x, y, text, size, colour = ink, face = sans, italic = false) {
  return `<text x="${x}" y="${y}" font-family="${face}" font-size="${size}" fill="${colour}" font-style="${italic ? 'italic' : 'normal'}">${text}</text>`
}

function plate(title, description, height, content) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="${height}" viewBox="0 0 1440 ${height}" role="img" aria-labelledby="title description">
<title id="title">${title}</title>
<desc id="description">${description}</desc>
<defs>
  <radialGradient id="pool">
    <stop stop-color="#242b3d"/>
    <stop offset="1" stop-color="${ground}"/>
  </radialGradient>
  <linearGradient id="thread" x1="0" x2="1" y1="0" y2="0.35">
    <stop stop-color="#596e9c"/>
    <stop offset=".35" stop-color="${blue}"/>
    <stop offset=".54" stop-color="#f0eee3"/>
    <stop offset=".74" stop-color="${warm}"/>
    <stop offset="1" stop-color="#885944"/>
  </linearGradient>
</defs>
<rect width="1440" height="${height}" fill="${ground}"/>
${content.join('\n')}
</svg>\n`
}

// Interpolate the threads of an open fan. The end tangents cross at the fold.
function fan(count) {
  return Array.from({length: count}, (_, i) => {
    const u = i / (count - 1)
    const s = Math.sin(Math.PI * u)
    const bend = Math.cos(2 * Math.PI * u)
    const p = [
      [552 + 104*u, 490 + 150*u], [839 - 10*u, 292 - 570*u],
      [950 + 178*s, 600 - 840*u], [1092 + 23*bend, 178 + 142*u],
      [1180 - 165*u, -162 + 745*u], [1304 + 84*s, 529 - 492*u],
      [1516, 2 + 362*u]
    ].map(pair => pair.map(round).join(' '))
    return `<path d="M${p[0]} C${p.slice(1).join(' ')}"/>`
  }).join('\n')
}

const cover = plate('Atelier', 'An open fan of blue and gold threads bends into a ribbon.', 440, [
  '<ellipse cx="1060" cy="226" rx="612" ry="511" fill="url(#pool)"/>',
  `<g fill="none" stroke="${warm}" opacity=".28"><circle cx="1096" cy="222" r="189"/><circle cx="1096" cy="222" r="202" stroke-dasharray="1 9"/></g>`,
  `<g fill="none" stroke="url(#thread)" stroke-width="1.25" opacity=".78">\n${fan(104)}\n</g>`,
  label(79, 246, 'Atelier', 146, ink, roman, true),
  label(87, 318, 'A design system for creative tools', 26, muted),
  `<path d="M88 110H232m8 0h8M240 102v16" stroke="${warm}" stroke-width="2"/>`
])

function fold(angle, x, name, colour) {
  const rad = angle * Math.PI / 180
  const dx = round(220 * Math.sin(rad))
  const dy = round(220 * Math.cos(rad))
  const strokes = Array.from({length: 52}, (_, i) => {
    const u = i / 51
    const a = round(dx + (u - .5) * 211)
    const b = round(dy + Math.sin(u * Math.PI) * 41 - 41)
    const c = round(-256 + u * 162)
    return `<path d="M${c} -32 C${c+73} -178 -42 50 0 0 C56 -66 ${a-80} ${b+26} ${a} ${b} S285 36 308 58"/>`
  })
  return `<g transform="translate(${x} 242)">
${label(-290, -167, name, 25, muted)}
${label(135, -154, angle + '°', 52, colour, roman)}
<circle r="220" stroke="${line}" fill="none" stroke-dasharray="2 7"/>
<g fill="none" stroke="url(#thread)" opacity=".68" stroke-width="1.3">
${strokes.join('\n')}
</g>
<path d="M0 -88V220" stroke="${muted}" stroke-dasharray="4 7"/>
<path d="M0 0L${dx} ${dy}" stroke="${colour}" stroke-width="3"/>
<circle r="8" fill="${ground}" stroke="${ink}" stroke-width="3"/>
<circle cx="${dx}" cy="${dy}" r="8" fill="${colour}" stroke="${ground}" stroke-width="3"/>
</g>`
}

const study = plate('One edit, two views', 'An anchored fold changes from 30 to 38 degrees. Both views keep the same scale and origin.', 506, [
  `<path d="M720 48V458" stroke="${line}"/>`,
  fold(30, 360, 'Reference', blue),
  fold(38, 1080, 'Working copy', warm)
])

for (const [file, svg] of [['atelier', cover], ['continuity', study]]) {
  const path = new URL(`../docs/studies/${file}.svg`, import.meta.url)
  if (process.argv.includes('--check')) {
    if (readFileSync(path, 'utf8') !== svg) throw new Error(`Regenerate ${file}.svg with node tools/plates.mjs`)
  } else {
    writeFileSync(path, svg)
  }
}
