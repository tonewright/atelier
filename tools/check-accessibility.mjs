// SPDX-License-Identifier: GPL-3.0-or-later
import assert from 'node:assert/strict'
import { mkdirSync, readFileSync } from 'node:fs'
import { contrast } from './roles.mjs'
import { chromium, firefox } from 'playwright-core'

const gecko = process.argv.includes('--firefox')
const browser = await (gecko ? firefox.launch() : chromium.launch({ channel: 'chrome' }))
const url = new URL('../showcase/index.html', import.meta.url)
const errors = []
const capture = process.argv.includes('--preview')
if (capture) mkdirSync('.local', { recursive: true })

async function open(width, height, enlarged = false, hasTouch = false) {
  const page = await browser.newPage({
    offline: true, hasTouch, locale: 'en-US', viewport: { width, height },
    forcedColors: enlarged ? 'active' : 'none', reducedMotion: 'reduce'
  })
  page.on('pageerror', e => errors.push(e.message))
  page.on('requestfailed', r => errors.push(r.resourceType() + ' failed to load'))
  page.setDefaultTimeout(5000)
  await page.goto(url.href)
  if (enlarged) await page.evaluate(() => { document.documentElement.style.fontSize = '200%' })
  await page.evaluate(() => document.fonts.ready)
  return page
}

