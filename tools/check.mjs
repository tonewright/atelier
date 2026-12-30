// SPDX-License-Identifier: GPL-3.0-or-later
import { checkCapture } from './inspection.mjs'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { assetReferences, dependencyAllowed, publicationIssues } from './publication.mjs'
import { posix } from 'node:path'
import { fileURLToPath } from 'node:url'

process.chdir(fileURLToPath(new URL('../', import.meta.url)))
execFileSync(process.execPath, ['tools/roles.mjs', '--check'], {stdio: 'inherit'})

execFileSync(process.execPath, ['tools/recipes.mjs', '--check'], {stdio: 'inherit'})

const paths = new Set(execFileSync('git', ['ls-files', '-z'], {encoding: 'utf8'}).split('\0').filter(Boolean))
const docs = new Map()
const links = new Map()
const errors = []
const sources = new Set()
const read = file => readFileSync(file, 'utf8')

for (const path of paths) {
  if (path.endsWith('.png')) checkCapture(readFileSync(path))
  const body = /\.(woff2|png)$/.test(path) ? '' : read(path)
  for (const issue of publicationIssues(path, body)) errors.push(path + ' contains a ' + issue)
  const assets = assetReferences(path, body)
  for (const asset of assets) {
    if (!paths.has(asset)) errors.push(path + ' references a missing or incorrectly cased asset')
    if (!dependencyAllowed(path, asset)) errors.push(path + ' imports an asset outside its allowed layers')
  }
  if (assets.length) links.set(path, assets)
  if (!path.endsWith('.md')) continue
  if (!body.startsWith('# ') && path !== 'README.md') errors.push(`${path} needs a title`)
  if (!body.endsWith('\n') || /[ \t]+$/m.test(body) || body.includes('\r')) errors.push(`${path} has inconsistent whitespace`)
  docs.set(path, body)
  links.set(path, [])
}

// This repository uses inline Markdown links with simple destinations.
for (const [file, body] of docs) {
  for (const match of body.matchAll(/(!?)\[([^\]\n]*)\]\(([^)\n]+)\)/g)) {
    const [, image, alt, href] = match
    if (image && !alt.trim()) errors.push(`${file} has an image without a description`)
    if (href.startsWith('https://') && !image) {
      sources.add(new URL(href).href)
      continue
    }
    const [target, fragment] = href.split('#')
    const path = target ? posix.join(posix.dirname(file), target) : file
    if (!paths.has(path)) errors.push(`${file} links to missing or incorrectly cased ${path}`)
    if (fragment && docs.has(path)) {
      const headings = [...docs.get(path).matchAll(/^#+ (.+)$/gm)].map(([, heading]) =>
        heading.toLowerCase().replace(/[^\p{L}\p{N} _-]/gu, '').replaceAll(' ', '-'))
      if (!headings.includes(fragment)) errors.push(`${file} links to missing heading ${href}`)
    }
    links.get(file).push(path)
  }
}

const reachable = new Set(['README.md', 'AGENTS.md'])
for (const document of reachable) {
  for (const link of links.get(document) ?? []) reachable.add(link)
}
for (const path of paths) {
  if (/\.(md|svg|png|html|woff2|css|js)$/.test(path) && !reachable.has(path)) errors.push(`No route to ${path}`)
}
for (const path of ['README.md', 'LICENSE', 'AGENTS.md', 'CLAUDE.md', 'DESIGN.md', 'DECISIONS.md', 'CONTRIBUTING.md', 'SECURITY.md']) {
  if (!paths.has(path)) errors.push(`Missing ${path}`)
}
if (!links.get('AGENTS.md')?.includes('CLAUDE.md')) errors.push('AGENTS.md must link to the shared guide in CLAUDE.md')
if (errors.length) throw new Error(errors.join('\n'))
const tests = [...paths].filter(path => /^tests\/.+\.test\.mjs$/.test(path))
if (!tests.length) throw Error('Missing test suite')
execFileSync(process.execPath, ['--test', ...tests], { stdio: 'inherit' })
execFileSync(process.execPath, ['tools/plates.mjs', '--check'], {stdio: 'inherit'})
console.log(`Checked ${docs.size} documents and regenerated both plates in memory. ${sources.size} external links require editorial review.`)
