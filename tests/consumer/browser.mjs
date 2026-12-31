// SPDX-License-Identifier: GPL-3.0-or-later
import { checkRecipes } from './recipes.mjs'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { chromium } from 'playwright-core'

// Exercise the installed files as browser modules, without a web server.
export async function checkBrowser(folder) {
  const read = name => readFileSync(join(folder, name), 'utf8')
  const browser = await chromium.launch({ channel: 'chrome' })
  try {
    await checkRecipes(browser, folder)
    const page = await browser.newPage({ offline: true })
    const errors = []
    page.on('pageerror', e => errors.push(e.message))
    await page.setContent(`<html lang="en"><body>
      <div class="collection"></div>
      <fieldset><legend>View</legend>
        <div class="at-segments">
          <label><input type="radio" name="view" checked>Fit</label>
          <label><input type="radio" name="view">Detail</label>
          <label><input type="radio" name="view" disabled>Compare</label>
        </div>
      </fieldset>
      <label>Angle <input type="range" min="0" max="90" value="10"></label>
      <label>Degrees <input type="number" min="0" max="90" value="10"></label>
      <output></output>
      <button type="button" class="at-button" aria-describedby="hint">Reset</button>
      <span class="at-tooltip" role="tooltip" popover="manual" id="hint">Restore the saved reading.</span>
      <fieldset class="at-precision">
        <label>Rotation <span class="at-reading">
          <input type="number" min="-1" max="1" step="0.25" aria-describedby="message">°
        </span></label>
        <div class="at-adjust">
          <button type="button" class="at-button" data-step="-1">Less</button>
          <input type="range" aria-label="Rotation" aria-describedby="message">
          <button type="button" class="at-button" data-step="1">More</button>
        </div>
        <p id="message" role="status"></p>
      </fieldset>
    </body></html>`)
    for (const style of ['roles.css', 'collection.css', 'actions.css', 'precision.css', 'selection.css', 'colour.css', 'surfaces.css', 'time.css']) await page.addStyleTag({ content: read(style) })
    const backgrounds = await page.evaluate(() => {
      const root = document.documentElement
      root.style.background = 'var(--stage-background)'
      const values = ['graphite', 'blue', 'onyx', 'umber'].map(theme => {
        root.dataset.atTheme = theme
        return getComputedStyle(root).backgroundImage
      })
      delete root.dataset.atTheme
      root.style.removeProperty('background')
      return values
    })
    assert.equal(new Set(backgrounds).size, 4)
    assert.ok(!backgrounds.includes('none'))
    await page.evaluate(async ([collection, precision, actions, colour, surfaces, time, numbers]) => {
      const dependency = URL.createObjectURL(new Blob([numbers], { type: 'text/javascript' }))
      async function load(source) {
        const url = URL.createObjectURL(new Blob([source.replace('./numbers.js', dependency)], { type: 'text/javascript' }))
        try { return await import(url) } finally { URL.revokeObjectURL(url) }
      }
      window.time = await load(time)
      window.surfaces = await load(surfaces)
      window.bindColourPicker = (await load(colour)).bindColourPicker
      const { bindTooltip } = await load(actions)
      const trigger = document.querySelector('button')
      const hint = document.getElementById('hint')
      window.binding = bindTooltip(trigger, hint)
      const { bindCollection } = await load(collection)
      window.bindCollection = bindCollection
      const { bindPrecisionRange, bindPrecisionField, bindPrecisionRow } = await load(precision)
      URL.revokeObjectURL(dependency)
      let selected = 'a'
      window.parts = bindCollection(document.querySelector('.collection'), {
        items: [{ id: 'a', label: 'Dial', group: 'Face' }, { id: 'b', label: 'Moon', group: 'Face' }],
        name: 'parts', state: {}, read: () => selected, select(id) { selected = id },
        action(id, signal) {
          const pin = document.createElement('button')
          pin.className = 'at-button at-quiet'
          pin.textContent = id === 'a' ? 'Pin dial' : 'Pin moon'
          pin.disabled = id === 'b'
          pin.addEventListener('click', () => { window.pinned = id }, { signal })
          return pin
        }
      })
      const range = document.querySelector('[type=range]')
      const field = document.querySelector('[type=number]')
      const output = document.querySelector('output')
      let committed = 10
      const host = {
        read: () => committed,
        preview(n) { output.value = String(n) },
        commit() { committed = Number(output.value) },
        cancel() { output.value = String(committed) }
      }
      bindPrecisionRange(range, host)
      bindPrecisionField(field, { ...host, invalid: host.cancel, discard: host.cancel })
      const row = document.querySelector('.at-precision')
      window.angle = { value: 0, calls: 0 }
      window.rotation = bindPrecisionRow(row, {
        entry: {
          parse: text => /^-?\d+(,\d+)?$/.test(text) ? Number(text.replace(',', '.')) : null,
          format: n => n.toString().replace('.', ',')
        },
        read: () => window.angle.value,
        preview(n) { row.dataset.preview = String(n) },
        commit(n) {
          window.angle.calls++
          if (n !== 1) window.angle.value = n
        },
        format: n => n + '°',
        describe: (state, n) => state + ' ' + n
      })
    }, [read('collection.js'), read('precision.js'), read('actions.js'), read('colour.js'), read('surfaces.js'), read('time.js'), read('numbers.js')])
    assert.deepEqual(await page.evaluate(() => {
      const other = document.createElement('div')
      other.className = 'collection'
      other.innerHTML = '<div class="filters"></div>'
      document.body.append(other)
      const actual = [getComputedStyle(other).containerType, getComputedStyle(other.firstChild).display,
        getComputedStyle(document.querySelector('[data-at-collection]')).containerType]
      other.remove()
      return actual
    }), ['normal', 'block', 'inline-size'])
    const search = page.getByRole('searchbox', { name: 'Find parts' })
    await search.fill('moon')
    await search.press('Enter')
    assert.equal(await page.locator('.at-choices [aria-pressed=true]').textContent(), 'Moon')
    await search.fill('')
    const pin = page.getByRole('button', { name: 'Pin dial' })
    await pin.click()
    assert.equal(await page.evaluate(() => window.pinned), 'a')
    assert.equal(await page.locator('.at-choice[aria-pressed=true]').textContent(), 'Moon')
    await pin.press('ArrowDown')
    assert.ok(await page.getByRole('button', { name: 'Moon', exact: true }).evaluate(n => n === document.activeElement))
    await page.keyboard.press('Tab')
    assert.ok(await page.getByRole('radio', { name: 'Fit' }).evaluate(n => n === document.activeElement))
    await page.keyboard.press('ArrowRight')
    assert.ok(await page.getByRole('radio', { name: 'Detail' }).isChecked())
    assert.equal(await page.locator('.at-segments label').first().evaluate(n => n.offsetHeight), 44)
    const filter = page.getByRole('combobox', { name: 'Filter by group' })
    assert.ok(await filter.evaluate(n => {
      const expected = CSS.supports('appearance: base-select') && CSS.supports('selector(::picker(select))')
      return !expected || getComputedStyle(n).appearance === 'base-select'
    }))
    await filter.evaluate(node => { node.disabled = true })
    assert.ok(await filter.isDisabled())
    assert.equal(await page.evaluate(() => {
      const button = document.querySelector('.at-row-action')
      window.pinned = null
      window.parts.destroy()
      button.click()
      return window.pinned
    }), null)
    assert.equal(await page.locator('.collection > *').count(), 0)
    assert.equal(await page.locator('[data-at-collection]').count(), 0)
    await page.getByRole('slider', { name: 'Angle' }).focus()
    await page.keyboard.down('ArrowRight')
    const result = () => page.locator('output').textContent()
    assert.equal(await result(), '11')
    await page.keyboard.press('Escape')
    await page.keyboard.up('ArrowRight')
    assert.equal(await result(), '10')
    const field = page.getByRole('spinbutton', { name: 'Degrees' })
    await field.fill('25')
    await field.press('Enter')
    await page.evaluate(() => {
      window.dismissals = 0
      document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && !e.defaultPrevented) window.dismissals++
      })
    })
    await field.fill('30')
    await field.press('Escape')
    assert.equal(await page.evaluate(() => window.dismissals), 0)
    await field.press('Escape')
    assert.equal(await page.evaluate(() => window.dismissals), 1)
    await field.fill('95')
    assert.equal(await field.getAttribute('aria-invalid'), 'true')
    assert.equal(await result(), '25')
    const reset = page.getByRole('button', { name: 'Reset' })
    await reset.focus()
    assert.ok(await page.getByRole('tooltip').isVisible())
    await page.evaluate(() => window.binding.destroy())
    assert.ok(await page.getByRole('tooltip').isHidden())
    await field.focus()
    await reset.focus()
    assert.ok(await page.getByRole('tooltip').isHidden())
    const row = page.locator('.at-precision')
    const angle = row.getByRole('slider')
    const number = row.getByRole('spinbutton')
    assert.equal(await number.getAttribute('step'), await angle.getAttribute('step'))
    assert.equal(await angle.evaluate(node => node.offsetHeight), 44)
    await row.evaluate(node => { node.disabled = true })
    assert.ok(await angle.isDisabled() && await number.isDisabled() && await row.getByText('More').isDisabled())
    await row.evaluate(node => { node.disabled = false })
    await angle.focus()
    await page.keyboard.down('ArrowLeft')
    await page.keyboard.down('ArrowLeft')
    assert.equal(await number.inputValue(), '-0,5')
    assert.equal(await row.getAttribute('data-preview'), '-0.5')
    assert.equal(await page.evaluate(() => window.angle.calls), 0)
    await page.keyboard.up('ArrowLeft')
    await number.fill('-0,5')
    await number.press('Enter')
    assert.deepEqual(await page.evaluate(() => window.angle), { value: -0.5, calls: 1 })
    await number.fill('1')
    await number.press('Enter')
    assert.equal(await row.getByRole('status').textContent(), 'rejected -0.5')
    assert.equal(await row.getAttribute('data-preview'), '-0.5')
    assert.equal(await number.inputValue(), '-0,5')
    await number.fill('0,25')
    await page.evaluate(() => { window.angle.value = -1; window.rotation.refresh() })
    assert.equal(await row.getAttribute('data-preview'), '-1')
    assert.equal(await angle.getAttribute('aria-valuetext'), '-1°')
    await row.getByText('Less').evaluate(button => button.click())
    assert.equal(await number.inputValue(), '-1')
    await row.getByText('More').click()
    assert.equal(await number.inputValue(), '-0,75')
    await number.fill('0,5')
    await page.evaluate(() => window.rotation.destroy())
    assert.equal(await number.getAttribute('type'), 'number')
    assert.equal(await number.inputValue(), '-0.75')
    assert.equal(await row.getAttribute('data-preview'), '-0.75')
    await row.getByText('More').click()
    await number.fill('0')
    await number.press('Enter')
    await angle.press('ArrowRight')
    assert.deepEqual(await page.evaluate(() => window.angle), { value: -0.75, calls: 3 })
    await checkColour(page)
    await checkSurfaces(page)
    await checkTime(page)
    await checkArtwork(page)
    assert.deepEqual(errors, [])
    console.log('The installed collection, range, field, property row, tooltip, colour picker, workspace surfaces and timeline passed in Chrome.')
  } finally {
    await browser.close()
  }
}

