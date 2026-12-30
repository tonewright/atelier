// SPDX-License-Identifier: GPL-3.0-or-later
// Optional browser pass. The dependency-free repository checks run separately.
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
import { chromium } from 'playwright-core'
import { scenes } from '../examples/visuals/settings.js'

const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage({ offline: true, locale: 'en-US', deviceScaleFactor: 1 })
const errors = []
page.on('pageerror', e => errors.push(e.message))
page.on('requestfailed', r => errors.push(r.resourceType() + ' failed to load'))
page.setDefaultTimeout(10000)

const start = new URL('../examples/visuals/index.html', import.meta.url)
const open = async hash => {
  await page.goto(start.href + '#' + hash)
  await page.evaluate(() => document.fonts.ready)
}
const choose = name => page.locator(`nav [data-scene="${name}"]`).click()
const display = async settings => {
  await page.locator('#options').click()
  for (const [name, value] of Object.entries(settings)) {
    await page.locator('#' + name).selectOption(value)
  }
  await page.locator('#display .done').click()
}

async function checkFit(label) {
  const issues = await page.evaluate(() => {
    const problems = []
    const floor = document.querySelector('.floor').getBoundingClientRect()
    for (const el of document.querySelectorAll('html,header,footer,.left,nav,aside,.value,.stat,.scope,.distance,.transport,#playback,#frameActions,.chapter,.room')) {
      if (!el.clientWidth) continue
      if (el.scrollWidth > el.clientWidth + 1) problems.push((el.className || el.tagName) + ' overflows')
      if (el.scrollHeight > el.clientHeight + 1) problems.push((el.className || el.tagName) + ' scrolls')
    }
    const nav = document.querySelector('nav').getBoundingClientRect()
    const inspector = document.querySelector('aside').getBoundingClientRect()
    for (const art of document.querySelectorAll('.model:not([hidden]) .art')) {
      const rect = art.getBoundingClientRect()
      if (rect.height < 50 || rect.top < floor.top || rect.bottom > floor.bottom) problems.push('art outside stage')
      if (rect.left < nav.right || rect.right > inspector.left) problems.push('art intersects controls')
    }
    return problems
  })
  assert.deepEqual(issues, [], label + ' — ' + issues.join(', '))
}

try {
  await page.setViewportSize({ width: 1440, height: 906 })
  await open('')
  const faces = await page.evaluate(() => [...document.fonts].map(face => face.status))
  assert.deepEqual(faces, ['loaded', 'loaded', 'loaded'])
  if (process.argv.includes('--preview')) {
    mkdirSync('.local', { recursive: true })
    await page.mouse.move(0, 0)
    await page.screenshot({ path: '.local/lunaria.png', animations: 'disabled' })
  }
  const chapterHeight = () => page.locator('nav .chapter').first().evaluate(el => el.offsetHeight)
  const surface = () => page.locator('aside').evaluate(el => getComputedStyle(el).backgroundColor)
  const regular = await chapterHeight()
  const automatic = await surface()
  assert.match(await page.locator('h1').evaluate(el => getComputedStyle(el).fontFamily), /Newsreader/)
  assert.equal(await page.locator('html').getAttribute('data-density'), 'regular')
  assert.equal(await page.locator('html').getAttribute('data-surface'), 'auto')
  await display({ density: 'compact' })
  assert.ok(await chapterHeight() < regular)
  assert.equal(await surface(), automatic)
  await display({ density: 'regular', surface: 'solid' })
  assert.equal(await chapterHeight(), regular)
  assert.equal(await surface(), 'rgb(21, 23, 30)')
  const trials = { type: 'fallback', labels: 'long', surface: 'solid', motion: 'reduced', density: 'compact' }
  for (const [width, height] of [[860,700],[1000,700],[1280,800],[1440,906],[1920,1080]]) {
    await page.setViewportSize({ width, height })
    for (const mode of ['study', 'workspace', 'pilot']) {
      for (const trial of [false, true]) {
        await page.locator('#reset').click()
        await display({ mode, ...(trial ? trials : {}) })
        for (const name of scenes) {
          await choose(name)
          const label = `${mode} ${width} × ${height} ${name} ${trial ? 'trial' : 'regular'}`
          await checkFit(label)
          if (name === 'Physics') {
            await page.locator('#amplitude').press('End')
            await page.locator('#damping').press('Home')
            await page.locator(mode === 'study' ? '#peak' : '#jumpPeak').click()
            assert.equal(await page.locator('.distance output').textContent(), '+36.0°')
            await checkFit(label + ' positive limit')
            await page.locator('#scrub').press('Home')
            for (let i = 0; i < 27; i++) await page.locator('#scrub').press('ArrowRight')
            assert.equal(await page.locator('.distance output').textContent(), '−36.0°')
            await checkFit(label + ' negative limit')
          }
        }
      }
    }
    console.log(`${width} × ${height} passed regular and combined settings in all layouts`)
  }

  await display({ mode: 'study' })
  await page.locator('[data-action="color:Iris"]').click()
  await page.locator('[data-tone=light]').click()
  await page.locator('#baseline').click()
  assert.equal(await page.locator('html').getAttribute('data-type'), 'pair')
  assert.equal(await page.locator('.current').getAttribute('data-color'), 'Iris')
  assert.equal(await page.locator('.stage').getAttribute('data-tone'), 'light')
  await page.locator('#baseline').click()
  assert.equal(await page.locator('html').getAttribute('data-type'), 'fallback')
  await page.locator('#reset').click()
  await display({ type: 'single' })
  assert.match(await page.locator('h1').evaluate(el => getComputedStyle(el).fontFamily), /Plex/)
  await page.locator('#reset').click()
  const animationTime = () => page.locator('.current .drawing').evaluate(el => getComputedStyle(el).transitionDuration)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  assert.notEqual(await animationTime(), '0s')
  const inspector = await page.locator('aside').boundingBox()
  await display({ motion: 'reduced', surface: 'solid' })
  assert.equal(await animationTime(), '0s')
  assert.deepEqual(await page.locator('aside').boundingBox(), inspector)
  assert.equal(await page.locator('aside').evaluate(el => getComputedStyle(el).backgroundColor), 'rgb(21, 23, 30)')
  await page.locator('#reset').click()
  await page.emulateMedia({ reducedMotion: 'reduce', forcedColors: 'active' })
  await choose('Physics')
  await page.locator('#damping').press('Tab')
  assert.equal(await animationTime(), '0s')
  await checkFit('forced colours')
  assert.deepEqual(errors, [])
  console.log('Baseline, alternate type, reduced motion and forced-colour layout passed.')
} finally {
  await page.close()
  await browser.close()
}