// Drive the whole task with keys, including navigation into and out of each panel.
async function edit(page) {
  const el = selector => page.locator(selector)
  const press = key => page.keyboard.press(key)
  const session = gecko ? null : await page.context().newCDPSession(page)
  async function focusedNode(role, name) {
    const { nodes } = await session.send('Accessibility.getFullAXTree')
    const focused = nodes.find(n => n.role?.value === role && n.name?.value === name &&
      n.properties?.some(p => p.name === 'focused' && p.value.value))
    assert.ok(focused, 'Focused ' + role + ' named ' + name + ' in the accessibility tree')
    return focused
  }
  const active = selector => page.evaluate(s => document.activeElement.matches(s), selector)
  async function checkFocus(selector) {
    await page.waitForFunction(s => document.activeElement.matches(s), selector)
    const result = await page.evaluate(() => {
      const field = document.activeElement
      const ring = field.closest('.at-track, .at-reading, .at-segments label') || field
      const box = field.getBoundingClientRect()
      const hit = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2)
      return [field.matches(':focus-visible'), getComputedStyle(ring).outlineStyle, !!hit && field.contains(hit)]
    })
    assert.deepEqual(result, [true, 'solid', true], 'Keyboard focus on ' + selector)
  }
  async function checkWell() {
    const selector = '.at-wells button[aria-pressed=true]'
    await checkFocus(selector)
    const box = await el(selector).boundingBox()
    assert.ok(box.y >= 3 && box.y + box.height <= page.viewportSize().height - 3)
  }
  async function tabTo(selector, reverse = false) {
    for (let i = 0; i < 40 && !await active(selector); i++) await press(reverse ? 'Shift+Tab' : 'Tab')
    assert.ok(await active(selector), 'Tab path to ' + selector)
    await checkFocus(selector)
  }
  async function visit(name, reverse = true) {
    await tabTo('nav a[href="#' + name + '"]', reverse)
    await press('Enter')
    await el('[data-page=' + name + ']').waitFor()
    await checkFocus('h1')
    if (await page.evaluate(() => matchMedia('(forced-colors: active)').matches)) {
      const selected = el('nav a[aria-current=page]')
      assert.equal(await selected.evaluate(n => getComputedStyle(n).textDecorationLine), 'underline')
    }
  }
  async function enter(text) {
    await press('ControlOrMeta+a')
    await page.keyboard.type(text)
    await press('Enter')
  }
  await visit('precision', false)
  await tabTo('#number')
  await enter('133')
  assert.equal(await el('#number').getAttribute('aria-invalid'), 'true')
  assert.match(await el('#bounds').textContent(), /Kept 100%/)
  await enter('125')
  assert.equal(await el('#zoom').textContent(), '125%')
  await tabTo('#pixels')
  await enter('-65')
  await tabTo('#offset')
  await page.keyboard.down('ArrowLeft')
  await press('Escape')
  await page.keyboard.up('ArrowLeft')
  assert.equal(await el('#offset').getAttribute('aria-valuetext'), '-65 px')

  await visit('collection')
  await tabTo('input[type=search]')
  await page.keyboard.type('bird')
  await press('ArrowDown')
  await press('Enter')
  await press('Tab')
  await checkFocus('.at-row-action')
  await press('Space')
  assert.equal(await el('#target').textContent(), 'Birds')
  assert.ok(await el('#opacity :checked').isDisabled())

  await visit('workspace')
  assert.equal(await el('#layerName').textContent(), 'Birds')
  await tabTo('#previousLayer')
  await press('End')
  await press('Enter')
  await tabTo('#resetLayers')
  await press('Enter')
  await checkFocus('button[value=cancel]')
  await press('Escape')
  await checkFocus('#resetLayers')
  await press('Escape')
  await checkFocus('#moreLayers')
  assert.ok(!await el('#layerVisible').isChecked())
  await press('Tab')
  await press('Space')
  await press('Tab')
  await press('ArrowLeft')
  await checkFocus('#opacity :checked')
  assert.equal(await el('[data-layer=birds]').getAttribute('opacity'), '0.5')

  await visit('colour')
  const hex = '.at-channels label:first-child input'
  await tabTo(hex)
  await enter('bad')
  await press('Tab')
  await press('Shift+Tab')
  await checkFocus(hex)
  const error = await el('.at-colour-reading').textContent()
  assert.match(error, /six hex digits/)
  assert.equal(await el(hex).evaluate(n => document.getElementById(n.getAttribute('aria-describedby'))?.textContent), error)
  if (session) {
    const field = await focusedNode('textbox', 'Hex')
    assert.equal(field.description.value, error)
    assert.equal(field.properties.find(p => p.name === 'invalid').value.value, 'true')
  }
  await press('Escape')
  await checkWell()
  assert.equal(await el(hex).getAttribute('aria-describedby'), null)
  await tabTo(hex)
  await enter('bc97f2')
  await checkWell()
  assert.equal(await el('[data-layer=stars]').getAttribute('fill'), '#BC97F2')

  await visit('time')
  await tabTo('#timeBar input')
  const slider = el('#timeBar input')
  await press('ArrowRight')
  assert.equal(await slider.inputValue(), '37')
  if (session) {
    const node = await focusedNode('slider', 'Horizontal travel')
    assert.equal(node.value.value, 37)
    const text = node.properties.find(p => p.name === 'valuetext')?.value.value
    console.log('Chrome slider value text', text)
  }
  const view = await el('#paper svg').getAttribute('viewBox')
  const reading = await slider.getAttribute('aria-valuetext')
  assert.equal(reading, 'Frame 37 of 120 · +34 px')
  await page.keyboard.down('b')
  assert.equal(await el('#compare').getAttribute('aria-pressed'), 'true')
  assert.notEqual(await slider.getAttribute('aria-valuetext'), reading)
  await page.keyboard.up('b')
  assert.equal(await slider.getAttribute('aria-valuetext'), reading)
  assert.equal(await el('#paper svg').getAttribute('viewBox'), view)
  assert.equal(await el('#zoom').textContent(), '125%')

  await visit('buttons')
  await tabTo('#save')
  const [file] = await Promise.all([page.waitForEvent('download'), press('Enter')])
  const svg = readFileSync(await file.path(), 'utf8')
  assert.match(svg, /viewBox="0 0 800 800"/)
  assert.equal(svg.split('translate(-65 0)').length, 3)
  assert.match(svg, /#BC97F2/)
  assert.match(svg, /data-layer="birds"[^>]+opacity="0.5"/)
  await page.close()
}