async function checkColour(page) {
  await page.evaluate(() => {
    const root = document.createElement('fieldset')
    root.className = 'at-colour'
    const existing = document.createElement('span')
    existing.id = 'at-colour-status-1'
    document.body.append(existing)
    document.body.append(root)
    let accepted = '#000000'
    window.receipts = []
    window.picker = window.bindColourPicker(root, {
      wells: ['paper'], palette: ['#000000', '#FFFFFF', '#112233'],
      messages: {
        degrees: n => n + ' degrees',
        reading: (name, code) => name + ' ' + code,
        well: () => 'Paper', name: hex => hex === '#FFFFFF' ? 'White' : 'Ink',
        palette: 'Colours', hex: 'Hex', hue: 'Hue', saturation: 'Saturation', brightness: 'Brightness',
        apply: 'Apply', cancel: 'Cancel', invalidHex: 'Use six digits', invalidPercent: 'Use 0–100',
        preview: value => 'Preview ' + value, rejected: value => 'Kept ' + value
      },
      read: () => accepted,
      preview(id, value) { root.dataset[id] = value },
      commit(id, value) {
        window.receipts.push([id, value])
        if (value !== '#112233') accepted = value
      }
    })
  })
  const root = page.locator('.at-colour')
  const hex = root.getByRole('textbox')
  assert.match(await root.getByRole('slider').getAttribute('aria-valuetext'), / degrees$/)
  const white = root.getByRole('button', { name: 'White #FFFFFF' })
  const receipts = () => page.evaluate(() => window.receipts)
  await root.evaluate(node => { node.disabled = true })
  assert.ok(await white.isDisabled() && await hex.isDisabled())
  await root.evaluate(node => { node.disabled = false })
  await hex.fill('invalid')
  const description = await hex.getAttribute('aria-describedby')
  assert.ok(description)
  assert.equal(await page.locator('#' + description).textContent(), 'Use six digits')
  await hex.fill('ffeedd')
  assert.equal(await hex.getAttribute('aria-describedby'), null)
  await white.click()
  assert.equal(await root.getAttribute('data-paper'), '#FFFFFF')
  assert.deepEqual(await receipts(), [])
  const apply = root.getByRole('button', { name: 'Apply' })
  await apply.click()
  assert.ok(await apply.isDisabled())
  assert.deepEqual(await receipts(), [['paper', '#FFFFFF']])
  await hex.fill('112233')
  await hex.press('Enter')
  assert.equal(await root.getByRole('status').textContent(), 'Kept White #FFFFFF')
  assert.equal(await root.getAttribute('data-paper'), '#FFFFFF')
  await hex.fill('#ABCDEF')
  await page.evaluate(() => {
    const button = document.querySelector('.at-swatches button')
    window.picker.destroy()
    button.click()
  })
  assert.equal(await root.getAttribute('data-paper'), '#FFFFFF')
  assert.equal(await root.locator('> *').count(), 0)
  assert.deepEqual(await receipts(), [['paper', '#FFFFFF'], ['paper', '#112233']])
}

