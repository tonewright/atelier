# Atelier · 0.1.0-rc.7

Load `@tonewright/atelier/roles.css` and set `document.documentElement.dataset.atTheme`
to `blue`, `graphite`, `umber` or `onyx` to theme controls and floating surfaces together.
Use `background: var(--stage-background)` for the stage. Omit the attribute to keep
the original roles. The application owns the initial choice and storage.

Experimental controls for creative editors. This prerelease has no runtime dependencies. Pin the exact archive while evaluating it. See [release and migration guidance](https://github.com/tonewright/atelier/blob/v0.1.0-rc.7/docs/releases.md).

## Try the preview

Use the package asset from the matching GitHub prerelease or build it from source. From the repository root, run `node tools/package.mjs`. Change into the printed directory and run `npm pack --ignore-scripts --offline --pack-destination ..`. Copy the resulting archive from `dist/` into a disposable browser project and install it there.

```sh
npm install --offline --ignore-scripts --no-audit --no-fund ./tonewright-atelier-0.1.0-rc.7.tgz
```

For the examples below, use a browser project with a bundler that handles CSS imports. Place the HTML in the body and load the JavaScript from a module after it. Use one example per page. The [showcase](https://github.com/tonewright/atelier/tree/v0.1.0-rc.7/showcase) includes the style imports with each example.

## Pair typefaces

Load `@tonewright/atelier/roles.css` and `@tonewright/atelier/fonts.css`. Reserve the display face for a short title. Use the label face for controls and readings.

```html
<article style="background:var(--surface-panel);color:var(--text-main);padding:2rem">
  <h2 style="font:italic 400 2.25rem var(--face-title)">Moonrise</h2>
  <p style="font:1rem var(--face-label)">Ink on paper · 24 × 30 cm</p>
</article>
```

## Choose an action

Load `@tonewright/atelier/roles.css` and `@tonewright/atelier/actions.css`. Native buttons and switches need no JavaScript binding. Use an outline by default, `at-quiet` for a subtle fill without a visible border, or `at-primary` for the main action. Add `at-icon` for a square icon button.

```html
<button class="at-button at-quiet" type="button">Fit print</button>
<button class="at-button at-primary" type="button">Save SVG</button>
<label class="at-switch">
  Stars <input type="checkbox" role="switch" checked>
</label>
<button class="at-button at-icon" id="zoom" type="button"
        aria-label="Zoom in" aria-describedby="hint">
  <svg aria-hidden="true" viewBox="0 0 20 20">
    <path d="M3 10H17M10 3V17" stroke="currentColor"/>
  </svg>
</button>
<span id="hint" class="at-tooltip" role="tooltip" popover="manual">
  Inspect the centre of the print more closely.
</span>
```

```js
import { bindTooltip } from '@tonewright/atelier/actions'

const hint = bindTooltip(document.querySelector('#zoom'), document.querySelector('#hint'))
```

Translate all labels and descriptions in the host. Connect actions with native click and change handlers. Use `disabled` when unavailable. The tooltip requires a browser with manual popovers. It adds a supplementary description on hover or keyboard focus. Escape dismisses it without moving focus. Call `hint.hide()` when hiding its surface and `hint.destroy()` before removing either node.

## Keep an existing slider

Use `precisionGesture` when a widget already controls its accessible name, focus, localized reading, keyboard steps and pointer capture. A gesture groups finite previews into at most one ending. It owns no DOM, storage or units.

```js
import { precisionGesture } from '@tonewright/atelier/precision'

let saved = 25
let shown = saved
const history = []
const gesture = precisionGesture({
  preview(value) { shown = value },
  commit() {
    if (shown !== saved) history.push(saved)
    saved = shown
  },
  cancel() { shown = saved }
})
gesture.preview(40)
gesture.preview(55)
gesture.commit()
gesture.preview(70)
gesture.cancel()
```

Connect the widget’s change and end callbacks to `preview` and `commit`. Redraw on preview and cancel. While `active()` is true, handle Escape locally and cancel if the interaction is interrupted or the widget unmounts. Ignore further input from a cancelled drag until release. A second ending does nothing. This example leaves 55 on screen with one undo step back to 25.

## Adjust a reading

Use a browser build that resolves package imports and CSS. Supply a native input and its accessible label.

```html
<label for="angle">Angle in degrees</label>
<input id="angle" type="range" min="-45" max="45" step="1" value="0">
<output for="angle"></output>
```

```js
import { bindPrecisionRange } from '@tonewright/atelier/precision'

const range = document.querySelector('#angle')
const output = document.querySelector('output[for=angle]')
let angle = range.valueAsNumber
function show(value) {
  output.value = value + '°'
  range.setAttribute('aria-valuetext', output.value)
}
show(angle)
const binding = bindPrecisionRange(range, {
  read: () => angle,
  preview: show,
  commit() { angle = range.valueAsNumber },
  cancel() { show(angle) }
})
```

Focus the slider and press Escape while holding an arrow key. The reading returns to the last committed angle. Call `binding.destroy()` before removing the input. For exact typing, pair the range with `bindPrecisionField` on a number input. Supply `discard` for invalid input on blur, or use `{ explicit: true }` and handle Apply and Cancel in the host.

## Pair a slider with exact entry

Load `@tonewright/atelier/roles.css`, `@tonewright/atelier/actions.css` and `@tonewright/atelier/precision.css`. Use one row per property and unique IDs for each description. Give the number input finite bounds and a positive step that reaches the maximum exactly. The range inherits all three.

```html
<div class="at-precision" id="rotation">
  <label>Rotation
    <span class="at-reading">
      <input type="number" min="-45" max="45" step="1" required aria-describedby="rotation-note">°
    </span>
  </label>
  <div class="at-adjust">
    <button class="at-button at-icon at-quiet" type="button" data-step="-1"
            aria-label="Decrease rotation">−</button>
    <input type="range" aria-label="Rotation in degrees" aria-describedby="rotation-note">
    <button class="at-button at-icon at-quiet" type="button" data-step="1"
            aria-label="Increase rotation">+</button>
  </div>
  <p role="status" id="rotation-note"></p>
</div>
<output id="reading">0°</output>
```

```js
import { bindPrecisionRow } from '@tonewright/atelier/precision'

let rotation = 0
const reading = document.querySelector('#reading')
const row = bindPrecisionRow(document.querySelector('#rotation'), {
  read: () => rotation,
  preview(value) { reading.value = value + '°' },
  commit(value) { rotation = value },
  format: value => value + '°',
  describe(state, original) {
    if (state === 'preview') return 'Started at ' + original + '°'
    if (state === 'invalid') return 'Enter a whole number from −45 to 45.'
    if (state === 'rejected') return 'Change declined. Kept ' + original + '°.'
    return '−45 to 45° in steps of 1°'
  }
})
```

Translate all names and messages. Supply an accepted value on a legal step. Preview updates the picture without recording history. Escape restores the original. Enter or valid blur finishes a field edit. A drag or held key ends on release. The host accepts a changed value by updating `read()` synchronously in `commit`. Retain the old value to reject it. Use the separate bindings for asynchronous validation.

Call `row.refresh()` after updating the host and its picture externally. It ends any draft and reads the new value and messages. Call `row.destroy()` before removing the row. For an unavailable row, disable all inputs and buttons together with a parent fieldset.

## Localize exact entry

By default rows and colour channels use native number fields. Supply an optional `entry` object to `bindPrecisionRow` or `bindColourPicker` when a browser might discard a separator or digit. The two callbacks operate on numbers in display units. Keep the unit in the label. This example accepts ungrouped hundredths with a comma.

```js
const decimal = new Intl.NumberFormat('fr-FR', { useGrouping: false, maximumFractionDigits: 2 })
const entry = {
  format: decimal.format,
  parse: text => /^-?\d+(,\d{1,2})?$/.test(text) ? Number(text.replace(',', '.')) : null
}
```

Match the formatter’s precision to the available steps. While bound, the input uses text editing, the spinbutton role and Up and Down for stepping. Return `null` for an invalid or incomplete draft. Native bounds and step validation still apply. Keep storage numeric and let the host handle form submission. Destroy restores the original number field.

## Find a part

Mount on an empty container. The binding scopes its styles with `data-at-collection` and releases it on destroy. Use a class of your choice to find the container. Load `@tonewright/atelier/roles.css` and `@tonewright/atelier/collection.css`. Add `@tonewright/atelier/selection.css` for the styled group filter and `@tonewright/atelier/fonts.css` for the bundled Latin fonts. The roles apply to the document root. The host supplies the surrounding surface.

```html
<div class="collection"></div>
```

```js
import { bindCollection } from '@tonewright/atelier/collection'

const items = [
  { id: 'dial', label: 'Main dial', group: 'Face' },
  { id: 'moon', label: 'Moon disc', group: 'Face' }
]
let selected = 'dial'
const list = bindCollection(document.querySelector('.collection'), {
  name: 'parts', items, state: {},
  read: () => selected,
  select(id) { selected = id }
})
```

For a fixed list in TypeScript, preserve literal IDs with `as const` and type the selection as `typeof items[number]['id']`. The item list determines the accepted IDs. Check dynamic data in the host. The declarations use `NoInfer` and are tested with TypeScript 5.9.3.

Set the container’s language and direction before binding. Pass translated `messages` when needed. Use `list.showSelected(true)` after restoring a target. Call `list.destroy()` before replacing the list. It clears the owned children and aborts the binding’s listeners.

## Add an independent row action

For a visual collection, supply `artwork(id, signal)` and return a fresh decorative element for each ID. Keep labels on the items. The binding reuses each element across searches and layout changes and aborts the signal on teardown. Set `disabled: true` on an item to skip it during keyboard navigation.

Use `list.setLayout('grid')` or `list.setLayout('list')` to change the presentation in place. Grid arrows follow the visible columns. Set `--at-cell-width` on the container to adjust the minimum cell width. Call `list.keepVisible()` to scroll without changing filters, or `list.showSelected(true)` to clear conflicting filters and move focus.

Pass an `action` factory to `bindCollection` when an item needs a separate command. For example, add `action: makePin` to the options above and load `@tonewright/atelier/actions.css`. Return a fresh button for each ID. The binding sets its type and manages the Tab order. Use the supplied signal to release host listeners on teardown.

```js
const pinned = new Set()
function makePin(id, signal) {
  const part = items.find(item => item.id === id)
  const button = document.createElement('button')
  button.className = 'at-button at-quiet'
  button.setAttribute('aria-label', 'Pin ' + part.label)
  function update() {
    button.textContent = pinned.has(id) ? 'Pin ✓' : 'Pin'
    button.setAttribute('aria-pressed', pinned.has(id))
  }
  update()
  button.addEventListener('click', () => {
    if (pinned.has(id)) pinned.delete(id)
    else pinned.add(id)
    update()
  }, { signal })
  return button
}
```

Define the factory and its state before calling `bindCollection`. Translate the visible label and accessible name together. Keep the name stable across presses. The host owns the effect and the pressed state. Use `disabled` to make a command unavailable. Browsing and invoking the command leave the selected ID alone.

## Offer mutually exclusive choices

Load `@tonewright/atelier/roles.css` and `@tonewright/atelier/selection.css`. For a few short choices, group native radio inputs under a legend. Give each group its own name. Use a labelled select when space is limited. The same stylesheet applies to the collection filter.

```html
<fieldset>
  <legend>Framing</legend>
  <div class="at-segments">
    <label><input type="radio" name="framing" value="fit" checked>Fit</label>
    <label><input type="radio" name="framing" value="detail">Detail</label>
  </div>
</fieldset>
<label>Lighting
  <select class="at-select">
    <option value="day">Daylight</option>
    <option value="studio">Studio</option>
  </select>
</label>
```

Listen for native `change` events. Arrow keys change the checked radio immediately. Use `disabled` on an option, radio, fieldset or select as appropriate. The styled menu requires customizable selects. Other browsers keep their system menus. No additional binding is needed.

The host owns selection, rendering, units and undo. See the [control guide](https://github.com/tonewright/atelier/blob/main/docs/controls.md) for the interaction studies and open evaluation work.

## Preview a colour

Load `@tonewright/atelier/roles.css`, `@tonewright/atelier/actions.css` and `@tonewright/atelier/colour.css` in order. Mount the picker in an empty container. This example lets an artist preview two inks on a flag.

```html
<svg viewBox="0 0 120 80" width="240" role="img" aria-label="Flag">
  <rect id="cloth" width="120" height="80" fill="#254661"/>
  <circle id="disc" cx="60" cy="40" r="22" fill="#FFCB79"/>
</svg>
<div class="at-colour" id="inks"></div>
```

```js
import { bindColourPicker } from '@tonewright/atelier/colour'

const inks = { cloth: '#254661', disc: '#FFCB79' }
const names = { '#254661': 'Midnight', '#FFCB79': 'Apricot', '#BC97F2': 'Orchid' }
const picker = bindColourPicker(document.querySelector('#inks'), {
  wells: Object.keys(inks),
  palette: Object.keys(names),
  messages: {
    well: id => id === 'cloth' ? 'Cloth' : 'Disc',
    name: hex => names[hex] ?? 'Custom',
    palette: 'Flag colours', hue: 'Hue', hex: 'Hex',
    saturation: 'Saturation %', brightness: 'Brightness %',
    apply: 'Apply', cancel: 'Cancel',
    preview: reading => 'Preview · ' + reading,
    rejected: reading => 'Kept ' + reading,
    invalidHex: 'Use six hex digits, such as #254661.',
    invalidPercent: 'Enter a whole number from 0 to 100.'
  },
  read: id => inks[id],
  preview(id, hex) { document.getElementById(id).setAttribute('fill', hex) },
  commit(id, hex) { inks[id] = hex }
})
```

Supply at least one well and one swatch. Use unique, nonempty string IDs and distinct opaque sRGB swatches. The first well starts selected. Callbacks receive uppercase `#RRGGBB` values. Give each colour a name, including a fallback for custom values.

Preview draws a temporary value or restores the saved one. Apply or Enter in a field requests one change. Update the value returned by `read` synchronously in `commit` to accept. Leave it unchanged to decline. Keep history and persistence in the host.

Use `messages.degrees(value)` to format hue and `messages.reading(name, code)` to choose word order and punctuation for swatches. The supplied hex code is isolated left to right in a right-to-left layout.

Set the language and direction on an ancestor and call `picker.translate(messages)` to change labels during an edit. Call `picker.cancel()` before hiding the inspector. Call `picker.destroy()` to restore any pending preview and release the container. Remount when replacing the document or changing accepted values externally.

## Group actions in an inspector

Load `@tonewright/atelier/roles.css`, `@tonewright/atelier/actions.css` and `@tonewright/atelier/surfaces.css` in order. Place a named section beside the artwork. This example groups commands for choosing and clearing guides.

```html
<section class="at-inspector" aria-labelledby="guides">
  <div class="at-inspector-head">
    <h2 id="guides">Guides</h2>
    <div class="at-toolbar" role="toolbar" aria-label="Guide tools">
      <button type="button" class="at-button at-quiet" id="prev">Previous</button>
      <button type="button" class="at-button at-quiet" id="next">Next</button>
      <button type="button" class="at-button at-quiet" id="more" aria-controls="options">More</button>
    </div>
  </div>
  <div id="options" class="at-popover" popover="auto" role="group" aria-label="Guide actions">
    <button type="button" class="at-button" id="clear" aria-haspopup="dialog" autofocus>Clear guides…</button>
    <dialog class="at-dialog" id="confirm" aria-labelledby="question">
      <h2 id="question">Clear all guides?</h2>
      <form method="dialog" class="at-dialog-actions">
        <button class="at-button at-quiet" value="cancel" autofocus>Cancel</button>
        <button class="at-button at-primary" value="clear">Clear</button>
      </form>
    </dialog>
  </div>
  <output id="result">Guide 1</output>
</section>
```

```js
import { bindSurface, bindToolbar } from '@tonewright/atelier/surfaces'

function mountGuides(root, { previous, next, clear }) {
  const find = selector => root.querySelector(selector)
  const toolbar = bindToolbar(find('.at-toolbar'))
  const options = bindSurface(find('#more'), find('#options'))
  const confirm = bindSurface(find('#clear'), find('#confirm'))
  const events = new AbortController()
  const listen = { signal: events.signal }
  find('#prev').addEventListener('click', previous, listen)
  find('#next').addEventListener('click', next, listen)
  find('form').addEventListener('submit', event => {
    if (event.submitter?.value !== 'clear') return
    event.preventDefault()
    options.close()
    clear()
  }, listen)
  return () => {
    events.abort()
    confirm.destroy()
    options.destroy()
    toolbar.destroy()
  }
}

const result = document.querySelector('#result')
const unmount = mountGuides(document.querySelector('.at-inspector'), {
  previous() { result.value = 'Guide 1' },
  next() { result.value = 'Guide 2' },
  clear() { result.value = 'Guides cleared' }
})
```

Call `mountGuides` with the section and your command handlers. Call the returned function before removing it. Use a fixed set of direct button children for the horizontal toolbar. Disable or hide unavailable buttons with native attributes. Left and Right follow the document direction. Home and End reach the first and last available actions.

Give each surface a unique ID and a dedicated button of type `button`. The binding owns the popover target and expanded state. Keep a child dialog inside its auto popover and choose an initial focus target in each. Escape closes one level. Calling `close()` on the parent dismisses both. Keep the triggers connected and enabled through dismissal. If a command removes a trigger, move focus to a surviving control in the host.

Supply translated labels, including accessible names, and set `lang` and `dir` on an ancestor. The bindings require a browser with native auto popovers and modal dialogs. The host owns the page layout and any alternative for older engines.

## Compare at a frame

Load `@tonewright/atelier/roles.css`, `@tonewright/atelier/actions.css` and `@tonewright/atelier/time.css` in order. Use an empty timeline container. Give the comparison button a stable name and describe the reference.

```html
<section aria-label="Motion">
  <button type="button" class="at-button at-compare" aria-describedby="ref">Compare</button>
  <span id="ref">Reference · Even</span>
  <div class="at-timeline"></div>
  <output id="distance"></output>
</section>
```

```js
import { bindTimeline, bindComparison } from '@tonewright/atelier/time'

function mountMotion(scope, draw) {
  const even = Array.from({ length: 49 }, (_, n) => n / 48)
  const late = even.map(t => t * t)
  let samples = late
  let frame = 12
  const timeline = bindTimeline(scope.querySelector('.at-timeline'), {
    samples, rate: 24,
    read: () => frame,
    seek(n) { frame = n; draw(samples[n]) },
    running(active) { if (active) comparison.restore() },
    messages: {
      play: 'Play', pause: 'Pause', previous: 'Previous frame', next: 'Next frame',
      label: 'Travel', time: s => s + ' s', rate: n => n + ' fps',
      frame: (n, last) => 'Frame ' + n + ' of ' + last,
      describe: n => 'Frame ' + n + ', ' + Math.round(100 * samples[n]) + '%'
    }
  })
  const comparison = bindComparison(scope.querySelector('button.at-compare'), {
    scope,
    change(reference) {
      if (reference) timeline.pause()
      samples = reference ? even : late
      timeline.setTrace(samples)
      draw(samples[frame])
    }
  })
  draw(samples[frame])
  return () => { comparison.destroy(); timeline.destroy() }
}

const unmount = mountMotion(document.querySelector('section'), fraction => {
  document.querySelector('#distance').value = Math.round(fraction * 100) + '%'
})
```

Pass the section and a function that draws the subject at a fraction of its travel. Call the returned function before removing the section. A timeline can also stand alone.

- Supply at least two finite samples from 0 (bottom) to 1 (top), one per frame. Use a positive rate in frames per second. `read` returns an integer from zero through the last index. Update it synchronously in `seek`.
- `move(n)` pauses and clamps an integer to the available frames. After an external seek, use `refresh()` to pause and read the host frame. Call `pause()` before hiding or disabling the editor. `setTrace` replaces values of equal length without seeking. Rebind for a new duration or rate.
- Supply localized strings and formatters. `describe` optionally replaces the slider's spoken frame with a fuller reading. Use `translate(messages)` to change languages. Set `lang` and `dir` on an ancestor. The time axis and transport stay left to right.
- Keep the shortcut scope local to the editor. Compare toggles the reference. Holding B while focused in the scope previews it temporarily outside text fields. Escape or `restore()` returns to the work. The host owns the reference and the decision to pause or resume.

## Licence

GPL-3.0-or-later. The archive includes LICENSE and the SIL Open Font License notices for IBM Plex Sans and Newsreader in the fonts directory.
