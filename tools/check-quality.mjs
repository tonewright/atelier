// SPDX-License-Identifier: GPL-3.0-or-later
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { platform, release, arch } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright-core'
import { compareViews } from './check-views.mjs'

const baseline = '205688367a83904b0f99f6afb1c37fcba05dea75'
const viewport = { width: 1440, height: 906 }
const args = ['--disable-gpu', '--disable-partial-raster']
const cases = ['buttons', 'switches', 'hints', 'precision', 'collection', 'colour', 'type', 'workspace', 'time']
const scenes = ['Studio', 'Parts', 'Materials', 'Physics', 'Lighting', 'Review']

async function recover(page) {
  const field = page.locator('#number')
  await field.fill('175')
  assert.equal(await page.textContent('#zoom'), '175%')
  await field.press('Escape')
  assert.equal(await field.inputValue(), '125', 'Escape failed to restore the saved reading')
  assert.equal(await page.textContent('#zoom'), '125%')
  assert.ok(await field.evaluate(node => document.activeElement === node))
}

async function capture(browser, root, folder) {
  mkdirSync(folder)
  const page = await browser.newPage({ viewport, offline: true, deviceScaleFactor: 1, locale: 'en-US' })
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('requestfailed', r => errors.push(r.resourceType() + ' failed'))
  page.setDefaultTimeout(5000)
  async function shot(name) {
    await page.mouse.move(0, 0)
    await page.evaluate(() => document.fonts.ready)
    await page.screenshot({ path: join(folder, name + '.png'), animations: 'disabled', caret: 'hide' })
    assert.deepEqual(errors, [])
  }
  async function open(path, hash) {
    // Force a new document even for fragment-only navigation.
    await page.goto('about:blank')
    await page.goto(pathToFileURL(join(root, path, 'index.html')).href + '#' + hash)
    await page.evaluate(() => document.fonts.ready)
  }
  for (const scene of scenes) {
    await open('examples/visuals', 'scene=' + scene)
    await page.locator('nav [data-scene="' + scene + '"][aria-current=true]').waitFor()
    assert.deepEqual(await page.evaluate(() => [...document.fonts].map(f => f.status)), Array(3).fill('loaded'))
    await shot('study-' + scene)
  }
  await open('examples/visuals', 'scene=Physics&labels=long&surface=solid&density=compact')
  await shot('long-labels')
  for (const name of cases) {
    await open('showcase', name)
    await page.locator('[data-page="' + name + '"]').waitFor()
    await shot(name)
    if (name === 'time') {
      await page.getByRole('button', { name: 'Compare', exact: true }).click()
      await shot('comparison')
    }
    if (name === 'buttons') {
      await page.hover('#save')
      await page.screenshot({ path: join(folder, 'hover.png'), animations: 'disabled' })
    }
  }
  await open('showcase', 'precision')
  const field = page.locator('#number')
  await field.fill('125')
  await field.press('Enter')
  await field.fill('175')
  await shot('preview')
  await recover(page)
  await shot('recovered')
  await page.selectOption('#language', 'ar')
  await shot('rtl')
  return page
}

async function measure(page) {
  await page.selectOption('#language', 'en')
  return page.evaluate(async () => {
    const field = document.querySelector('#number')
    const caption = document.querySelector('#zoom')
    const tick = () => new Promise(resolve => requestAnimationFrame(() => resolve(performance.now())))
    const input = []
    const frames = []
    field.focus()
    let last = await tick()
    for (let i = 0; i < 70; ++i) {
      const start = performance.now()
      field.value = i % 2 ? '125' : '175'
      field.dispatchEvent(new Event('input', { bubbles: true }))
      if (caption.textContent !== field.value + '%') throw Error('Preview missing')
      caption.getBoundingClientRect()
      const elapsed = performance.now() - start
      const now = await tick()
      if (i >= 10) {
        input.push(elapsed)
        frames.push(now - last)
      }
      last = now
    }
    function stats(values) {
      values.sort((a, b) => a - b)
      return { median: +values[29].toFixed(2), p95: +values[56].toFixed(2) }
    }
    return { inputAndLayoutMs: stats(input), frameIntervalMs: stats(frames) }
  })
}

mkdirSync('.local', { recursive: true })
const run = mkdtempSync('.local/quality-')
const source = join(run, 'source')
const before = join(run, 'reference')
const after = join(run, 'candidate')
const archive = join(run, 'source.tar')
mkdirSync(source)
execFileSync('git', ['archive', '--format=tar', '--output=' + archive, baseline, 'examples',
  'showcase', 'controls', 'foundations', 'patterns'])
execFileSync('tar', ['-xf', archive, '-C', source])
const browser = await chromium.launch({ channel: 'chrome', args })
try {
  const reference = await capture(browser, source, before)
  await reference.close()
  const page = await capture(browser, '.', after)
  const comparison = compareViews(before, after)
  assert.deepEqual(comparison.failures, [], 'Review ' + run + ' ' + comparison.failures.join(', '))
  console.log(comparison.count + ' exact comparisons against ' + baseline)
  const report = { platform: [platform(), release(), arch()], chrome: browser.version(), args,
    viewport, scale: 1, locale: 'en-US', ...await measure(page) }
  writeFileSync(join(run, 'report.json'), JSON.stringify(report, null, 2) + '\n')
  console.log(report, run)

  // Prove both checks fail on an otherwise working document.
  const mutation = join(run, 'changed')
  mkdirSync(mutation)
  const change = await page.addStyleTag({ content: 'body { outline: 4px solid red; outline-offset: -4px }' })
  const original = join(run, 'original')
  mkdirSync(original)
  const snap = dir => page.screenshot({ path: join(dir, 'edit.png'), animations: 'disabled' })
  await snap(mutation)
  await change.evaluate(node => node.remove())
  await snap(original)
  assert.deepEqual(compareViews(original, mutation).failures, ['Mismatch edit.png'])
  await page.locator('#number').press('Escape')
  await recover(page)
  await page.evaluate(() => window.addEventListener('keydown', e => {
    if (e.key === 'Escape') e.stopImmediatePropagation()
  }, true))
  await assert.rejects(recover(page), /Escape failed/)
  console.log('Detected a visual change and a blocked Escape.')
} finally {
  await browser.close()
  rmSync(source, { recursive: true, force: true })
  rmSync(archive)
}
