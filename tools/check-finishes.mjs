// SPDX-License-Identifier: GPL-3.0-or-later
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
import { chromium } from 'playwright-core'

const browser = await chromium.launch({ channel: 'chrome', args: ['--disable-gpu', '--disable-partial-raster'] })
const page = await browser.newPage({
  offline: true, hasTouch: true, locale: 'en-US', viewport: { width: 1440, height: 906 }
})
const errors = []
page.on('pageerror', e => errors.push(e.message))
page.on('requestfailed', r => errors.push(r.resourceType() + ' failed to load'))
page.setDefaultTimeout(8000)
const el = selector => page.locator(selector)
const click = selector => el(selector).click()
const press = key => page.keyboard.press(key)
const focused = selector => el(selector).evaluate(node => document.activeElement === node)
const search = query => el('.collection input').fill(query)
const picture = () => el('figure').screenshot()
const value = () => el('#strength').inputValue()
const brightness = page.getByLabel('Brightness in percent')
const status = () => el('#status').textContent()
const open = async path => {
  await page.goto(new URL('../examples/' + path, import.meta.url).href)
  await page.evaluate(() => document.fonts.ready)
}

async function checkLayout(width, height) {
  await page.setViewportSize({ width, height })
  const overflow = await page.evaluate(() => {
    const nodes = document.querySelectorAll('html,header,footer,section,figure,aside,.line,.tools')
    return [...nodes].filter(node => node.scrollWidth > node.clientWidth + 1 ||
      node.scrollHeight > node.clientHeight + 1).map(node => node.className || node.tagName)
  })
  assert.deepEqual(overflow, [], width + ' × ' + height + ' overflow in ' + overflow)
}