async function checkSurfaces(page) {
  await page.evaluate(() => {
    const root = document.createElement('section')
    root.className = 'at-inspector'
    root.setAttribute('aria-label', 'Print')
    root.innerHTML = `<div class="at-toolbar" role="toolbar" aria-label="View">
      <button type="button">Fit</button>
      <button class="at-button" type="button" disabled>Zoom</button>
      <button type="button">Options</button>
    </div>
    <div popover="auto" class="at-popover" id="options">
      <button type="button" autofocus aria-haspopup="dialog">Clear guides</button>
      <dialog id="clear" class="at-dialog" aria-label="Clear guides?">
        <form method="dialog"><button autofocus>Cancel</button></form>
      </dialog>
    </div>`
    document.body.append(root)
    const [bar, pop] = root.children
    const { bindToolbar, bindSurface } = window.surfaces
    window.workspace = [
      bindToolbar(bar), bindSurface(bar.lastElementChild, pop),
      bindSurface(pop.firstElementChild, pop.lastElementChild)
    ]
  })
  const toolbar = page.getByRole('toolbar')
  const fit = toolbar.getByText('Fit')
  const options = toolbar.getByText('Options')
  const zoom = toolbar.getByText('Zoom')
  const focused = node => node.evaluate(n => n === document.activeElement)
  await fit.press('ArrowRight')
  assert.ok(await focused(options))
  await zoom.evaluate(n => { n.disabled = false })
  await options.press('ArrowLeft')
  assert.ok(await focused(zoom))
  await zoom.evaluate(n => { n.hidden = true })
  assert.ok(await zoom.isHidden())
  assert.equal(await fit.getAttribute('tabindex'), '0')
  await options.click()
  await page.getByText('Clear guides', { exact: true }).click()
  assert.ok(await page.locator('#clear').isVisible())
  await page.evaluate(() => {
    const [bar, pop, dialog] = window.workspace
    pop.destroy()
    dialog.destroy()
    bar.destroy()
  })
  assert.ok(await page.locator('#clear').isHidden())
  assert.ok(await page.locator('#options').isHidden())
  assert.equal(await options.getAttribute('tabindex'), null)
  await options.click()
  assert.ok(await page.locator('#options').isHidden())
  await fit.press('ArrowRight')
  assert.ok(await focused(fit))
}


