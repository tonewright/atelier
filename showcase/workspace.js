// SPDX-License-Identifier: GPL-3.0-or-later
const workspaceWords = {
  en: {
    patterns: 'Patterns', workspace: 'Workspace', visible: 'Visible',
    position: i => 'Layer ' + i + ' of 3', layerTools: 'Layer tools',
    previousLayer: 'Previous layer', nextLayer: 'Next layer', moreLayers: 'Layer actions',
    solo: name => 'Show only ' + name, showLayers: 'Show all layers',
    resetLayers: 'Reset layers…', resetTitle: 'Reset all layers?',
    resetDetail: 'Show the stars and birds, hide the grid and restore all three opacities to 100%. Your colours and framing stay the same.',
    cancelReset: 'Cancel', confirmReset: 'Reset'
  },
  fr: {
    patterns: 'Compositions', workspace: 'Espace de travail', visible: 'Visible',
    position: i => 'Calque ' + i + ' sur 3', layerTools: 'Outils de calque',
    previousLayer: 'Calque précédent', nextLayer: 'Calque suivant', moreLayers: 'Actions sur les calques',
    solo: name => 'Isoler le calque ' + name, showLayers: 'Afficher tous les calques',
    resetLayers: 'Réinitialiser les calques…', resetTitle: 'Réinitialiser tous les calques ?',
    resetDetail: 'Les étoiles et les oiseaux seront visibles, la grille masquée et les trois opacités rétablies à 100 %. Les couleurs et le cadrage resteront identiques.',
    cancelReset: 'Annuler', confirmReset: 'Réinitialiser'
  },
  ar: {
    patterns: 'الأنماط', workspace: 'مساحة العمل', visible: 'إظهار الطبقة',
    position: i => 'الطبقة ' + i.toLocaleString('ar-EG') + ' من ٣', layerTools: 'أدوات الطبقة',
    previousLayer: 'الطبقة السابقة', nextLayer: 'الطبقة التالية', moreLayers: 'إجراءات الطبقات',
    solo: name => 'إظهار طبقة ' + name + ' فقط', showLayers: 'إظهار كل الطبقات',
    resetLayers: 'إعادة ضبط الطبقات…', resetTitle: 'إعادة ضبط كل الطبقات؟',
    resetDetail: 'ستظهر النجوم والطيور وتختفي الشبكة وتعود عتامة الطبقات الثلاث إلى ١٠٠٪. لن تتغير الألوان أو موضع العرض.',
    cancelReset: 'إلغاء', confirmReset: 'إعادة الضبط'
  }
}

const layerIds = Object.keys(opacity)
const inspector = document.querySelector('[data-page=workspace]')
const actions = bindSurface(byId('moreLayers'), byId('layerActions'))
const confirmation = bindSurface(byId('resetLayers'), byId('layerDialog'))
bindToolbar(byId('layerTools'))

function showInspector(active) {
  if (!active) actions.close()
  const owner = active ? inspector : document.querySelector('[data-page=collection]')
  if (byId('opacity').parentNode !== owner) owner.append(byId('opacity'), byId('layerNote'))
}

function updateInspector() {
  const copy = workspaceWords[language.value]
  const name = languages[language.value][selected]
  const position = copy.position(layerIds.indexOf(selected) + 1)
  if (byId('position').textContent !== position) byId('position').textContent = position
  if (byId('layerName').textContent !== name) byId('layerName').textContent = name
  for (const id of ['previousLayer', 'nextLayer', 'moreLayers', 'layerTools', 'layerActions']) {
    const label = id === 'layerActions' ? copy.moreLayers : copy[id]
    byId(id).setAttribute('aria-label', label)
    if (byId(id).type === 'button') byId(id).title = label
  }
  byId('layerVisible').checked = byId(selected).checked
  byId('soloLayer').textContent = copy.solo(name)
  byId('resetLayers').disabled = layerIds.every(id => byId(id).checked === byId(id).defaultChecked && opacity[id] === 100)
}

function stepLayer(step) {
  selected = layerIds[(layerIds.indexOf(selected) + step + layerIds.length) % layerIds.length]
  mountGuide()
}
byId('previousLayer').onclick = () => stepLayer(-1)
byId('nextLayer').onclick = () => stepLayer(1)
byId('layerVisible').onchange = () => byId(selected).click()

function setLayers(visible, reset = false) {
  actions.close()
  for (const id of layerIds) {
    if (reset) opacity[id] = 100
    byId(id).checked = visible(id)
  }
  paper.classList.toggle('guides', byId('guides').checked)
  draw()
  mountGuide()
}
byId('soloLayer').onclick = () => setLayers(id => id === selected)
byId('showLayers').onclick = () => setLayers(() => true)
byId('layerDialog').querySelector('form').onsubmit = event => {
  if (event.submitter?.value !== 'reset') return
  event.preventDefault()
  confirmation.close()
  setLayers(id => byId(id).defaultChecked, true)
}
