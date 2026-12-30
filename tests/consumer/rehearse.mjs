// SPDX-License-Identifier: GPL-3.0-or-later
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, relative } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { inspectFiles } from '../../tools/inspection.mjs'
import * as candidate from '../../tools/package.mjs'

const root = fileURLToPath(new URL('../../', import.meta.url))
const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim()
const revision = git('rev-parse', 'HEAD')
const prior = '9cbcf8fef6bc6e59f344cafdee389c520af3cef7'
assert.equal(git('status', '--porcelain'), '', 'Rehearse from a clean checkout')
const folder = mkdtempSync(join(tmpdir(), 'atelier-upgrade-'))
const node = (...args) => execFileSync(process.execPath, args, { cwd: folder, encoding: 'utf8' })
const npm = (...args) => node(process.env.npm_execpath, ...args,
  '--ignore-scripts', '--no-fund', '--no-audit', '--offline')
const digest = data => createHash('sha256').update(data).digest('hex')

function pack(builder) {
  const sources = builder.packageFiles()
  const [tar] = JSON.parse(npm('pack', builder.stagePackage(folder), '--json'))
  inspectFiles(tar.files.map(file => file.path), sources)
  const bytes = readFileSync(join(folder, tar.filename))
  return { tar, sources, bytes }
}

function install({ tar, sources }) {
  npm('install', './' + tar.filename, '--save-exact')
  const target = join(folder, 'node_modules', '@tonewright', 'atelier')
  for (const [file, contents] of sources) {
    assert.ok(readFileSync(join(target, file)).equals(Buffer.from(contents)), 'Installed file differs: ' + file)
  }
  // Start a new process so a cached module cannot hide an incomplete downgrade.
  node('--input-type=module', '--eval', `
    import assert from 'node:assert/strict'
    import { precisionGesture } from '@tonewright/atelier/precision'
    let shown = 5
    const edit = precisionGesture({ preview(n) { shown = n }, commit() {}, cancel() { shown = 5 } })
    edit.preview(9)
    edit.cancel()
    assert.equal(shown, 5)
  `)
  console.log('Verified installation of ' + tar.version)
}

try {
  const archive = join(folder, 'previous.tar')
  git('archive', '--output=' + archive, prior, 'controls', 'foundations', 'package', 'tools/package.mjs', 'LICENSE')
  const previous = join(folder, 'previous')
  mkdirSync(previous)
  execFileSync('tar', ['-xf', archive, '-C', previous])
  const base = pack(await import(pathToFileURL(join(previous, 'tools/package.mjs'))))
  const next = pack(candidate)
  assert.equal(base.tar.version, '0.0.0-preview.0')
  assert.notEqual(next.tar.version, base.tar.version)
  assert.ok(next.bytes.equals(pack(candidate).bytes), 'Repeated pack differs')
  writeFileSync(join(folder, 'package.json'), '{"private":true}')
  install(base)
  install(next)
  install(base)
  const version = next.tar.version
  const tag = 'v' + version
  for (const path of ['CHANGELOG.md', 'package/README.md']) {
    assert.ok(readFileSync(join(root, path), 'utf8').includes(version), 'Check version in ' + path)
  }
  mkdirSync(join(root, 'dist'), { recursive: true })
  const output = mkdtempSync(join(root, 'dist', 'release-'))
  const name = next.tar.filename
  const hash = digest(next.bytes)
  writeFileSync(join(output, name), next.bytes)
  writeFileSync(join(output, 'SHA256SUMS'), hash + '  ' + name + '\n')
  writeFileSync(join(output, 'release.json'), JSON.stringify({
    tag, revision, archive: name, sha256: hash, bytes: next.bytes.length,
    files: [...next.sources].map(([path, body]) => ({ path, sha256: digest(body) }))
  }, null, 2) + '\n')
  console.log(tag, revision, hash, next.sources.size + ' files')
  console.log(relative(root, output))
} finally {
  rmSync(folder, { recursive: true, force: true })
}
