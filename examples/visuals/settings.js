// SPDX-License-Identifier: GPL-3.0-or-later
const scenes = ['Studio', 'Parts', 'Materials', 'Physics', 'Lighting', 'Review']
const options = {
  scene: scenes,
  mode: ['study', 'workspace', 'pilot'],
  type: ['pair', 'single', 'fallback'],
  density: ['regular', 'compact'],
  labels: ['regular', 'long'],
  surface: ['auto', 'solid'],
  motion: ['auto', 'reduced'],
  tone: ['natural', 'light', 'dark']
}

function settings(hash = '') {
  const values = new URLSearchParams(hash.replace(/^#/, ''))
  return Object.fromEntries(Object.entries(options).map(([key, allowed]) => {
    const value = values.get(key)
    return [key, allowed.includes(value) ? value : allowed[0]]
  }))
}

function displacement(frame, amplitude, period, damping) {
  const t = frame / 60
  return amplitude * Math.sin(2 * Math.PI * t / period) * Math.exp(-damping * t)
}

function sampleAt(settings, frame) {
  return displacement(frame, settings.amplitude, settings.period, settings.damping)
}

if (typeof module !== 'undefined') module.exports = { settings, displacement, sampleAt, scenes }
