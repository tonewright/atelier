// SPDX-License-Identifier: GPL-3.0-or-later
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { assetReferences, dependencyAllowed, publicationIssues } from '../tools/publication.mjs'

test('flag machine paths and local URLs without echoing their contents', () => {
  for (const value of [
    'X:' + '/work/file', ['D:', 'data', 'test'].join(String.fromCharCode(92)), 'file:' + '///tmp/demo',
    '/home' + '/artist/drawing', '/Users' + '/artist', 'https://' + 'localhost:8000',
    'https://' + 'preview.internal', 'https://' + 'person@example.org'
  ]) {
    const issues = publicationIssues('guide.md', 'See (' + value + ')')
    assert.ok(issues.length)
    assert.ok(!issues.join('').includes(value))
  }
})

test('allow public sources and repository paths, reject staged local files', () => {
  assert.deepEqual(publicationIssues('docs/guide.md', '[Guide](../README.md) https://example.org'), [])
  assert.deepEqual(publicationIssues('.local/sample.png', ''), ['local-only file'])
  assert.deepEqual(publicationIssues('examples/.env.dev', ''), ['local-only file'])
})

test('resolve nested document assets and reject network imports', () => {
  assert.deepEqual(assetReferences('examples/fold/index.html',
    '<img src="../../docs/plate.svg"><a href="#help">Help</a>'), ['docs/plate.svg'])
  assert.deepEqual(assetReferences('patterns/frame.css',
    '@import "../foundations/fonts.css"; .a{background:url(icon.svg#shape)}'),
    ['foundations/fonts.css', 'patterns/icon.svg'])
  assert.throws(() => assetReferences('a.css', '@import "https://example.org/style.css";'), /relative/)
})

test('keep foundations independent and examples downstream of patterns', () => {
  assert.ok(dependencyAllowed('controls/field.css', 'foundations/fonts.css'))
  assert.ok(!dependencyAllowed('controls/field.css', 'examples/fold/study.css'))
  assert.ok(!dependencyAllowed('controls/field.css', 'patterns/frame.css'))
  assert.ok(dependencyAllowed('patterns/frame.css', 'foundations/fonts.css'))
  assert.ok(!dependencyAllowed('foundations/fonts.css', 'patterns/frame.css'))
  assert.ok(!dependencyAllowed('patterns/frame.css', 'examples/fold/study.css'))
})

test('only the adapter can reference its explicit package styles', () => {
  const css = '@import "@tonewright/atelier/actions.css"'
  assert.deepEqual(assetReferences('react/styles.css', css), [])
  assert.deepEqual(assetReferences('controls/actions.css', css), ['controls/@tonewright/atelier/actions.css'])
  assert.deepEqual(assetReferences('react/styles.css', '@import "@tonewright/atelier/private.css"'),
    ['react/@tonewright/atelier/private.css'])
})
