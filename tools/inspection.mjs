// SPDX-License-Identifier: GPL-3.0-or-later
import { publicationIssues } from './publication.mjs'

// Screenshots in the documentation are plain RGB or RGBA captures.
// Reject optional metadata, unknown chunks and trailing bytes.
export function checkCapture(bytes) {
  if (bytes.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a') throw Error('Bad PNG signature')
  let data = false
  for (let offset = 8; offset + 12 <= bytes.length;) {
    const type = bytes.toString('latin1', offset + 4, offset + 8)
    const length = bytes.readUInt32BE(offset)
    const next = offset + length + 12
    if (offset === 8) {
      if (type !== 'IHDR' || length !== 13) throw Error('Bad PNG header')
    } else if (type === 'IDAT') data = true
    else if (type === 'IEND' && data && !length && next === bytes.length) return
    else throw Error('Unexpected PNG chunk or metadata')
    offset = next
  }
  throw Error('Incomplete PNG')
}

export function inspectFiles(names, sources) {
  const remaining = new Set(sources.keys())
  for (const name of names) {
    if (!remaining.delete(name)) throw Error('Unexpected package file: ' + name)
    const body = name.endsWith('.woff2') ? '' : sources.get(name).toString()
    const issues = publicationIssues(name, body)
    if (issues.length) throw Error(name + ' contains ' + issues.join(', '))
    if (name === 'package.json') {
      const manifest = JSON.parse(body)
      for (const field of ['author', 'contributors', 'maintainers', 'scripts', 'publishConfig']) {
        if (Object.hasOwn(manifest, field)) throw Error('Review package metadata: ' + field)
      }
    }
  }
  if (remaining.size) throw Error('Missing package files: ' + [...remaining].join(', '))
}
