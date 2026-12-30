// SPDX-License-Identifier: GPL-3.0-or-later
// A square print in five inks. Keep the artwork independent of the viewing scale.
const printInks = { sun: '#FFCB79', lake: '#254661' }
function landscape({ stars, birds }) {
  const repeat = (count, draw) => Array.from({ length: count }, (_, i) => draw(i)).join('')
  const navy = '#111e33', blue = printInks.lake, green = '#46908e'
  const gold = printInks.sun, coral = '#ef8056'
  const sky = repeat(105, i => {
    const x = 70 + (i * 127 + i*i*51) % 660
    const y = 60 + (i*i * 13 + i * 87) % 280
    if (Math.hypot(x - 400, y - 313) < 201) return ''
    return `<circle cx="${x}" cy="${y}" r="${i%4 === 0 ? 2 : 1}"/>`
  })
  const reflections = repeat(118, i => {
    const y = 466 + (i * 73) % 260
    const x = 388 + Math.sin(i * 35) * (y - 410) * .32
    return `<path d="M${x.toFixed(1)} ${y}h${8+i%42}" stroke="${i%3 ? gold : coral}" stroke-width="2"/>`
  })
  function pine(x, y, height) {
    return `<g transform="translate(${x} ${y}) scale(${height/100})">
      <path d="M-1 0V-35H1V0Z"/>
      ${repeat(7, i => `<path d="M0 ${-100+i*9}l${-5-i*1.6} ${19+i}q${5+i*1.6} -5 ${10+i*3.2} 0Z"/>`)}
    </g>`
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800" role="img">
    <defs>
      <clipPath id="window"><rect x="44" y="44" width="712" height="712"/></clipPath>
      <clipPath id="sun"><circle cx="400" cy="313" r="151"/></clipPath>
    </defs>
    <rect width="800" height="800" fill="${navy}"/>
    <g clip-path="url(#window)">
      <g data-layer="stars" fill="${gold}">
        ${stars ? sky : ''}
      </g>
      <g data-sun="">
        <g fill="${gold}">
          <circle cx="400" cy="313" r="151"/>
          <g transform="translate(400 313)" stroke="${gold}">
            <circle r="174" fill="none" stroke-width="1.5"/>
            ${repeat(120, i => `<path transform="rotate(${i*3})" d="M0 -183v-${i%5 ? 7 : 20}"/>`)}
          </g>
        </g>
        <g clip-path="url(#sun)" fill="${coral}">
          ${repeat(32, i => `<rect x="230" y="${210+8*i}" width="340" height="${(i+1)/4}"/>`)}
        </g>
      </g>
      <path fill="${blue}" d="M0 307L128 246L305 390L415 292L453 324L589 222L716 319L800 275V500H0Z"/>
      <path fill="${green}" d="M220 411L415 292L368 359L379 360L292 435ZM421 348L589 222L514 331L536 327L436 406Z"/>
      <path fill="${navy}" d="M0 235L125 321L198 312L389 452L530 371L564 380L800 277V494H0Z"/>
      <path fill="${green}" d="M0 393L167 367L220 408L319 443L444 457L525 414L718 354L800 394V770H0Z"/>
      <path fill="${blue}" d="M0 464H800V770H0Z"/>
      <g stroke="${green}">
        ${repeat(55, i => `<path d="M${(i*107)%700} ${468+i*5}h${30+i%7*34}"/>`)}
      </g>
      <g data-sun="">${reflections}</g>
      <g fill="${navy}">
        <path d="M0 437Q100 421 298 493Q189 487 0 532ZM800 387Q630 399 480 508Q620 508 800 555Z"/>
        <path d="M0 559L98 565L160 605L285 674L391 712L0 780ZM800 516L681 559L640 623L510 679L409 712L800 780Z"/>
        ${repeat(25, i => pine(44+i*9, 449+i*1.6, (26-i)*(1.7+i%4)))}
        ${repeat(25, i => pine(756-i*10, 440+i*2.7, (26-i)*(2+i%4)))}
        ${repeat(17, i => pine(53+i*15, 588+i*7, (18-i)*(5+i%5*2)))}
        ${repeat(17, i => pine(745-i*14, 577+i*9, (18-i)*(4+i%4*3)))}
        <g data-layer="birds">${birds ? repeat(4, i => `<path transform="translate(${311+i*41} ${249-i*17+i*i*4}) scale(${.62+i*.15})" d="M-21 -10Q-4 -9 0 -2Q7 -10 23 -6Q8 -4 0 5Q-4 -3 -21 -10Z"/>`) : ''}</g>
      </g>
      <path fill="${navy}" d="M0 690H800V800H0Z"/>
    </g>
    <g stroke="${gold}" fill="none">
      <rect x="32" y="32" width="736" height="736"/>
      <rect x="44" y="44" width="712" height="712" stroke-width="2"/>
      <path d="M315 724H373M427 724H485"/>
      <path d="M400 702Q401 723 418 724Q401 725 400 746Q399 725 382 724Q399 723 400 702Z" fill="${gold}"/>
    </g>
  </svg>`
}
