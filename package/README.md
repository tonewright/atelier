# Atelier · Local preview

Experimental controls for creative editors. The package is for local evaluation. It has no runtime dependencies or compatibility guarantee.

## Try the preview

From the repository root, run `node tools/package.mjs`. Change into the printed directory and run `npm pack --ignore-scripts --offline --pack-destination ..`. Copy the resulting archive from `dist/` into a disposable browser project and install it there.

```sh
npm install --offline --ignore-scripts --no-audit --no-fund ./tonewright-atelier-0.0.0-preview.0.tgz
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

## Find a part

Mount on an empty `<div class="collection"></div>`. Load `@tonewright/atelier/roles.css` and `@tonewright/atelier/collection.css`. Load `@tonewright/atelier/fonts.css` to use the bundled Latin fonts. The roles apply to the document root. The host supplies the surrounding surface and visible keyboard focus for native controls.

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

Set the container’s language and direction before binding. Pass translated `messages` when needed. Use `list.showSelected(true)` after restoring a target. Release the binding and remove the root when the editor closes.

The host owns selection, rendering, units and undo. See the [control guide](https://github.com/tonewright/atelier/blob/main/docs/controls.md) for the interaction studies and open evaluation work.

## Licence

GPL-3.0-or-later. The archive includes LICENSE and the SIL Open Font License notices for IBM Plex Sans and Newsreader in the fonts directory.