async function checkTime(page) {
  await page.evaluate(() => {
    const scope = document.createElement('section')
    scope.id = 'motion'
    scope.innerHTML = `<button type="button" class="at-button at-compare">Compare</button>
      <label>Notes <input></label><fieldset><div class="at-timeline"></div></fieldset>`
    document.body.append(scope)
    const button = scope.querySelector('button')
    const root = scope.querySelector('.at-timeline')
    const { bindTimeline, bindComparison } = window.time
    const state = window.playback = { frame: 1, running: false, reference: false }
    const messages = {
      play: 'Play', pause: 'Pause', previous: 'Back', next: 'Forward', label: 'Level',
      time: s => s + ' s', frame: (n, last) => n + '/' + last, rate: n => n + ' fps'
    }
    const line = state.line = bindTimeline(root, {
      samples: [0, .25, 1], rate: 24, messages,
      read: () => state.frame,
      seek: frame => { state.frame = frame },
      running: active => { state.running = active },
      clock: { now: () => 0, request: tick => { state.tick = tick; return 0 }, cancel: () => {} }
    })
    state.compare = bindComparison(button, { scope, change: value => { state.reference = value } })
    state.frame = 2
    line.refresh()
    line.translate({ ...messages, label: 'Intensity' })
  })
  const scope = page.locator('#motion')
  const slider = scope.getByRole('slider', { name: 'Intensity' })
  const compare = scope.getByRole('button', { name: 'Compare' })
  const reference = () => page.evaluate(() => window.playback.reference)
  assert.equal(await slider.getAttribute('aria-valuetext'), '2/2')
  await assert.rejects(page.evaluate(() => window.playback.line.setTrace([.1, .2])), /one sample/)
  await page.evaluate(() => window.playback.line.setTrace([.75, .5, .25]))
  assert.equal(await slider.inputValue(), '2')
  await scope.getByLabel('Notes').focus()
  await page.keyboard.down('b')
  assert.equal(await reference(), false)
  await page.keyboard.up('b')
  await slider.focus()
  await page.keyboard.down('b')
  assert.equal(await reference(), true)
  await page.evaluate(() => window.dispatchEvent(new Event('blur')))
  assert.equal(await reference(), false)
  await page.keyboard.up('b')
  await scope.locator('fieldset').evaluate(n => { n.disabled = true })
  assert.ok(await slider.isDisabled())
  await scope.locator('fieldset').evaluate(n => { n.disabled = false })
  await scope.getByRole('button', { name: 'Play' }).click()
  assert.equal(await slider.inputValue(), '0')
  await page.evaluate(() => window.playback.tick(50))
  assert.equal(await slider.inputValue(), '1')
  await compare.click()
  assert.equal(await reference(), true)
  assert.deepEqual(await page.evaluate(() => {
    const state = window.playback
    state.compare.destroy()
    state.line.destroy()
    state.tick(500)
    return [state.frame, state.reference, state.running]
  }), [1, false, false])
  await compare.click()
  assert.equal(await reference(), false)
  assert.equal(await compare.getAttribute('aria-pressed'), null)
  assert.equal(await scope.getByRole('slider').count(), 0)
}

