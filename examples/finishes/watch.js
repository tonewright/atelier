// SPDX-License-Identifier: GPL-3.0-or-later
// All measurements are in dial coordinates. Keep the centre fixed at both scales.
const parts = [
  ['dial', 'Main dial', 'Face', '#345b87'],
  ['moon', 'Moon disc', 'Face', '#97b9e8'],
  ['index', 'Hour markers', 'Face', '#ffdfa1'],
  ['hours', 'Hour hand', 'Hands', '#f8cc85'],
  ['minutes', 'Minute hand', 'Hands', '#e4effe'],
  ['seconds', 'Seconds hand', 'Hands', '#ff936f'],
  ['case', 'Outer case', 'Body', '#d2ad79'],
  ['crown', 'Crown', 'Body', '#efc184'],
  ['strap', 'Leather strap', 'Body', '#383e52']
].map(([id, label, group, base]) => ({ id, label, group, base }))

function watch() {
  const repeat = (count, draw) => Array.from({ length: count }, (_, i) => draw(i)).join('')
  const around = (count, draw) => repeat(count, i =>
    `<g transform="rotate(${360*i/count})">${draw(i)}</g>`)
  const bevel = (id, stops) => `<linearGradient id="${id}" x2="95%" y2="35%">
    ${stops.map(([offset, color]) => `<stop offset="${offset}%" stop-color="${color}"/>`).join('')}
  </linearGradient>`
  const metal = [[0,'#0009'],[12,'#fff6'],[23,'#fff1'],[42,'#0009'],[52,'#0003'],
    [62,'#fff8'],[77,'#fff1'],[91,'#0009'],[100,'#fff5']]
  const strap = `<path d="M-102 -405L-112 -174H112L102 -405" fill="var(--strap)"/>
    <path d="M-102 -405L-112 -174H112L102 -405" fill="url(#leather)"/>
    <path d="M-90 -405L-99 -174M90 -405L99 -174" stroke="#fff5" stroke-dasharray="7 5" stroke-width="2"/>
    <path d="M-136 -174L-125 -282L-110 -289L-100 -235H100L110 -289L125 -282L136 -174"
      fill="var(--case)" stroke="#fff6"/>
    <path d="M-136 -174L-125 -282L-110 -289L-100 -235H100L110 -289L125 -282L136 -174"
      fill="url(#metal)"/>`
  const hand = (id, degrees, reach, width) => `<g transform="rotate(${degrees})" fill="var(--${id})">
    <path d="M0 29L-${width} -${reach*.65}L0 -${reach}L${width} -${reach*.65}Z" stroke="#070815" stroke-width="2"/>
    <path d="M0 29L0 -${reach}L${width} -${reach*.65}Z" fill="#0005"/>
    <path d="M0 0L-${width*.6} -${reach*.65}L0 -${reach*.86}Z" fill="#fff7"/>
  </g>`
  return `<svg role="img" aria-label="Meridian wristwatch at ten past ten" viewBox="-320 -395 640 790">
  <defs>
    ${bevel('metal', metal)}
    ${bevel('leather', [[0,'#000a'],[5,'#fff2'],[9,'#0004'],[48,'#fff1'],[92,'#0006'],[97,'#fff1'],[100,'#000c']])}
    <radialGradient id="shade"><stop stop-color="#0005"/><stop offset=".73" stop-color="#0001"/>
      <stop offset=".95" stop-color="#0007"/><stop offset="1" stop-color="#000c"/></radialGradient>
    <linearGradient id="glass" x2="40%" y2="100%">
      <stop stop-color="#fff3"/><stop offset=".42" stop-color="#fff0"/><stop offset="1" stop-color="#0002"/>
    </linearGradient>
    <path id="star" d="M0 -8Q0 0 6 0Q0 0 0 8Q0 0 -6 0Q0 0 0 -8"/>
  </defs>
  ${strap}<g transform="rotate(180)">${strap}</g>
  <g fill="var(--crown)">
    <rect x="230" y="-25" width="48" height="50" rx="9"/>
    <rect x="230" y="-25" width="48" height="50" rx="9" fill="url(#metal)" transform="rotate(180 254 0)"/>
    ${repeat(10, i => `<path d="M251 ${i*5-22}h26" stroke="#0007" stroke-width="2"/>`)}
  </g>
  <circle r="253" fill="var(--case)" stroke="#fae8cd" stroke-width=".8"/>
  <circle r="253" fill="url(#metal)"/>
  ${around(180, () => '<path d="M0 -251v12" stroke="#0f101788" stroke-width="3"/><path d="M1 -251v12" stroke="#fff6"/>')}
  <circle r="240" fill="var(--case)" stroke="#090a0d" stroke-width="3"/>
  <circle r="239" fill="url(#metal)" transform="rotate(80)" stroke="#fff8" stroke-width="2"/>
  <circle r="228" fill="var(--dial)" stroke="#1c1c26" stroke-width="4"/>
  ${around(360, i => `<path d="M0 0L-2 -226H2Z" fill="${i%2 ? '#fff' : '#000'}"
    opacity="${.04 + .23 * Math.pow(Math.cos((i-48)*Math.PI/180), 6)}"/>`)}
  <circle r="227" fill="url(#shade)"/>
  <g fill="none" stroke="#ffdfa1" opacity=".62"><circle r="218"/><circle r="194"/><circle r="144"/></g>
  ${around(60, i => `<path d="M0 -215v${i%5 ? 7 : 15}" stroke="#efe5cc" stroke-width="${i%5 ? 1 : 3}"/>`)}
  <g fill="var(--index)">
    ${around(12, i => i%3 ? '<path d="M-6 -188H6L0 -149Z" stroke="#161828"/><path d="M0 -188H6L0 -149Z" fill="#fff7"/>' :
      `<text text-anchor="middle" font-family="Newsreader,serif" font-size="35" y="-157" transform="rotate(${-30*i} 0 -168)">${i||12}</text>`)}
  </g>
  <g fill="#fbe8c7" text-anchor="middle">
    <use href="#star" y="-116"/>
    <text y="-88" font-size="16" letter-spacing="3">MERIDIAN</text>
    <text y="-68" font-size="10" letter-spacing="4">Nº 01</text>
  </g>
  <g transform="translate(0 85)">
    <circle r="55" fill="#101426" stroke="#edce97" stroke-width="2"/>
    ${around(30, () => '<path d="M0 -52v4" stroke="#efcf98"/>')}
    <circle r="33" fill="var(--moon)" cx="-5"/>
    <circle r="30" fill="#101426" cx="9" cy="-9"/>
    <g fill="#f9dda4"><use href="#star" x="14" y="-9"/><use href="#star" x="27" y="6"/>
      <use href="#star" x="2" y="7"/></g>
  </g>
  ${hand('hours', -55, 134, 12)}
  ${hand('minutes', 60, 184, 9)}
  <g transform="rotate(204)" stroke="var(--seconds)" stroke-width="2.6">
    <path d="M0 -209V61"/><circle cy="53" r="8" fill="#141728"/>
  </g>
  <circle r="12" fill="var(--case)" stroke="#12151d" stroke-width="2"/>
  <circle r="6" fill="url(#metal)"/>
  <circle r="226" fill="url(#glass)"/>
  </svg>`
}

function mountPreview(figure) {
  figure.innerHTML = watch()
  return (look, detail) => {
    figure.querySelector('svg').setAttribute('viewBox', detail ? '-245 -245 490 490' : '-320 -395 640 790')
    for (const { id, base } of parts) {
      const { pigment, strength, tone } = look[id]
      const tint = 'color-mix(in srgb, ' + pigments[pigment] + ' ' + strength + '%, ' + base + ')'
      const shade = tone < 0 ? 'black' : 'white'
      figure.style.setProperty('--' + id, 'color-mix(in srgb, ' + shade + ' ' + Math.abs(tone) + '%, ' + tint + ')')
    }
  }
}
