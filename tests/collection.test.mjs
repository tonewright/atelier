// SPDX-License-Identifier: GPL-3.0-or-later
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { indexChoices } from '../controls/collection.js'

test('search respects the language of the collection', () => {
  const part = { id: 'a', label: 'Işık', group: 'Gövde' }
  assert.deepEqual(indexChoices([part], 'tr')('ışık'), [part])
})

test('accent folding for Latin text preserves marks that distinguish other scripts', () => {
  const a = { id: 'a', label: 'は', group: '文字' }
  const b = { id: 'b', label: 'ば', group: '文字' }
  const find = indexChoices([a,b], 'ja')
  assert.deepEqual(find('は'), [a])
  assert.deepEqual(find('は\u3099'), [b])
})