// Scan the default controls at phone width, then finish a comparison without any drag.
async function point(page) {
  const el = selector => page.locator(selector)
  const tap = selector => el(selector).tap()
  let count = 0
  async function visit(name) {
    await tap('nav a[href="#' + name + '"]')
    await el('[data-page=' + name + ']').waitFor()
    const { targets, overflow } = await page.evaluate(() => {
      const targets = [...document.querySelectorAll('a, summary, button, input, select, .at-plane')]
        .filter(n => n.getClientRects().length && !n.matches(':disabled'))
        .map(n => {
          const { width, height } = n.getBoundingClientRect()
          return { name: n.id || n.getAttribute('aria-label') || n.localName, width, height }
        })
      const boxes = document.querySelectorAll('html, .stage, .panels, figure, section, #timeBar')
      return { targets, overflow: Array.from(boxes).some(n => n.scrollWidth > n.clientWidth + 1) }
    })
    assert.equal(overflow, false, name + ' needs horizontal scrolling')
    assert.deepEqual(targets.filter(t => t.width < 24 || t.height < 24), [], name + ' target size')
    count += targets.length
  }
  await visit('buttons')
  await visit('switches')
  await tap('#guides')
  await visit('hints')
  await visit('type')
  await visit('collection')
  await tap('#opacity input[value="50"]')
  await visit('workspace')
  await tap('#moreLayers')
  await tap('#resetLayers')
  await tap('#layerDialog [value=cancel]')
  await tap('#soloLayer')
  assert.equal(await el('[data-layer=stars]').getAttribute('opacity'), '0.5')
  await visit('precision')
  await tap('#offsetRow [data-step="1"]')
  assert.equal(await el('#pixels').inputValue(), '5')
  await visit('colour')
  await tap('.at-swatches button:nth-child(3)')
  await tap('.at-colour-actions .at-primary')
  assert.equal(await el('[data-layer=stars]').getAttribute('fill'), '#BC97F2')
  await visit('time')
  const slider = el('#timeBar input')
  await slider.tap()
  // At this width a tap can land a frame either side of the midpoint.
  const near = Number(await slider.inputValue())
  assert.ok(Math.abs(near - 60) <= 1)
  for (let frame = near; frame < 62; frame++) await tap('#timeBar .at-steps button:last-child')
  await tap('#compare')
  assert.equal(await slider.inputValue(), '62')
  assert.equal(await el('#version').textContent(), 'Reference')
  await tap('#compare')
  assert.equal(await el('#version').textContent(), 'Working')
  assert.equal(await slider.inputValue(), '62')
  console.log(count, 'target observations at 320 CSS pixels. Tap path passed.')
  await page.close()
}

// Measure a real track in the forced palette. A floating thumb alone covers very few columns.
async function trackContrast(page) {
  assert.ok(await page.evaluate(() => matchMedia('(forced-colors: active)').matches))
  for (const [section, selector] of [['precision', '#offset'], ['colour', '.at-hue']]) {
    await page.locator('a[href="#' + section + '"]').click()
    const track = page.locator(selector)
    await track.waitFor()
    await page.mouse.move(0, 0)
    if (capture) {
      const file = (gecko ? 'firefox' : 'chrome') + '-' + section
      await page.locator('[data-page=' + section + ']').screenshot({ path: '.local/' + file + '.png' })
    }
    const png = await track.screenshot()
    const samples = await page.evaluate(async data => {
      const image = await createImageBitmap(new Blob([data], { type: 'image/png' }))
      const canvas = document.createElement('canvas')
      canvas.width = image.width
      canvas.height = image.height
      const ctx = canvas.getContext('2d')
      ctx.drawImage(image, 0, 0)
      const pixels = ctx.getImageData(0, 0, image.width, image.height).data
      function pixel(x, y) {
        const i = 4 * (y * image.width + x)
        return '#' + Array.from(pixels.subarray(i, i + 3), v => v.toString(16).padStart(2, '0')).join('')
      }
      return Array.from({ length: image.width }, (_, x) => [
        pixel(x, 2), ...Array.from({ length: 15 }, (_, i) => pixel(x, Math.floor(image.height / 2) - 7 + i))
      ])
    }, new Uint8Array(png))
    const visible = samples.filter(([bg, ...line]) => line.some(fg => contrast(bg, fg) >= 3))
    console.log(selector, visible.length, 'of', samples.length, 'track columns cleared 3:1')
    assert.ok(visible.length >= samples.length * .75, selector + ' track disappeared in forced colours')
  }
  await page.close()
}

try {
  console.log(gecko ? 'Firefox' : 'Chrome', browser.version())
  await edit(await open(1440, 906))
  await edit(await open(860, 700, true))
  await point(await open(320, 640, false, true))
  const forced = await open(1440, 906)
  await forced.emulateMedia({ forcedColors: 'active' })
  await trackContrast(forced)
  assert.deepEqual(errors, [])
  console.log('Keyboard editing, recovery, comparison and SVG export passed.')
} finally {
  await browser.close()
}
