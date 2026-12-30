// SPDX-License-Identifier: GPL-3.0-or-later
import { readFileSync, readdirSync, realpathSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

function images(directory) {
  return readdirSync(directory, { withFileTypes: true })
    .filter(entry => entry.isFile() && /\.(png|svg)$/i.test(entry.name))
    .map(entry => entry.name).sort()
}

export function compareViews(reference, candidate) {
  if (realpathSync(reference) === realpathSync(candidate)) {
    throw Error('Provide two different capture directories')
  }
  const expected = new Set(images(reference))
  const actual = new Set(images(candidate))
  if (!expected.size) throw Error('No reference images')
  const failures = []
  for (const name of expected) {
    if (!actual.has(name)) {
      failures.push('Missing ' + name)
      continue
    }
    const original = readFileSync(join(reference, name))
    const result = readFileSync(join(candidate, name))
    if (!original.length || !original.equals(result)) failures.push('Mismatch ' + name)
  }
  for (const name of actual) {
    if (!expected.has(name)) failures.push('Unexpected ' + name)
  }
  return { count: expected.size, failures }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (process.argv.length !== 4) throw Error('Usage: node tools/check-views.mjs <reference> <candidate>')
  const { count, failures } = compareViews(process.argv[2], process.argv[3])
  if (failures.length) {
    console.error(failures.join('\n'))
    process.exitCode = 1
  } else console.log(`All ${count} views match exactly.`)
}
