// SPDX-License-Identifier: GPL-3.0-or-later
// The showcase pairs each translation with one example region.
const regions = { en: 'en-US', fr: 'fr-FR', ar: 'ar-EG' }
function parseReading(raw, language) {
  let text = raw.trim().replace(/^\u061c?−/, '-').replace(/^\u061c(?=[+-])/, '')
  if (language === 'ar') {
    text = text.replace(/[٠-٩]/g, digit => String(digit.charCodeAt(0) - 0x660)).replace('٫', '.')
  }
  if (language === 'fr') text = text.replace(',', '.')
  if (!/^[+-]?(?:[0-9]+(?:\.[0-9]+)?|\.[0-9]+)$/.test(text)) return null
  const value = Number(text)
  return Number.isFinite(value) ? value : null
}

function readings(id) {
  const locale = regions[id]
  const number = new Intl.NumberFormat(locale, { useGrouping: false })
  const percent = new Intl.NumberFormat(locale, { style: 'percent' })
  return {
    locale, number, percent,
    entry: { parse: text => parseReading(text, id), format: value => number.format(value).replace(/\u061c/g, '') }
  }
}

if (typeof module !== 'undefined') module.exports = { readings, parseReading }
