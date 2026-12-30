// SPDX-License-Identifier: GPL-3.0-or-later
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { resolve, source } from '../tools/roles.mjs'

const workspace = new URL('../patterns/workspace/', import.meta.url)
const foundations = new URL('../foundations/', import.meta.url)
const asset = (path, base = workspace) => readFileSync(new URL(path, base))

test('workspace CSS loads local styles with defined custom properties', () => {
  const bundle = asset('workspace.css').toString().replace(/@import "([^"]+)";/g,
    (_, file) => asset(file).toString())
  const defined = new Set([...bundle.matchAll(/(--[\w-]+):/g)].map(match => match[1]))
  for (const [, name] of bundle.matchAll(/var\((--[\w-]+)/g)) {
    assert.ok(defined.has(name), 'Undefined workspace property ' + name)
  }
  for (const name of ['--control-height', '--control-text-base', '--control-font-ui']) {
    assert.ok(defined.has(name), 'Missing host metric ' + name)
  }
})

test('the three workspace font sources match the original variable fonts', () => {
  const files = [...asset('fonts.css', foundations).toString().matchAll(/url\(([^)]+)\)/g)].map(match => match[1])
  const hashes = files.map(file => createHash('sha256').update(asset(file, foundations)).digest('hex'))
  assert.deepEqual(hashes.sort(), [
    '54195c9aabdb9df6d5a8ab052290cefc4bb5374982399ef0eebeaa0d67396f80',
    'd04b5b6a934494e5edf6cc6a4fcf32bb2bdd62d7fe9d0c798e09c0184fcb8f29',
    'f67a6eea1e7e81907824a3dfbde8cc1a393376e707b5e0f032b7e23c5a47973c'
  ])
})

test('preserve the workspace palette and comparison glyph fallback', () => {
  const values = resolve(source)
  for (const [name, colour] of Object.entries({
    'surface.canvas': '#0a0b0f', 'surface.panel': '#15171e', 'text.main': '#eceef2',
    'text.quiet': '#a8aebd', 'state.selection': '#d9c08a', 'stage.orbit': '#d9c08a',
    'stage.haze': '#a3b4d8', 'stage.falloff': '#22252e', 'stage.raised': '#1b1e26'
  })) assert.equal(values.get(name), colour, name)
  assert.equal(values.get('face.workspace'), '"IBM Plex Sans"')
  assert.equal(values.get('face.title'), '"Newsreader", "Georgia", serif')
})
