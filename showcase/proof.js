// SPDX-License-Identifier: GPL-3.0-or-later
const languages = {
  en: {
    title: 'Solstice', language: 'Language', edition: 'Design system',
    image: 'A striped sun over mountains and a forest lake',
    layers: 'Layers', stars: 'Stars', birds: 'Birds', guides: 'Thirds grid',
    note: 'The SVG includes the full print without the grid.', save: 'Save SVG',
    fit: 'Fit print', in: 'Zoom in', out: 'Zoom out',
    inHint: 'Inspect the centre of the print more closely.', outHint: 'See more of the surrounding landscape.'
  },
  fr: {
    title: 'Solstice', language: 'Langue', edition: 'Système de design',
    image: 'Un soleil strié au-dessus des montagnes et d’un lac forestier',
    layers: 'Calques', stars: 'Étoiles', birds: 'Oiseaux', guides: 'Grille des tiers',
    note: 'Le SVG contient toute l’estampe, sans la grille.', save: 'Enregistrer le SVG',
    fit: 'Ajuster', in: 'Agrandir', out: 'Réduire',
    inHint: 'Examiner le centre de l’estampe de plus près.', outHint: 'Voir une plus grande partie du paysage.'
  },
  ar: {
    title: 'الانقلاب الشمسي', language: 'اللغة', edition: 'نظام التصميم',
    image: 'شمس مخططة فوق الجبال وبحيرة تحيط بها الغابات',
    layers: 'الطبقات', stars: 'النجوم', birds: 'الطيور', guides: 'شبكة الأثلاث',
    note: 'يتضمن ملف SVG اللوحة كاملة من دون الشبكة.', save: 'حفظ بصيغة SVG',
    fit: 'ملاءمة', in: 'تكبير', out: 'تصغير',
    inHint: 'معاينة وسط اللوحة عن قرب.', outHint: 'عرض مساحة أوسع من المنظر الطبيعي.'
  }
}

const byId = id => document.getElementById(id)
const language = byId('language')
let region = readings(language.value)
const entryFormat = {
  parse: text => region.entry.parse(text),
  format: value => region.entry.format(value)
}
const paper = byId('paper')
let scale = 1
let zoomPercent = 100
let sunOffset = 0
const opacity = { stars: 100, birds: 100, guides: 100 }

function frame(next) {
  scale = next
  const size = 800 / scale
  const edge = (800 - size) / 2
  paper.firstElementChild.setAttribute('viewBox', [edge, edge, size, size].join(' '))
  byId('zoom').value = region.percent.format(scale)
  const previous = document.activeElement
  byId('out').disabled = byId('fit').disabled = scale === 1
  byId('in').disabled = scale === 2
  if (previous.disabled) byId(scale === 1 ? 'in' : 'out').focus()
}

function moveSun(value) {
  for (const layer of paper.querySelectorAll('[data-sun]')) {
    layer.setAttribute('transform', 'translate(' + value + ' 0)')
  }
}

function setZoom(next) {
  zoomPercent = next * 100
  zoomRow.refresh()
  frame(next)
}

function applyOpacity() {
  for (const layer of paper.querySelectorAll('[data-layer]')) {
    layer.setAttribute('opacity', opacity[layer.dataset.layer] / 100)
  }
  paper.style.setProperty('--grid-opacity', opacity.guides / 100)
}
function draw() {
  paper.innerHTML = landscape({ stars: byId('stars').checked, birds: byId('birds').checked })
  paper.firstElementChild.setAttribute('aria-label', languages[language.value].image)
  indexInks()
  applyOpacity()
  moveSun(sunOffset)
  frame(scale)
}
function translate() {
  const copy = { ...languages[language.value], ...words() }
  region = readings(language.value)
  document.documentElement.lang = region.locale
  document.documentElement.dir = language.value === 'ar' ? 'rtl' : 'ltr'
  for (const el of document.querySelectorAll('[data-copy]')) el.textContent = copy[el.dataset.copy]
  for (const id of ['in', 'out']) byId(id).setAttribute('aria-label', copy[id])
  if (paper.firstElementChild) {
    paper.firstElementChild.setAttribute('aria-label', copy.image)
    frame(scale)
  } else draw()
  picker.translate(inkLabels())
  mountGuide()
}
for (const id of ['in', 'out']) bindTooltip(byId(id), byId(id + 'Hint'))
byId('in').onclick = () => setZoom(scale + .25)
byId('out').onclick = () => setZoom(scale - .25)
byId('fit').onclick = () => setZoom(1)
byId('stars').onchange = byId('birds').onchange = draw
byId('guides').onchange = () => paper.classList.toggle('guides', byId('guides').checked)
function savePrint() {
  const image = paper.firstElementChild.cloneNode(true)
  image.setAttribute('viewBox', '0 0 800 800')
  image.setAttribute('lang', language.value)
  const file = new Blob([new XMLSerializer().serializeToString(image)], { type: 'image/svg+xml' })
  const link = document.createElement('a')
  link.download = 'solstice.svg'
  link.href = URL.createObjectURL(file)
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}
for (const button of document.querySelectorAll('[data-copy=save]')) button.onclick = savePrint
language.onchange = translate
