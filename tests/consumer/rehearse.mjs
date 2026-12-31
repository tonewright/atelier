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
import { reactFiles } from '../../tools/react-package.mjs'

const root = fileURLToPath(new URL('../../', import.meta.url))
const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim()
const revision = git('rev-parse', 'HEAD')
const prior = '51f63579134e50639dfb59361a31dfe62baef946'
assert.equal(git('status', '--porcelain'), '', 'Rehearse from a clean checkout')
const folder = mkdtempSync(join(tmpdir(), 'atelier-upgrade-'))
const node = (...args) => execFileSync(process.execPath, args, { cwd: folder, encoding: 'utf8' })
const npm = (...args) => node(process.env.npm_execpath, ...args,
  '--ignore-scripts', '--no-fund', '--no-audit', '--offline')
const digest = data => createHash('sha256').update(data).digest('hex')

function pack(sources) {
  const [tar] = JSON.parse(npm('pack', candidate.stagePackage(folder, sources), '--json'))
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
  const builder = await import(pathToFileURL(join(previous, 'tools/package.mjs')))
  const base = pack(builder.packageFiles())
  const next = pack(candidate.packageFiles())
  const adapterFiles = reactFiles()
  const react = pack(adapterFiles)
  assert.equal(react.tar.version, next.tar.version)
  const adapter = JSON.parse(adapterFiles.get('package.json'))
  assert.equal(adapter.peerDependencies['@tonewright/atelier'], next.tar.version)
  assert.ok(react.bytes.equals(pack(reactFiles()).bytes), 'React pack differs')
  assert.equal(base.tar.version, '0.1.0-rc.5')
  assert.equal(digest(base.bytes), '374b7aeaa26d459d3b485520bddb4dea3e2c32edf0b81cc1b5f4b13b6bb8fc49')
  assert.notEqual(next.tar.version, base.tar.version)
  assert.ok(next.bytes.equals(pack(candidate.packageFiles()).bytes), 'Repeated pack differs')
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
  function describe({ tar, bytes, sources }) {
    writeFileSync(join(output, tar.filename), bytes)
    return {
      archive: tar.filename, sha256: digest(bytes), bytes: bytes.length,
      files: [...sources].map(([path, body]) => ({ path, sha256: digest(body) }))
    }
  }
  const release = { tag, revision, ...describe(next), react: describe(react) }
  const sums = [release, release.react].map(item => item.sha256 + '  ' + item.archive + '\n')
  writeFileSync(join(output, 'SHA256SUMS'), sums.join(''))
  writeFileSync(join(output, 'release.json'), JSON.stringify(release, null, 2) + '\n')
  console.log(tag, revision, sums.join(''))
  console.log(relative(root, output))
} finally {
  rmSync(folder, { recursive: true, force: true })
}
