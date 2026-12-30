// SPDX-License-Identifier: GPL-3.0-or-later
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

export async function checkRecipes(browser, folder) {
  const page = await browser.newPage({ offline: true })
  page.setDefaultTimeout(4000)
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  await page.goto(new URL('../../showcase/index.html#buttons', import.meta.url).href)
  const samples = new Map()
  const el = selector => page.locator(selector)
  const links = await el('nav a').evaluateAll(nodes => nodes.map(n => n.hash))
  assert.equal(links.length, 9)
  for (const locale of ['en', 'fr', 'ar']) {
    await el('#language').selectOption(locale)
    for (const hash of links) {
      await el('nav a[href="' + hash + '"]').click()
      await el('[data-page="' + hash.slice(1) + '"]').waitFor()
      await el('summary').press('Enter')
      assert.equal(await el('#integrate').getAttribute('aria-expanded'), 'false')
      await el('#integrate').press('Space')
      await el('#recipe').waitFor()
      for (const node of await el('#notes :is(h2,p,code,button)').all()) {
        assert.ok(await node.isVisible() && (await node.textContent()).trim(), locale + ' ' + hash)
      }
      const blocks = await el('#recipe code').allTextContents()
      if (locale === 'en') samples.set(hash, blocks)
      else assert.deepEqual(blocks, samples.get(hash))
      await el('#integrate').press('Space')
      assert.ok(await el('#recipe').isHidden())
    }
  }

  // Resolve only the installed exports. Serve everything from disk, including private siblings.
  const { exports, name } = JSON.parse(readFileSync(join(folder, 'package.json')))
  const imports = {}
  const files = new Set(['/numbers.js'])
  for (const [field, target] of Object.entries(exports)) {
    const path = (target.import ?? target).slice(1)
    imports[name + field.slice(1)] = path
    files.add(path)
  }
  let source
  await page.route('**/*', route => {
    const path = new URL(route.request().url()).pathname
    if (path === '/') return route.fulfill({ contentType: 'text/html', body: source })
    if (!files.has(path) && !/^\/fonts\/[\w.-]+\.woff2$/.test(path)) {
      errors.push(path)
      return route.abort()
    }
    return route.fulfill({ path: join(folder, path) })
  })
  for (const [hash, [html, js]] of samples) {
    if (hash === '#hints' || hash === '#switches') {
      assert.deepEqual([html, js], samples.get('#buttons'))
      continue
    }
    let styles = ''
    const code = js.replace(/^import '([^']+\.css)'$/gm, (_, id) => {
      assert.ok(imports[id], id)
      styles += '<link rel="stylesheet" href="' + imports[id] + '">'
      return ''
    })
    source = '<!doctype html><html lang="en"><meta charset="utf-8">' + styles +
      '<script type="importmap">' + JSON.stringify({ imports }) + '</script><body>' +
      html + '<script type="module">' + code + '</script>'
    await page.goto('https://example.org/?sample=' + hash.slice(1))
    assert.deepEqual(errors, [], hash + ' failed: ' + errors.join(', '))
    if (hash === '#buttons') {
      await el('[role=switch]').press('Space')
      assert.equal(await el('[role=switch]').isChecked(), false)
      await el('#zoom').press('Escape')
      assert.ok(await el('#hint').isHidden())
    } else if (hash === '#precision') {
      const field = el('[type=number]')
      for (const value of ['12', '80']) {
        await field.fill(value)
        await field.press('Enter')
        assert.equal(await el('#reading').textContent(), '12°')
      }
      assert.equal(await field.getAttribute('aria-invalid'), 'true')
      await field.press('Escape')
      assert.equal(await field.inputValue(), '12')
    } else if (hash === '#collection') {
      await el('input[type=search]').fill('moon')
      await el('input[type=search]').press('Enter')
      assert.ok(await page.getByText('Moon disc', { exact: true }).isVisible())
    } else if (hash === '#workspace') {
      await el('#more').click()
      await el('#clear').click()
      await el('[value=clear]').click()
      assert.equal(await el('#result').textContent(), 'Guides cleared')
    } else if (hash === '#time') {
      await el('.at-compare').click()
      assert.equal(await el('#distance').textContent(), '25%')
    } else if (hash === '#colour') {
      await page.getByRole('button', { name: /Orchid/ }).click()
      assert.equal(await el('#cloth').getAttribute('fill'), '#BC97F2')
      await page.keyboard.press('Escape')
      assert.equal(await el('#cloth').getAttribute('fill'), '#254661')
    } else if (hash === '#type') {
      assert.match(await el('h2').evaluate(n => getComputedStyle(n).fontFamily), /Newsreader/)
    }
  }
  assert.deepEqual(errors, [])
  await page.close()
  console.log('Verified the showcase instructions in three languages and ran the displayed recipes.')
}
