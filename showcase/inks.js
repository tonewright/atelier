// SPDX-License-Identifier: GPL-3.0-or-later
const inkNames = {
  en: {
    sun: 'Sunlight', lake: 'Lake', palette: 'Print colours', hex: 'Hex', hue: 'Hue',
    saturation: 'Saturation %', brightness: 'Brightness %', apply: 'Apply', cancel: 'Cancel',
    names: ['Apricot', 'Poppy', 'Orchid', 'Glacier', 'Lagoon', 'Midnight'], custom: 'Custom',
    preview: colour => 'Preview · ' + colour,
    rejected: colour => 'Kept ' + colour,
    invalidHex: 'Use six hex digits, such as #FFCB79.', invalidPercent: 'Enter a whole number from 0 to 100.'
  },
  fr: {
    sun: 'Soleil', lake: 'Lac', palette: 'Encres', hex: 'Hex', hue: 'Teinte',
    saturation: 'Saturation %', brightness: 'Luminosité %', apply: 'Appliquer', cancel: 'Annuler',
    names: ['Abricot', 'Coquelicot', 'Orchidée', 'Glacier', 'Lagon', 'Bleu nuit'], custom: 'Sur mesure',
    preview: colour => 'Aperçu · ' + colour,
    rejected: colour => 'Couleur conservée · ' + colour,
    invalidHex: 'Utilisez six chiffres hexadécimaux, par exemple #FFCB79.', invalidPercent: 'Entrez un entier de 0 à 100.'
  },
  ar: {
    sun: 'ضوء الشمس', lake: 'البحيرة', palette: 'ألوان الطباعة', hex: 'سداسي عشري', hue: 'درجة اللون',
    saturation: 'التشبّع ٪', brightness: 'السطوع ٪', apply: 'تطبيق', cancel: 'إلغاء',
    names: ['مشمشي', 'خشخاش', 'أوركيد', 'جليدي', 'فيروزي', 'أزرق ليلي'], custom: 'مخصّص',
    preview: colour => 'معاينة · ' + colour,
    rejected: colour => 'بقي اللون ' + colour,
    invalidHex: 'اكتب ست خانات سداسية عشرية مثل ‎#FFCB79.', invalidPercent: 'أدخل عددًا صحيحًا من ٠ إلى ١٠٠.'
  }
}

const inks = { ...printInks }
const samples = [printInks.sun, '#F47867', '#BC97F2', '#8ED9EE', '#51BAA4', printInks.lake]
function inkLabels() {
  const copy = inkNames[language.value]
  return {
    ...copy,
    degrees: value => region.number.format(value) + '°',
    well: id => copy[id],
    name: hex => copy.names[samples.indexOf(hex)] ?? copy.custom
  }
}

// Index the original fill and stroke attributes once per drawing. Two
// inks can share the same colour without losing their separate targets.
const inkNodes = new Map()
function paintInk(id, hex) {
  for (const [node, attribute] of inkNodes.get(id)) node.setAttribute(attribute, hex)
}
function indexInks() {
  for (const [id, value] of Object.entries(printInks)) {
    const nodes = []
    for (const key of ['fill', 'stroke']) {
      for (const node of paper.querySelectorAll('[' + key + '="' + value + '"]')) nodes.push([node, key])
    }
    inkNodes.set(id, nodes)
    paintInk(id, inks[id])
  }
}

const picker = bindColourPicker(document.querySelector('.at-colour'), {
  entry: entryFormat,
  wells: Object.keys(inks), palette: samples, messages: inkLabels(),
  read: id => inks[id],
  preview: paintInk,
  commit(id, hex) { inks[id] = hex }
})
