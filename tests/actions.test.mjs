// SPDX-License-Identifier: GPL-3.0-or-later
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { hintPosition } from '../controls/actions.js'
import { contrast, resolve, source } from '../tools/roles.mjs'

test('hints clear the trigger and fit both inline edges', () => {
  const hint = { width: 180, height: 56 }
  const screen = { width: 320, height: 480 }
  const nearStart = { top: 16, bottom: 60, left: 0, right: 44 }
  const nearEnd = { top: 430, bottom: 474, left: 276, right: 320 }
  const first = hintPosition(nearStart, hint, screen)
  const last = hintPosition(nearEnd, hint, screen)
  assert.ok(first.top > nearStart.bottom && first.left > 0)
  assert.ok(last.top + hint.height < nearEnd.top && last.left + hint.width < screen.width)
})

test('command text, switch states and keyboard focus have distinct contrast on dark surfaces', () => {
  const roles = resolve(source)
  function check(a, b, floor) {
    const ratio = contrast(roles.get(a), roles.get(b))
    assert.ok(ratio >= floor, a + ' against ' + b + ' at ' + ratio)
  }
  check('text.main', 'surface.panel', 4.5)
  check('text.main', 'surface.hover', 4.5)
  check('text.inverse', 'state.selection', 4.5)
  check('text.quiet', 'surface.canvas', 3)
  check('surface.border', 'surface.panel', 3)
  check('state.focus', 'state.edge', 3)
})