try {
  // Follow an inlay into Physics, then recover each gesture in its inspector.
  await open('visuals/index.html#scene=Parts&mode=pilot')
  await search('right edge 10')
  await press('Enter')
  await el('#tilt').press('End')
  await click('nav [data-scene=Physics]')
  await el('#amplitude').press('End')
  await click('#review')
  assert.match(await el('aside').textContent(), /Swing limit26° → 36°/)
  assert.match(await el('aside').textContent(), /Inlays changed1/)
  await press('Escape')
  await click('#undoValue')
  assert.equal(await el('#amplitude').inputValue(), '26')
  await click('nav [data-scene=Parts]')
  await click('#undoValue')
  assert.equal(await el('#tilt').inputValue(), '0')
  await click('#review')
  assert.match(await el('aside').textContent(), /Inlays changed0/)

  await open('finishes/index.html')
  const baseline = await picture()
  await brightness.fill('32')
  assert.ok(await el('#apply').isEnabled(), 'Apply should be available for a valid typed draft')
  await click('#apply')
  assert.equal(await status(), 'No pending edits')
  await brightness.fill('12')
  assert.ok(await el('#discard').isEnabled())
  await click('#discard')
  assert.equal(await brightness.inputValue(), '32')
  await click('#undo')
  assert.equal(await brightness.inputValue(), '0')
  await search('main')
  await press('Enter')
  await search('')
  await el('[title=Lagoon]').tap()
  assert.equal(await value(), '70')
  if (process.argv.includes('--preview')) {
    mkdirSync('.local', { recursive: true })
    await page.mouse.move(0, 0)
    await page.screenshot({ path: '.local/meridian.png' })
  }
  await el('#strength').focus()
  await page.keyboard.down('ArrowLeft')
  assert.equal(await value(), '69')
  await press('Escape')
  await page.keyboard.up('ArrowLeft')
  assert.equal(await value(), '70')
  await brightness.fill('-15')
  await brightness.fill('-41')
  assert.equal(await el('#tone').inputValue(), '0')
  assert.equal(await brightness.getAttribute('aria-invalid'), 'true')
  assert.ok(await el('#apply').isDisabled())
  await press('Escape')
  assert.equal(await brightness.inputValue(), '0')
  await brightness.fill('-15')
  await press('Enter')
  await el('#tone').focus()
  await page.keyboard.down('b')
  assert.deepEqual(await picture(), baseline)
  await page.keyboard.up('b')
  assert.ok(await focused('#tone'))
  assert.equal(await el('#tone').inputValue(), '-15')
  await press('h')
  assert.ok(await el('aside').isHidden())
  await press('Escape')
  assert.ok(await focused('#tone'))
  await search('moon')
  await press('Enter')
  await click('[title=Iris]')
  assert.equal(await status(), '2 parts pending')
  await click('#detail')
  const preview = await picture()
  await click('#original')
  assert.ok(await el('aside').evaluate(node => node.inert))
  assert.ok(await el('#apply').isDisabled())
  assert.ok(!(await picture()).equals(preview))
  await press('Escape')
  assert.deepEqual(await picture(), preview)
  await click('#apply')
  assert.ok(await focused('#strength'))
  await click('#reset')
  assert.equal(await value(), '0')
  await click('#discard')
  assert.equal(await value(), '70')
  await search('case')
  await press('Enter')
  await click('#undo')
  assert.equal(await el('h2').first().textContent(), 'Moon disc')
  assert.ok(await el('.at-choices [aria-pressed=true]').isVisible())
  assert.equal(await value(), '0')
  await click('#fit')
  assert.deepEqual(await picture(), baseline)
  assert.ok(await el('#undo').isDisabled())

  for (const [compact, solid] of [[false,false], [true,false], [false,true], [true,true]]) {
    await click('#display')
    await el('#compact').setChecked(compact)
    await el('#solid').setChecked(solid)
    await press('Escape')
    for (const [width, height] of [[860,700], [1000,700], [1280,800], [1440,906], [1920,1080]]) {
      await checkLayout(width, height)
    }
  }
  // Enlarge the root text size independently of device scale. The columns
  // can stack and the page can scroll vertically.
  await page.setViewportSize({ width: 860, height: 700 })
  await page.evaluate(() => {
    document.documentElement.style.fontSize = '200%'
  })
  await brightness.fill('-40')
  await press('Enter')
  assert.equal(await el('#tone').inputValue(), '-40')
  assert.ok(await page.evaluate(() => {
    const heading = document.querySelector('h2')
    heading.textContent = 'Minutenzeigerbeleuchtung'
    return heading.scrollWidth <= heading.clientWidth && document.documentElement.scrollWidth <= innerWidth
  }))
  assert.ok(await brightness.evaluate(field => field.scrollWidth <= field.clientWidth))
  await page.emulateMedia({ forcedColors: 'active', reducedMotion: 'reduce' })
  await page.evaluate(() => {
    const root = document.querySelector('.collection')
    root.lang = 'ar'
    root.dir = 'rtl'
    let selected = 'a'
    bindCollection(root, {
      name: 'الأجزاء', state: {}, read: () => selected, select(id) { selected = id },
      items: [
        { id: 'a', label: 'عقرب الساعات', group: 'العقارب' },
        { id: 'b', label: 'عقرب الدقائق الطويل باللون الذهبي', group: 'العقارب' }
      ],
      messages: {
        search: 'البحث عن جزء', filter: 'تصفية حسب المجموعة', all: 'الكل',
        show: 'إظهار المحدد', reveal: 'إظهار الجزء المحدد',
        count: (shown, total) => shown ? shown + ' من ' + total : 'لا توجد نتائج'
      }
    })
  })
  await page.getByRole('searchbox', { name: 'البحث عن جزء' }).fill('الدقائق')
  assert.equal(await el('.collection [role=status]').textContent(), '1 من 2')
  await press('Enter')
  assert.ok(await focused('.at-choices [aria-pressed=true]'))
  assert.ok(await el('.collection').evaluate(root => root.scrollWidth <= root.clientWidth))
  await search('x')
  assert.equal(await el('.collection [role=status]').textContent(), 'لا توجد نتائج')
  await click('.at-results button')
  assert.ok(await focused('.at-choices [aria-pressed=true]'))
  assert.deepEqual(errors, [])
  console.log('Both editing paths, comparison, cancellation, focus, batch undo and 20 layouts passed.')
} finally {
  await page.close()
  await browser.close()
}
