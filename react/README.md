# Atelier for React

Use these controls in a dedicated React 19 editor. The adapter is an optional GPL-3.0-or-later package. The browser package works independently.

## Build and check

Download both archives and verify their SHA-256 values against `SHA256SUMS` from the [same release](https://github.com/tonewright/atelier/releases/tag/v0.1.0-rc.7). In an editor with React and React DOM 19 installed, run

```sh
npm install ./tonewright-atelier-0.1.0-rc.7.tgz ./tonewright-atelier-react-0.1.0-rc.7.tgz
```

For development, use Node.js 22.18 or later in the repository's `react` directory. Run `npm ci --ignore-scripts`, `npm test` and `npm run browser` with Chrome installed. The source build uses the previous browser candidate to test compatibility. The [release rehearsal](https://github.com/tonewright/atelier/blob/v0.1.0-rc.7/docs/releases.md) packages the matching pair. Use a bundler that resolves package CSS imports and local WOFF2 assets. Include both font notices in distributed applications.

The archive contains source, JavaScript, declarations, styles and the licence. It excludes dependencies. Check its compressed size in `release.json` and measure the final application bundle separately. Editors already using the pinned primitives share them through npm. Browser-only editors pay no runtime cost.

## Start with a controlled value

```tsx
import { ControlMessages, Segments } from "@tonewright/atelier-react";
import "@tonewright/atelier-react/styles.css";

type View = "front" | "side";

export function Views({ view, choose }: { view: View; choose: (value: View) => void }) {
  return (
    <ControlMessages value={{ close: "Schließen", findOption: "Suchen", noResults: "Keine Treffer" }}>
      <main className="atelier" data-workbench>
        <Segments label="Ansicht" active={view} change={choose} items={[
          { id: "front", label: "Vorne" },
          { id: "side", label: "Seite" },
        ]} />
      </main>
    </ControlMessages>
  );
}
```

The [stylesheet](styles.css) applies document defaults and portal styles. Load it once. Use `.atelier` for editor typography, `data-workbench` for floating surfaces, `data-compact` for denser controls and `data-solid` to replace glass. Omit false attributes. Apply `.at-glass` to floating regions and `.at-command-list` to the contents of a file popover. Reduced transparency and forced colours select a solid surface.

## Control contracts

### Themes and settings

Load the matching browser and React archives. Set `document.documentElement.dataset.atTheme`
to a member of `themes` (blue, graphite, umber or onyx) so menus and dialogs share
the editor palette. Leave it unset for the original styling. Use
`background: var(--stage-background)` behind the artwork when a theme is selected.

`ThemeChoices` accepts a translated group `label`, a `names` record keyed by every
`Theme`, the `active` ID and a `change` callback. The host owns the default and storage.
Arrow keys move focus. Click, Space or Enter selects the focused theme.

Use `Modal placement="end"` to show settings along the trailing edge while keeping
the preview visible. It still blocks other commands until closed. Escape and the
close button request dismissal. Browsers supporting native light dismissal also
accept a click outside the sheet. Set `--at-sheet-width`, `--at-sheet-top` and
`--at-sheet-gap` on its container for the host layout. Use
`Segments variant="underline"` inside a workbench to switch sections.

### Editing controls

- **Actions.** Use `Button` for commands and toggles, `Icon` for a named tool and `Action` for the quiet, primary or media action recipes. Give icon-only commands a translated name. Set pressed state only for toggles. `Toggle` makes its translated label clickable.
- **Choices.** `Segments` groups radios under one accessible name. `Choice` uses numeric IDs and `Menu` uses string keys. Keep IDs unique and stable. Up to eight items use a short picker. Longer lists or a supplied search label open a searchable dialog. Arrow keys move focus, Enter chooses and Escape dismisses the dialog. `ChoiceList` keeps filtering inline. `DialogMenu` uses a native select inside a modal.
- **Values.** `Slider` defaults to 0 through 100 in steps of 1. Supply bounds, units and a formatter for other scales. Preview on change and commit on change end. `DecimalField` selects its initial localized string on focus. Escape requests cancellation. The host owns parsing, validation and errors. Supply a name for form submission or an optional `accept(text)` callback to handle Enter locally.
- **Angles.** `AngleDial` controls whole degrees from −180 to 180, clockwise from the top. Drag the ring, use the native range keys or select the value to type. Enter applies a valid edit. Escape cancels an edit or restores the angle at the start of a drag. Supply a formatted value through `format`, localized strings for `label`, `entryLabel` and `rangeError`, and `numbers.decimal` and `numbers.parse` for text entry. Return `NaN` for empty or malformed input. Use `icon` for an optional Lucide handle and `--at-angle-height` to size the dial.
- **Colour.** Pass a six-digit hex colour. Update the displayed value on `onChange` and accept or restore the saved colour on `onChangeEnd`. Text entry sends one completed value. Keep undo in the host.
- **Collections.** `CollectionPanel` takes an open flag, a translated disclosure name and an optional formatted count. It hides the list without unmounting it. The editor decides where the panel lives and which selections survive a change of tool.
- **Time.** `FrameTrack` accepts a zero-based frame and inclusive last frame. Pass a localized label and value text. The optional plot uses a 320 by 40 view box and a vertical percentage from the top, defaulting to 50. The host owns playback and seeking. Load `@tonewright/atelier/time.css` when using it.

Use the public `at-command-list` class on a popover’s command container to stack actions in a scrollable column.

### Picture choices and focus

`PictureChoices` takes a group label, a positive column count, items and a `choose(id)` callback. Give each item a stable ID, translated label and optional description, decorative artwork, selected state and disabled state. Supply `fallback` for missing artwork. Keep interactive content outside the artwork.

Mouse hover and keyboard focus call the optional `preview(id)`. Leaving, blurring or pressing Escape ends the preview with `preview(undefined)`. A click or keyboard activation calls `choose`. The host owns the selection and any preview rendering. Arrow keys, Home and End skip disabled choices.

For searchable forms, create `const fields = useFocusTargets<string>()` once in the parent and pass `focusRef={fields.target(id)}` to each Slider, Switch, Toggle, Select or Choice. Call `fields.focus(id)` to focus the control. It returns false for disabled or unmounted fields, so a search can continue to the next match.

### Compact playback

Use `<ToolBar variant="transport" label={label}>` around a `FrameTrack`, step buttons and a speed picker. The toolbar supplies a labelled group, compact controls and a round accent icon button. The host arranges the children, supplies translated labels and sets `busy` while waiting for data. Text controls include 8 px of padding on each side so the highlight surrounds the label. The default toolbar is unchanged.

Without points the track shows elapsed progress. With points it shows a curve and a position marker. Use `--at-track-height` to change the 32 px track height (minimum 26 px). Set `--at-track-grid` to a CSS background for a sampled plot. Keep the same frame and focus when toggling detail. Arrow keys move one frame. Home and End reach the bounds. Seeking reports the new frame immediately and the host decides whether to pause.

The [exports](src/index.ts) define the available controls. React Aria Components handles input semantics and focus. Lucide supplies icons. Keep primitive classes private. In browser tests prefer accessible names and use `@tonewright/atelier-react/testing` only for geometry that has no accessible role.

## Verification

The source tests exercise translated names, separate radio groups, signed keys, disclosure relationships, decimal drafts and single-frame positioning. Check keyboard focus, pointer dragging, reduced motion and long translations in the target browser. A static render cannot establish screen reader behaviour or focus restoration.
