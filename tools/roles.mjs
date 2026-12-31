// SPDX-License-Identifier: GPL-3.0-or-later
import { readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

const file = name => new URL('../' + name, import.meta.url)
export const source = JSON.parse(readFileSync(file('foundations/roles.tokens.json'), 'utf8'))
export const themes = JSON.parse(readFileSync(file('foundations/themes.json'), 'utf8'))

// The study accepts two levels, explicit types and whole-token references.
export function resolve(data) {
  const tokens = new Map()
  const result = new Map()
  const valid = name => /^[a-z][a-zA-Z0-9]*$/.test(name)
  for (const [group, entries] of Object.entries(data)) {
    if (!valid(group) || !entries || typeof entries !== 'object') throw Error('Invalid group ' + group)
    for (const [key, token] of Object.entries(entries)) {
      if (!valid(key) || !token?.$type || !Object.hasOwn(token, '$value')) throw Error('Invalid token ' + key)
      tokens.set(group + '.' + key, token)
    }
  }

  function visit(name, trail = []) {
    if (result.has(name)) return result.get(name)
    if (trail.includes(name)) throw Error('Circular reference ' + [...trail, name].join(' → '))
    const token = tokens.get(name)
    if (!token) throw Error('Unknown reference ' + name)
    const v = token.$value
    let css
    if (typeof v === 'string') {
      const match = /^\{([^{}]+)\}$/.exec(v)
      if (!match) throw Error('Malformed reference in ' + name)
      css = visit(match[1], [...trail, name])
      if (tokens.get(match[1]).$type !== token.$type) throw Error('Type mismatch in ' + name)
    } else if (token.$type === 'color') {
      const c = v?.components
      if (v?.colorSpace !== 'srgb' || (v.alpha ?? 1) !== 1 || !Array.isArray(c) || c.length !== 3 ||
          !c.every(x => Number.isFinite(x) && x >= 0 && x <= 1)) throw Error('Invalid colour ' + name)
      css = '#' + c.map(x => Math.round(x * 255).toString(16).padStart(2, '0')).join('')
    } else if (token.$type === 'dimension') {
      if (!['px','rem'].includes(v?.unit) || !Number.isFinite(v.value) || v.value < 0) throw Error('Invalid dimension ' + name)
      css = v.value + v.unit
    } else if (token.$type === 'fontFamily') {
      if (!Array.isArray(v) || !v.length || !v.every(face => typeof face === 'string' && /^[a-zA-Z][a-zA-Z -]*$/.test(face))) throw Error('Invalid font ' + name)
      css = v.map(face => /^(serif|sans-serif|system-ui)$/.test(face) ? face : JSON.stringify(face)).join(', ')
    } else throw Error('Unsupported type in ' + name)
    result.set(name, css)
    return css
  }

  for (const name of tokens.keys()) visit(name)
  return result
}

export function stylesheet(data) {
  const declarations = [...resolve(data)].filter(([k]) => !k.startsWith('palette.'))
    .map(([k, v]) => `  --${k.replace('.', '-')}: ${v};`)
  const palettes = Object.entries(themes).map(([name, roles]) => {
    const values = Object.entries(roles).map(([role, colour]) => `  --${role}: ${colour};`)
    return `[data-at-theme="${name}"] {\n${values.join('\n')}\n}`
  })
  return '/* Generated from roles.tokens.json and themes.json by tools/roles.mjs. */\n:root {\n' +
    declarations.join('\n') + '\n}\n' + palettes.join('\n') + '\n' +
    '[data-at-theme] {\n  --stage-orbit: var(--state-selection);\n' +
    '  --stage-background: radial-gradient(ellipse 52% 96% at 50% 34%, var(--stage-center), ' +
    'var(--stage-middle) 34%, var(--stage-outer) 67%, var(--stage-edge));\n}\n'
}

export function contrast(a, b) {
  function luminance(hex) {
    const linear = hex.slice(1).match(/../g).map(pair => {
      const c = parseInt(pair, 16) / 255
      return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4
    })
    return .2126 * linear[0] + .7152 * linear[1] + .0722 * linear[2]
  }
  const x = luminance(a), y = luminance(b)
  return (Math.max(x,y) + .05) / (Math.min(x,y) + .05)
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const path = file('foundations/roles.css')
  const css = stylesheet(source)
  if (process.argv.includes('--check')) {
    if (readFileSync(path, 'utf8') !== css) throw Error('Regenerate foundations/roles.css with node tools/roles.mjs')
  } else writeFileSync(path, css)
}
