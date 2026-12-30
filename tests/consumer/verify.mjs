// SPDX-License-Identifier: GPL-3.0-or-later
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { copyFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { inspectFiles } from '../../tools/inspection.mjs'
import { packageFiles, stagePackage } from '../../tools/package.mjs'

// Compile outside the checkout so relative imports and local dependencies
// cannot silently satisfy a missing package entry.
const local = file => fileURLToPath(new URL(file, import.meta.url))
const cwd = mkdtempSync(join(tmpdir(), 'atelier-consumer-'))
const node = (...args) => execFileSync(process.execPath, args, { cwd, encoding: 'utf8' })
const npm = (...args) => node(process.env.npm_execpath, ...args, '--ignore-scripts', '--offline')

try {
  const folder = stagePackage(cwd)
  const [tar] = JSON.parse(npm('pack', folder, '--json'))
  const files = packageFiles()
  inspectFiles(tar.files.map(file => file.path), files)
  writeFileSync(join(cwd, 'package.json'), '{"private":true}')
  npm('install', './' + tar.filename, '--no-audit', '--no-fund', '--no-save')
  for (const [name, data] of files) {
    const installed = readFileSync(join(cwd, 'node_modules/@tonewright/atelier', name))
    assert.ok(installed.equals(Buffer.from(data)), 'Changed on installation: ' + name)
  }
  for (const file of ['imports.mjs', 'contract.mts']) copyFileSync(local(file), join(cwd, file))
  node('imports.mjs')
  node(local('node_modules/typescript/bin/tsc'), '--noEmit', '--strict',
    '--module', 'NodeNext', '--target', 'ES2022', 'contract.mts')
  console.log('Verified the installed archive, import boundaries and TypeScript contracts.')
  if (process.argv.includes('--browser')) {
    const { checkBrowser } = await import('./browser.mjs')
    await checkBrowser(join(cwd, 'node_modules/@tonewright/atelier'))
  }
} catch (error) {
  if (error.stdout) console.error(error.stdout)
  throw error
} finally {
  rmSync(cwd, { recursive: true, force: true })
}
