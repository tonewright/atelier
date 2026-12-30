// SPDX-License-Identifier: GPL-3.0-or-later
// A deliberately small study host. No product history or session is touched.
function createEdit(initial, notify) {
  let confirmed = initial
  let value = initial
  let request = 0
  let state = 'ready'
  let failed
  const past = [], future = []

  function read() {
    return { confirmed, value, state, failed, canUndo: past.length > 0, canRedo: future.length > 0 }
  }

  function publish(next) {
    state = next
    notify(read())
  }

  function preview(n) {
    if (!Number.isInteger(n) || n < 0 || n > 90) throw RangeError('Choose a whole number from 0 to 90')
    request++
    value = n
    failed = undefined
    publish('preview')
  }

  function submit() {
    if (state !== 'preview') return () => {}
    const ticket = ++request
    publish('waiting')
    return accepted => {
      if (ticket !== request) return
      request++
      if (!accepted) {
        failed = value
        value = confirmed
        publish('rejected')
        return
      }
      if (confirmed !== value) {
        past.push(confirmed)
        confirmed = value
        future.length = 0
      }
      publish('ready')
    }
  }

  function cancel() {
    request++
    value = confirmed
    failed = undefined
    publish('cancelled')
  }

  function step(redo = false) {
    const stack = redo ? future : past
    if (state === 'preview' || state === 'waiting' || !stack.length) return
    request++
    failed = undefined
    const to = redo ? past : future
    to.push(confirmed)
    value = confirmed = stack.pop()
    publish('ready')
  }

  return { preview, submit, cancel, step, read }
}

if (typeof module !== 'undefined') module.exports = createEdit
