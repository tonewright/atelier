// SPDX-License-Identifier: GPL-3.0-or-later
'use strict'

const one = selector => document.querySelector(selector)
const all = selector => document.querySelectorAll(selector)
const button = (label, action, pressed = false) =>
  `<button type="button" class="room" data-action="${action}" aria-pressed="${pressed}">${label}</button>`
const stat = (name, value) => `<div class="space stat"><span>${name}</span><strong>${value}</strong></div>`
const title = (label, name) => `<div class="eyebrow">${label}</div><h2>${name}</h2>`
const palettes = ['Celeste', 'Iris', 'Amber']
const lights = ['Daylight', 'Candlelight', 'Moonlight']
const display = ['type','density','labels','surface','motion']
const initial = () => ({
  ...settings(), color: 'Celeste', light: 'Daylight', part: 'All', angle: 0,
  amplitude: 26, period: 0.6, damping: 1.6, frame: 8
})
let model = { ...initial(), ...settings(location.hash) }
let baseline = false
let previous = 'Studio'

one('.halo').innerHTML = orbit()
one('.current svg').innerHTML = specimen('working')
one('.reference svg').innerHTML = specimen('reference')
one('nav').innerHTML = scenes.map((name, i) =>
  `<button class="chapter" data-scene="${name}"><span class="num">0${i+1}</span>${name}<span aria-hidden="true" class="mark">✦</span></button>`
).join('')

function range(key, name, min, max, step = 1) {
  return `<label class="value"><span class="space">${name}<output id="${key}Reading" for="${key}"></output></span>
    <input id="${key}" type="range" min="${min}" max="${max}" step="${step}" value="${model[key]}"></label>`
}

function choices(key, names) {
  return `<div class="group compact">${names.map(name =>
    button(`<span class="sample" data-swatch="${name}"></span>${name}`, key + ':' + name, model[key] === name)
  ).join('')}</div>`
}

function inspector() {
  switch (model.scene) {
    case 'Studio':
      return title('Enamel study', 'Luna moth') + `<div class="figure">04<em>wings</em></div>
        <div class="divider">${stat('Finish', model.color)}${stat('Lighting', model.light)}
        ${stat('Wingspan', '128 mm')}</div>
        <div class="jump"><button data-scene="Materials">Explore finishes <span>↗</span></button></div>`
    case 'Parts':
      return title('Visible layers', 'Wings') + choices('part', ['All','Forewings','Hindwings']) +
        `<div class="thin">${stat('Visible wings', model.part === 'All' ? '4 / 4' : '2 / 4')}
        <p class="note">Isolation applies only in Parts.</p></div>`
    case 'Materials':
      return title('Enamel finish', model.color) + choices('color', palettes) +
        `<div class="divider">${stat('Inlay', 'Gold')}${stat('Surface', 'Polished')}</div>`
    case 'Physics':
      return title('Joint 01', 'Forewings') + `<div class="group">
        ${range('amplitude', 'Swing limit', 5, 36)}
        ${range('period', 'Period', 0.3, 1.2, 0.05)}
        ${range('damping', 'Damping', 0, 4, 0.1)}</div>
        <div class="thin">${stat('Sample rate', '60 Hz')}</div>`
    case 'Lighting':
      return title('Studio light', model.light) + choices('light', lights) +
        `<div class="figure" id="degrees"></div>${range('angle','Key rotation',-90,90)}`
    case 'Review':
      return title('Comparison','Finishes') + `<div class="group compact">
        ${stat('Reference', 'Celeste')}${stat('Working copy', model.color)}</div>
        <div class="divider">${choices('color',palettes)}</div>
        <p class="note">Both sides use the same light and scale.</p>`
  }
}

function signed(n) {
  const magnitude = Math.abs(n).toFixed(1)
  return (magnitude === '0.0' ? '' : n < 0 ? '−' : '+') + magnitude + '°'
}

function trace() {
  const { amplitude, period, damping, frame } = model
  const samples = Array.from({length:121}, (_, i) => displacement(i, amplitude, period, damping))
  const y = angle => 50 - angle * 1.2
  one('.chart path').setAttribute('d', samples.map((v,i) => (i ? 'L' : 'M') + i + ' ' + y(v)).join(''))
  one('#frame').textContent = 'Frame ' + frame + ' / 120'
  one('#scrub').value = frame
  one('#scrub').setAttribute('aria-valuetext', 'Frame ' + frame + ', ' + signed(samples[frame]))
  one('.chart b').style.left = one('.chart i').style.left = frame / 1.2 + '%'
  one('.chart i').style.top = y(samples[frame]) + '%'
  one('.distance output').textContent = signed(samples[frame])
  one('#amplitudeReading').textContent = amplitude + '°'
  one('#periodReading').textContent = Math.round(period * 1000) + ' ms'
  one('#dampingReading').textContent = damping.toFixed(1) + ' /s'
  one('#peak').onclick = () => {
    model.frame = samples.findIndex((v,i) => i && v >= samples[i-1] && v > samples[i+1])
    trace()
  }
  one('.current').style.setProperty('--swing', -samples[frame] + 'deg')
}

