// SPDX-License-Identifier: GPL-3.0-or-later
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { chromium } from 'playwright-core'

// Exercise the installed files as browser modules, without a web server.
export async function checkBrowser(folder) {
  const read = name => readFileSync(join(folder, name), 'utf8')
  const browser = await chromium.launch({ channel: 'chrome' })
  try {
    const page = await browser.newPage({ offline: true })
    const errors = []
    page.on('pageerror', e => errors.push(e.message))
    await page.setContent(`<html lang="en"><body>
      <div class="collection"></div>
      <label>Angle <input type="range" min="0" max="90" value="10"></label>
      <label>Degrees <input type="number" min="0" max="90" value="10"></label>
      <output></output>
    </body></html>`)
    for (const style of ['roles.css', 'collection.css']) await page.addStyleTag({ content: read(style) })
    await page.evaluate(async ([collection, precision]) => {
      async function load(source) {
        const url = URL.createObjectURL(new Blob([source], { type: 'text/javascript' }))
        try { return await import(url) } finally { URL.revokeObjectURL(url) }
      }
      const { bindCollection } = await load(collection)
      const { bindPrecisionRange, bindPrecisionField } = await load(precision)
      let selected = 'a'
      bindCollection(document.querySelector('.collection'), {
        items: [{ id: 'a', label: 'Dial', group: 'Face' }, { id: 'b', label: 'Moon', group: 'Face' }],
        name: 'parts', state: {}, read: () => selected, select(id) { selected = id }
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
    }, [read('collection.js'), read('precision.js')])
    const search = page.getByRole('searchbox', { name: 'Find parts' })
    await search.fill('moon')
    await search.press('Enter')
    assert.equal(await page.locator('.choices [aria-pressed=true]').textContent(), 'Moon')
    await page.getByRole('slider').focus()
    await page.keyboard.down('ArrowRight')
    const result = () => page.locator('output').textContent()
    assert.equal(await result(), '11')
    await page.keyboard.press('Escape')
    await page.keyboard.up('ArrowRight')
    assert.equal(await result(), '10')
    const field = page.getByRole('spinbutton')
    await field.fill('25')
    await field.press('Enter')
    await field.fill('95')
    assert.equal(await field.getAttribute('aria-invalid'), 'true')
    assert.equal(await result(), '25')
    assert.deepEqual(errors, [])
    console.log('The installed collection, range and field passed in Chrome.')
  } finally {
    await browser.close()
  }
}