async function checkArtwork(page) {
  await page.evaluate(() => {
    const root = document.createElement('section')
    root.style.cssText = 'width:350px;height:370px;--at-cell-width:100px'
    document.body.replaceChildren(root)
    let selected = '0'
    window.images = []
    window.library = window.bindCollection(root, {
      name: 'colours', state: {}, layout: 'grid',
      items: ['Red', 'Red', 'Blue', 'Gold', 'Rose'].map((label, i) =>
        ({ id: String(i), label, group: 'Paint', disabled: i === 1 })),
      read: () => selected, select(id) { selected = id },
      artwork(id, signal) {
        window.lifetime = signal
        const node = document.createElement('canvas')
        node.dataset.id = id
        window.images.push(node)
        return node
      }
    })
  })
  const field = page.getByRole('searchbox', { name: 'Find colours' })
  const focused = () => page.evaluate(() => document.activeElement.querySelector('canvas')?.dataset.id)
  await field.press('ArrowDown')
  await page.keyboard.press('ArrowRight')
  assert.equal(await focused(), '2')
  await page.keyboard.press('ArrowDown')
  assert.equal(await focused(), '4')
  await page.locator('section').evaluate(el => { el.style.width = '250px' })
  await page.keyboard.press('ArrowUp')
  assert.equal(await focused(), '2')
  await page.keyboard.press('Enter')
  await field.fill('red')
  await page.evaluate(() => { window.library.setLayout('list'); window.library.keepVisible() })
  const rows = page.getByRole('group', { name: 'colours' }).getByRole('button')
  assert.equal(await rows.count(), 2)
  assert.ok(await rows.nth(1).isDisabled())
  await page.evaluate(() => window.library.showSelected(true))
  assert.equal(await focused(), '2')
  assert.equal(await field.inputValue(), '')
  assert.ok(await page.evaluate(() => window.images.length === 5 && window.images.every(node => node.isConnected)))
  await page.evaluate(() => window.library.destroy())
  assert.ok(await page.evaluate(() => window.lifetime.aborted && window.images.every(node => !node.isConnected)))
}
