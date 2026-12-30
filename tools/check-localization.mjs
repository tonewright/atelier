// SPDX-License-Identifier: GPL-3.0-or-later
import assert from 'node:assert/strict'
import { mkdirSync, readFileSync } from 'node:fs'
import { chromium, firefox } from 'playwright-core'

const gecko = process.argv.includes('--firefox')
const browser = await (gecko ? firefox.launch() : chromium.launch({ channel: 'chrome' }))
try {
  const page = await browser.newPage({ offline: true, locale: 'en-US', viewport: { width: 1440, height: 906 } })
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('requestfailed', r => errors.push(r.resourceType() + ' failed to load'))
  page.setDefaultTimeout(5000)
  await page.goto(new URL('../showcase/index.html#precision', import.meta.url).href)
  const el = selector => page.locator(selector)
  const press = key => page.keyboard.press(key)
  const language = value => el('#language').selectOption(value)
  async function visit(name) {
    await el('nav a[href="#' + name + '"]').click()
    await el('[data-page=' + name + ']').waitFor()
  }
  async function enter(field, value) {
    await field.focus()
    await press('ControlOrMeta+a')
    await page.keyboard.type(value)
    await press('Enter')
  }
  // Synthetic composition checks guard the draft. Actual IME behaviour needs a device.
  async function compose(field, text) {
    await field.evaluate((n, value) => {
      n.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }))
      n.value = value
      n.dispatchEvent(new InputEvent('input', { isComposing: true, bubbles: true }))
      n.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', isComposing: true, bubbles: true }))
    }, text)
  }
  const end = field => field.evaluate(n => n.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true })))
  const frame = el('#paper [data-sun]').first()
  const position = () => frame.getAttribute('transform')
  const capture = async name => {
    if (!process.argv.includes('--preview')) return
    mkdirSync('.local', { recursive: true })
    await page.mouse.move(0, 0)
    await page.evaluate(() => document.fonts.ready)
    await page.screenshot({ path: '.local/' + (gecko ? 'firefox-' : '') + name + '.png' })
  }
  for (const [locale, label, valid, invalid, error] of [
    ['en', 'Sun offset px', '-15.0', '6.5', 'Kept -15 px'],
    ['fr', 'Décalage du soleil px', '−25,0', '6,5', 'Valeur conservée à -25 px'],
    ['ar', 'إزاحة الشمس بكسل', '−٦٥٫٠', '6٫5', '٦٥ بكسل']
  ]) {
    await language(locale)
    const field = page.getByRole('spinbutton', { name: label })
    const slider = page.getByRole('slider', { name: label })
    await enter(field, valid)
    const n = { en: -15, fr: -25, ar: -65 }[locale]
    assert.equal(await position(), 'translate(' + n + ' 0)')
    assert.equal(await slider.inputValue(), String(n))
    assert.equal(await field.getAttribute('aria-valuenow'), String(n))
    await enter(field, invalid)
    assert.equal(await field.inputValue(), invalid)
    assert.equal(await field.getAttribute('aria-invalid'), 'true')
    assert.ok((await el('#offsetBounds').textContent()).includes(error))
    assert.equal(await position(), 'translate(' + n + ' 0)')
    await press('Escape')
    await compose(field, '55')
    assert.equal(await position(), 'translate(' + n + ' 0)')
    await end(field)
    assert.equal(await position(), 'translate(55 0)')
    await press('Escape')
    assert.equal(await position(), 'translate(' + n + ' 0)')
    await press('ArrowUp')
    assert.equal(await slider.inputValue(), String(n + 5))
    await press('Escape')
  }
  assert.equal(await el('html').getAttribute('dir'), 'rtl')
  assert.match(await el('#zoom').textContent(), /١٠٠٪/)
  await el('#offset').press('ArrowLeft')
  assert.equal(await position(), 'translate(-60 0)')
  await capture('arabic')
  await visit('collection')
  const search = page.getByRole('searchbox')
  const count = el('.at-results [role=status]')
  await search.focus()
  await compose(search, 'الطيور')
  assert.equal(await count.textContent(), '٣ من ٣')
  await end(search)
  assert.equal(await count.textContent(), 'طبقة واحدة من ٣')
  await press('Enter')
  assert.equal(await el('#target').textContent(), 'الطيور')
  await search.fill('Birds')
  assert.equal(await search.evaluate(n => getComputedStyle(n).direction), 'ltr')
  assert.equal(await count.textContent(), 'لا توجد نتائج')
  await language('en')
  assert.equal(await count.textContent(), 'One layer of 3')
  assert.equal(await el('#target').textContent(), 'Birds')
  await language('fr')
  await search.fill('oiseaux')
  assert.equal(await count.textContent(), 'Un calque sur 3')
  await visit('colour')
  const hex = page.getByRole('textbox', { name: 'Hex' })
  await hex.focus()
  await compose(hex, 'bad')
  assert.equal(await hex.getAttribute('aria-invalid'), null)
  await end(hex)
  assert.match(await el('.at-colour-reading').textContent(), /six chiffres/)
  await language('ar')
  assert.match(await el('.at-colour-reading').textContent(), /ست خانات/)
  await page.getByRole('textbox', { name: 'سداسي عشري' }).press('Escape')
  const bright = page.getByRole('spinbutton', { name: 'السطوع ٪' })
  await enter(bright, '١٠١')
  assert.equal(await bright.getAttribute('aria-invalid'), 'true')
  await press('Escape')
  assert.match(await el('.at-colour-reading').textContent(), /\u2066#FFCB79\u2069/)
  await visit('time')
  assert.match(await el('.at-ticks').textContent(), /٠٫٥/)
  await language('fr')
  assert.match(await el('.at-ticks').textContent(), /0,5/)
  await visit('buttons')
  const [file] = await Promise.all([page.waitForEvent('download'), el('#save').click()])
  const print = readFileSync(await file.path(), 'utf8')
  assert.equal(print.split('translate(-60 0)').length, 3)
  assert.match(print, /lang="fr"/)

  await page.setViewportSize({ width: 860, height: 700 })
  await page.evaluate(() => {
    document.documentElement.style.fontSize = '200%'
  })
  // Stretch the text without changing its accessible name independently of the visible label.
  await visit('workspace')
  await el('#moreLayers').click()
  await el('#resetLayers').evaluate(n => { n.textContent = 'Rétablir les réglages de visibilité et d’opacité de tous les calques…' })
  assert.ok(await el('#layerActions').evaluate(n => n.scrollWidth <= n.clientWidth + 1))
  assert.deepEqual(errors, [])
  console.log(browser.version(), 'signed entry, recovery, composition, RTL editing and export passed.')
} finally {
  await browser.close()
}
