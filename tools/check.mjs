// SPDX-License-Identifier: GPL-3.0-or-later
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { posix } from 'node:path'
import { fileURLToPath } from 'node:url'

process.chdir(fileURLToPath(new URL('../', import.meta.url)))
execFileSync(process.execPath, ['tools/roles.mjs', '--check'], {stdio: 'inherit'})
execFileSync(process.execPath, ['--test', 'tests/roles.test.mjs', 'tests/edit.test.mjs', 'tests/workspace.test.mjs'], {stdio: 'inherit'})

const paths = new Set(execFileSync('git', ['ls-files', '-z'], {encoding: 'utf8'}).split('\0').filter(Boolean))
const docs = new Map()
const links = new Map()
const errors = []
const sources = new Set()
const read = file => readFileSync(file, 'utf8')

for (const path of paths) {
  if (!path.endsWith('.md')) continue
  const body = read(path)
  if (!body.startsWith('# ') && path !== 'README.md') errors.push(`${path} needs a title`)
  if (!body.endsWith('\n') || /[ \t]+$/m.test(body) || body.includes('\r')) errors.push(`${path} has inconsistent whitespace`)
  if (/(?:file:\/\/|[a-z]:[\\/](?:Users|home)[\\/]|\/Users\/|\/home\/\w+\/)/i.test(body)) errors.push(`${path} may have a local path`)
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
  if ((path.endsWith('.md') || path.endsWith('.svg')) && !reachable.has(path)) errors.push(`No route to ${path}`)
}
for (const path of ['README.md', 'LICENSE', 'AGENTS.md', 'CLAUDE.md', 'DESIGN.md', 'DECISIONS.md', 'CONTRIBUTING.md', 'SECURITY.md']) {
  if (!paths.has(path)) errors.push(`Missing ${path}`)
}
if (!links.get('AGENTS.md')?.includes('CLAUDE.md')) errors.push('AGENTS.md must link to the shared guide in CLAUDE.md')
if (errors.length) throw new Error(errors.join('\n'))
execFileSync(process.execPath, ['tools/plates.mjs', '--check'], {stdio: 'inherit'})
console.log(`Checked ${docs.size} documents and regenerated both plates in memory. ${sources.size} external links require editorial review.`)
