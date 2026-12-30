// SPDX-License-Identifier: GPL-3.0-or-later
// Independent of the renderer. Never create or update a reference here.
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const expected = {
  Studio: 'd53fbb1cb56fcdf1e47808138ec27572f978425b874f11c8567cf8b26c73f3e9',
  Parts: '391bc1b5783e02aca1dcfd2e94b073c13f83ed56e90328679421633b7bc3548e',
  Materials: '99da21123ed88531114cca175292870b729c8ca80f932c2fe0c247cf883d4108',
  Physics: '9298f5194e1a85925b6ca308d5123a48d0b4023b585660c5d9610961564fd7de',
  Lighting: 'd7815ed2e3975dd6bd389aa0f5e65a82c48bfc7ef04dc73c01080a271d9dff94',
  Review: '3532bb1ecc11c2d1b15545d44258ce0e0e9cd1e56ded05b5ccfd45425e8e9e84',
}

if (process.argv.length !== 3) throw Error('Usage: node tools/check-views.mjs <capture-directory>')
let failures = 0
for (const [view, digest] of Object.entries(expected)) {
  const name = view + '.png'
  try {
    const bytes = readFileSync(join(process.argv[2], name))
    if (createHash('sha256').update(bytes).digest('hex') !== digest) {
      throw Error('PNG differs from the reference')
    }
    console.log(name + ' matches exactly')
  } catch (error) {
    failures++
    console.error(name, error.code || error.message)
  }
}
if (failures) process.exitCode = 1
