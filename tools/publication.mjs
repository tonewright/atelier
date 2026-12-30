// SPDX-License-Identifier: GPL-3.0-or-later
import { posix } from 'node:path'

// Catch common machine-specific references without printing the source line.
export function publicationIssues(path, body) {
  const issues = []
  if (/(?:^|\/)(?:\.local|\.env(?:\.[^/]*)?)(?:\/|$)/i.test(path)) {
    issues.push('local-only file')
  }
  const expanded = body.replace(/%([a-f0-9]{2})/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
  if (/(?:\bfile:\/+|\b[a-z]:[\\/]|(?:^|[\s("'=])(?:~\/|\/(?:Users|home|root|mnt|Volumes)\/|\\\\[^\\\s]+\\))/im.test(expanded)) {
    issues.push('machine-specific path')
  }
  for (const [, address] of expanded.matchAll(/\bhttps?:\/\/([^\s/?#)"'<>]+)/gi)) {
    if (address.includes('@')) issues.push('URL with user information')
    const host = address.replace(/:\d+$/, '').replace(/\.$/, '')
    if (/^(?:localhost|(?:.+\.)?(?:local|localhost|internal)|127\.[\d.]+|0\.0\.0\.0|\[::1\])$/i.test(host)) {
      issues.push('local network link')
    }
  }
  return [...new Set(issues)]
}

// Only the static reference forms in the examples and stylesheets are supported.
export function assetReferences(path, body) {
  const refs = []
  if (/\.(html|svg)$/.test(path)) {
    for (const [, value] of body.matchAll(/\b(?:src|href)\s*=\s*["']([^"']+)["']/gi)) refs.push(value)
  }
  if (path.endsWith('.css')) {
    for (const [, value] of body.matchAll(/(?:@import\s+|url\(\s*)["']?([^"'\s)]+)/gi)) refs.push(value)
  }
  return refs.filter(ref => !ref.startsWith('#')).map(ref => {
    if (/^(?:\/|[a-z][\w+.-]*:)/i.test(ref)) throw Error(path + ' needs a relative asset path')
    return posix.join(posix.dirname(path), ref.split(/[?#]/)[0])
  })
}

export function dependencyAllowed(from, to) {
  if (from.startsWith('foundations/')) return to.startsWith('foundations/')
  if (from.startsWith('controls/')) return /^(controls|foundations)\//.test(to)
  if (from.startsWith('patterns/')) return /^(patterns|foundations)\//.test(to)
  return true
}
