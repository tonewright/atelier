// SPDX-License-Identifier: GPL-3.0-or-later
// Draw one side about the vertical centre line, then reflect it.
function specimen(id) {
  function gradient(name, colors, radial = false) {
    const tag = radial ? 'radialGradient' : 'linearGradient'
    const axis = radial ? 'cx=".24" cy=".35" r=".8"' : 'x2=".6" y2="1"'
    const stops = colors.map((color, i) =>
      `<stop offset="${i / (colors.length - 1)}" stop-color="${color}"/>`)
    return `<${tag} id="${name}" ${axis}>${stops.join('')}</${tag}>`
  }
  const defs = [
    gradient('upper', ['var(--pearl)','var(--light)','var(--mid)','var(--deep)','#141b35'], true),
    gradient('lower', ['#11182f','var(--deep)','var(--mid)','var(--light)','#313c66']),
    gradient('foil', ['#a97742','#ffeec0','#c99756','#fff3c6','#895025','#ffd995']),
    gradient('body', ['#1b243d','#668194','#23294a','#101424','#1f2945']),
    gradient('gem', ['#fff8e6','var(--light)','var(--deep)','#0b1128'], true)
  ].join('')

  const upper = 'M5 -57 C46 -89 130 -170 266 -213 Q301 -224 295 -198 C281 -154 281 -115 248 -72 Q228 -70 219 -45 Q192 -46 181 -18 Q151 -26 134 0 Q98 -16 73 4 Q42 -12 7 -12 Z'
  const lower = 'M12 -43 Q77 -35 157 -51 C212 -9 222 61 177 97 Q181 116 156 131 C136 155 167 222 117 269 Q94 293 91 267 C83 209 104 172 64 115 Q16 106 21 68 Q3 43 12 -43 Z'
  const rays = [
    [294,-210,135,-108], [284,-157,157,-108], [248,-72,152,-79],
    [219,-45,136,-66], [181,-18,123,-54], [134,0,89,-46], [73,4,55,-27]
  ]
  const cells = rays.map(([x,y,c,d], i) => {
    const path = `M10 -44 Q${c} ${d} ${x} ${y} Q${c+6} ${d-17} 10 -44`
    return `<path d="${path}" fill="var(--pearl)" opacity="${.08 + i * .028}"/>
      <path d="M10 -44 Q${c} ${d} ${x} ${y}" fill="none" stroke="url(#foil)" stroke-width="1.25"/>`
  }).join('')
  const etching = Array.from({length: 56}, (_, i) => {
    const f = i / 55
    return `<path d="M12 -45 Q${68+f*62} ${-105+f*92} ${303-f*173} ${-202+f*221}"/>`
  }).join('')
  function jewel(x, y, scale) {
    return `<g transform="translate(${x} ${y}) scale(${scale})">
      <circle r="33" fill="#121d39" stroke="url(#foil)" stroke-width="1.5"/>
      <circle r="26" fill="url(#gem)" stroke="url(#foil)" stroke-width="3"/>
      <path d="M-19 2 Q-6 7 0 23 Q3 7 18 2 Q3 -2 0 -21 Q-4 -1 -19 2" fill="#fff5cc"/>
      <circle cx="-10" cy="-12" r="4" fill="white"/></g>`
  }
  const hind = `<g class="hind">
    <path d="${lower}" fill="url(#lower)" stroke="url(#foil)" stroke-width="3"/>
    <path d="M13 -29 Q117 31 112 186 C112 224 87 243 104 274 Q94 233 137 119 Q151 72 13 -29" fill="var(--light)" opacity=".42"/>
    <g fill="none" stroke="url(#foil)" stroke-width="1.3">
      <path d="M107 273 C155 209 102 161 141 108 Q165 83 180 95 M94 253 Q133 152 12 -38 M62 112 Q39 31 12 -38 M155 129 Q186 39 12 -38"/>
      <path d="M27 59 Q43 104 82 75 T185 57 Q213 26 150 -31" stroke-width="3"/>
      <path d="M26 44 Q44 84 80 61 T185 43" stroke-dasharray="1 4"/>
    </g>
    ${jewel(124,48,.84)}${jewel(61,56,.27)}
    <path d="M111 186 Q108 213 102 236 Q123 221 111 186" fill="url(#foil)"/>
    </g>`
  const fore = `<g class="fore">
    <path d="${upper}" fill="url(#upper)" stroke="url(#foil)" stroke-width="3"/>
    <g clip-path="url(#wing)">
      <g fill="none" stroke="#dcfaff" stroke-width=".55" opacity=".36">${etching}</g>
      <path d="M77 -8 Q179 -51 200 -182 L303 -231 Q185 -34 75 -5" fill="#d2ebff" opacity=".32"/>
      <path d="M232 -181 Q234 -109 202 -85 Q204 -120 232 -181 M160 -128 Q152 -73 82 -65 Q109 -95 160 -128" fill="var(--pearl)" opacity=".64"/>
      ${cells}
      <path d="M13 -61 Q130 -130 289 -209 Q264 -164 224 -126 Q146 -49 63 -29" fill="none" stroke="url(#foil)" stroke-width="2.1"/>
      <path d="M269 -168 Q212 -84 141 -58" fill="none" stroke="#fff1d2" stroke-width="3" stroke-linecap="round" stroke-dasharray=".1 8"/>
    </g>
    ${jewel(179,-95,.78)}${jewel(249,-165,.25)}
    </g>`
  const antenna = `<g stroke="url(#foil)" fill="none"><path d="M4 -75 Q30 -148 82 -166 T108 -202" stroke-width="2.5"/>
    <path d="M7 -75 Q25 -142 80 -161"/><circle cx="108" cy="-202" r="4" fill="url(#foil)"/></g>`
  const side = hind + fore + antenna
  const body = `<path d="M0 -85 C38 -59 17 70 0 122 C-17 70 -38 -59 0 -85" fill="url(#body)" stroke="url(#foil)" stroke-width="2"/>
    <path d="M0 -90 L9 -50 0 105 -9 -50 Z" fill="url(#foil)"/>
    ${jewel(0,-69,.48)}${jewel(0,-28,.71)}${jewel(0,14,.32)}`
  const drawing = `<defs>${defs}<clipPath id="wing"><path d="${upper}"/></clipPath></defs>
    <g class="art"><g transform="scale(-1 1)">${side}</g>${side}${body}</g>`
  // Each image must resolve its own gradients when two palettes are displayed.
  return drawing.replaceAll('id="', `id="${id}-`).replaceAll('url(#', `url(#${id}-`)
}

function orbit() {
  const ticks = Array.from({length: 180}, (_, i) =>
    `<path transform="rotate(${i*2})" d="M0 -329v${i%5 ? 2 : 8}"/>`)
  const points = [0,90,180,270].map(angle =>
    `<path transform="rotate(${angle})" d="M-4 -318L0 -337L4 -318L0 -299Z" fill="currentColor"/>`)
  return `<circle r="318"/>${ticks.join('')}${points.join('')}`
}

if (typeof module !== 'undefined') module.exports = { specimen, orbit }