function paint() {
  const { scene, part, color, angle, light, tone } = model
  one('.current').dataset.color = color
  one('.current').dataset.part = scene === 'Parts' ? part : 'All'
  one('.stage').dataset.light = light
  one('.stage').dataset.tone = tone
  one('.stage').style.setProperty('--azimuth', angle + 'deg')
  one('.current').style.setProperty('--swing', '0deg')
  if (scene === 'Physics') trace()
  if (scene === 'Lighting') {
    one('#degrees').textContent = one('#angleReading').textContent =
      (angle < 0 ? '−' : angle > 0 ? '+' : '') + Math.abs(angle) + '°'
  }
  for (const control of all('[data-tone]')) control.setAttribute('aria-pressed', control.dataset.tone === tone)
}

function applyDisplay() {
  const defaults = settings()
  const changed = display.some(k => model[k] !== defaults[k])
  if (!changed) baseline = false
  for (const k of display) {
    document.documentElement.dataset[k] = baseline ? defaults[k] : model[k]
    one('#' + k).value = model[k]
  }
  one('h1').textContent = !baseline && model.labels === 'long' ? 'Lunaria · Édition nocturne' : 'Lunaria'
  one('#baseline').disabled = !changed
  one('#baseline').setAttribute('aria-pressed', baseline)
  one('#baseline').textContent = baseline ? 'Show trial' : 'Show baseline'
  one('#options').setAttribute('aria-pressed', changed && !baseline)
  const params = new URLSearchParams(Object.keys(defaults).map(k => [k,model[k]]))
  if (location.hash !== '#' + params) location.replace('#' + params)
}

function render() {
  const review = model.scene === 'Review'
  one('main').className = model.scene
  one('#chapter').textContent = model.scene
  one('#review span').textContent = review ? 'Exit comparison' : 'Compare'
  one('#review').setAttribute('aria-pressed', review)
  for (const tab of all('nav button')) tab.setAttribute('aria-current', tab.dataset.scene === model.scene)
  one('.stage').classList.toggle('dual', review)
  one('.reference').hidden = one('.current .tag').hidden = !review
  one('.scope').hidden = model.scene !== 'Physics'
  // Fit the whole sweep at both signed limits without reframing between samples.
  one('.current svg').setAttribute('viewBox', model.scene === 'Physics'
    ? '-374 -377 748 680' : '-320 -264 640 554')
  one('aside').innerHTML = inspector()
  applyDisplay()
  paint()
}

function visit(scene) {
  if (scene === 'Review' && model.scene !== scene) previous = model.scene
  model.scene = scene
  render()
}

one('nav').onclick = event => {
  const tab = event.target.closest('button')
  if (tab) visit(tab.dataset.scene)
}
one('#review').onclick = () => visit(model.scene === 'Review' ? previous : 'Review')
one('aside').onclick = event => {
  const target = event.target.closest('button')
  if (!target) return
  if (target.dataset.scene) {
    visit(target.dataset.scene)
    one('nav [aria-current=true]').focus()
    return
  }
  const [key, value] = target.dataset.action.split(':')
  model[key] = value
  render()
  one(`[data-action="${target.dataset.action}"]`).focus()
}
one('main').oninput = event => {
  const field = event.target
  if (field.type !== 'range') return
  model[field.id === 'scrub' ? 'frame' : field.id] = field.valueAsNumber
  paint()
}
for (const item of all('[data-tone]')) item.onclick = () => {
  model.tone = item.dataset.tone
  applyDisplay()
  paint()
}
one('#options').onclick = () => one('dialog').showModal()
one('dialog').onchange = e => {
  model[e.target.id] = e.target.value
  baseline = false
  applyDisplay()
}
one('#defaults').onclick = () => {
  for (const k of display) model[k] = settings()[k]
  applyDisplay()
}
one('#baseline').onclick = () => { baseline = !baseline; applyDisplay() }
one('#reset').onclick = () => {
  model = initial()
  previous = 'Studio'
  render()
}
window.onhashchange = () => {
  const next = settings(location.hash)
  if (Object.keys(next).every(k => next[k] === model[k])) return
  Object.assign(model,next)
  baseline = false
  render()
}
render()
