// SPDX-License-Identifier: GPL-3.0-or-later
const motionWords = {
  en: {
    time: 'Time', pathTitle: 'Sun path', timing: 'Motion', early: 'Early', even: 'Even', late: 'Late',
    compare: 'Compare', pin: 'Set reference', working: 'Working', reference: 'Reference',
    play: 'Play', pause: 'Pause', previous: 'Previous frame', next: 'Next frame', label: 'Horizontal travel',
    position: (n, last) => 'Frame ' + n + ' of ' + last,
    seconds: n => n + ' s', speed: n => n + ' fps'
  },
  fr: {
    time: 'Temps', pathTitle: 'Trajet du soleil', timing: 'Mouvement', early: 'Tôt', even: 'Régulier', late: 'Tard',
    compare: 'Comparer', pin: 'Définir la référence', working: 'En cours', reference: 'Référence',
    play: 'Lire', pause: 'Pause', previous: 'Image précédente', next: 'Image suivante', label: 'Déplacement horizontal',
    position: (n, last) => 'Image ' + n + ' sur ' + last,
    seconds: n => n + ' s', speed: n => n + ' i/s'
  },
  ar: {
    time: 'الزمن', pathTitle: 'مسار الشمس', timing: 'الحركة', early: 'مبكّر', even: 'منتظم', late: 'متأخّر',
    compare: 'مقارنة', pin: 'تعيين المرجع', working: 'النسخة الحالية', reference: 'المرجع',
    play: 'تشغيل', pause: 'إيقاف مؤقت', previous: 'الإطار السابق', next: 'الإطار التالي', label: 'الإزاحة الأفقية',
    position: (n, last) => 'الإطار ' + n + ' من ' + last,
    seconds: n => n + ' ث', speed: n => n + ' إطار/ث'
  }
}

const motion = { frame: 36, work: 'early', reference: 'even', comparing: false }
const paths = {}
for (const name of ['early', 'even', 'late']) {
  paths[name] = Array.from({ length: 121 }, (_, i) => {
    const t = i / 120
    if (name === 'early') return 1 - (1 - t) ** 3
    if (name === 'late') return t ** 3
    return t
  })
}
const timeBar = byId('timeBar')
const compareButton = byId('compare')
const shownPath = () => paths[motion.comparing ? motion.reference : motion.work]
const distance = frame => Math.round(200 * shownPath()[frame] - 100)
let formatDistance
function timeLabels() {
  const locale = language.value === 'ar' ? 'ar-EG' : language.value
  const labels = motionWords[language.value]
  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 })
  formatDistance = new Intl.NumberFormat(locale, { signDisplay: 'exceptZero' })
  const frame = (n, last) => labels.position(number.format(n), number.format(last))
  return {
    ...labels, frame,
    describe: (n, last) => frame(n, last) + ' · ' + formatDistance.format(distance(n)) + ' ' + guideWords[language.value].pixel,
    rate: n => labels.speed(number.format(n)),
    time: n => labels.seconds(number.format(n))
  }
}

function paintTime() {
  const offset = distance(motion.frame)
  byId('offsetValue').textContent = formatDistance.format(offset)
  moveSun(sunOffset + offset)
}
const timeline = bindTimeline(timeBar, {
  rate: 60, samples: shownPath(), messages: timeLabels(),
  read: () => motion.frame,
  seek(frame) { motion.frame = frame; paintTime() },
  running(active) { if (active) comparison.restore() }
})
function updatePath() {
  const labels = motionWords[language.value]
  const version = motion.comparing ? labels.reference : labels.working
  byId('version').textContent = version
  byId('referenceName').textContent = labels.reference + ' · ' + labels[motion.reference]
  const timing = byId('timing')
  timing.disabled = motion.comparing
  for (const radio of timing.elements) radio.checked = radio.value === (motion.comparing ? motion.reference : motion.work)
  const pin = byId('pin')
  const disabled = motion.comparing || motion.work === motion.reference
  if (disabled && document.activeElement === pin) compareButton.focus()
  pin.disabled = disabled
  timeline.setTrace(shownPath())
  paintTime()
}
const comparison = bindComparison(compareButton, {
  scope: document.querySelector('.stage'),
  change(reference) {
    if (reference) timeline.pause()
    motion.comparing = reference
    updatePath()
  }
})
byId('timing').onchange = event => {
  timeline.pause()
  motion.work = event.target.value
  updatePath()
}
byId('pin').onclick = () => {
  timeline.pause()
  motion.reference = motion.work
  updatePath()
}

function showTime(active) {
  if (active) {
    timeBar.hidden = false
    timeline.translate(timeLabels())
    updatePath()
  } else if (!timeBar.hidden) {
    timeline.pause()
    comparison.restore()
    timeBar.hidden = true
    moveSun(sunOffset)
  }
}
