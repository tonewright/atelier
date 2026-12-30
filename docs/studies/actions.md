# Atelier showcase · Actions and focus

**A7.2a study.** An artist checks a print at several scales, hides a layer and saves the composition. Which actions need a visible edge? Can the artist use the same controls with the keyboard, with enlarged text or in a right-to-left layout?

![The shared print beside quiet, outlined and primary buttons in the showcase](showcase.png)

## Try the controls

Open the [showcase](../../showcase/index.html) from a checkout. All sections share a single print. Choose **View markup** to inspect the current control. The three Save SVG buttons on the Buttons page run the same command so you can compare their emphasis.

1. Tab through the navigation to **Zoom in**. A hint describes the effect. Press Escape to dismiss it. The focus ring stays on the button. Press Enter to reach 125%.
2. Choose **Fit print**. Its faint background marks the target without a visible border. The button becomes disabled at 100% and focus returns to Zoom in. The next Tab reaches the quiet Save SVG button.
3. In [Switches](../../showcase/index.html#switches), turn off **Stars** and enable **Thirds grid**. Zoom in again. Return to Buttons through the navigation and select **Save SVG**. Open the downloaded file. It should contain the full composition without the stars or viewing grid.
4. Choose **Français**, then **العربية**. Check the names, descriptions, percentage and reading direction. The landscape, layer choices and scale should stay put.
5. In [Meridian](../../examples/finishes/index.html), open **Display**. Shift+Tab from Compact spacing to the close icon. Press Escape once to dismiss the hint, then again to close the dialog. Focus should return to Display.

In [Collection](../../showcase/index.html#collection), open the group filter. Use the arrow keys to explore the choices and Enter to apply one. Escape closes the list without changing the filter. Browsers that support customizable selects show a gold check beside the current choice and a separate ring for keyboard focus. Other browsers use the system picker. Both the filter and the language menu use native select elements.

## Choose a button

| Emphasis | At rest | When to use it |
| --- | --- | --- |
| Quiet | Subtle fill, no visible border | A familiar action next to related controls, such as Fit print beside zoom or Close in a dialog |
| Outline | Visible border, transparent interior | An action whose target needs a clear edge, such as either zoom button |
| Primary | Warm fill, no separate visible border | The action that completes the task, such as Save SVG |

All three keep the same minimum target height of 44 CSS pixels. Hover and press change the surface. Keyboard focus adds a ring with a dark outer edge. Forced colours can restore a border. Give buttons a predictable surface with enough contrast. Prefer a visible edge when people might mistake a command for static text.

Use the [package examples](../../package/README.md#choose-an-action) for markup. The [stylesheet](../../controls/actions.css) supplies emphasis and focus. The host chooses the command, label and next focus target. If an action disables itself, move focus to the next useful control.

## Commands, settings and hints

- **Buttons** run a command. Enter, Space and a click use native activation. Provide a visible label when the icon could be ambiguous. Give icon buttons a translated accessible name and hide decorative paths from assistive technology.
- **Switches** change an immediate two-state setting. Use a stable label, a native checkbox with the switch role and the checked property. Space or a tap on the label changes it. Position and colour both indicate state. Use a checkbox for a choice awaiting submission.
- **Tooltips** supply optional descriptions. The [binding](../../controls/actions.js) requires an existing tooltip with a unique ID and a trigger that references it through `aria-describedby`. It uses a manual browser popover. Keyboard focus opens the hint immediately. Pointer entry waits 350 ms and allows 180 ms to cross the gap. A person can hover the hint, dismiss with Escape or move away. Keep essential instructions in the interface and interactive content outside the hint.
- **Localization** belongs to the host. Translate the visible label, accessible name, description, image alternative and numeric reading together. The [showcase](../../showcase/guide.js) uses whole messages, language and direction attributes, and locale-aware percentages. Keep the artwork in its original orientation.

## Evidence and open questions

Run `node tools/check.mjs` for [placement and role contrast](../../tests/actions.test.mjs). With the [Chrome setup](visuals.md#reproduce-the-checks), run `node tools/check-actions.mjs --preview` for [both contexts](../../tools/check-actions.mjs). The command writes `.local/showcase.png` and `.local/display.png`. The [package check](../../CONTRIBUTING.md#check-the-package) exercises teardown in a clean browser page with its optional browser flag.

Chrome on Windows exercised keyboard and pointer input, emulated touch, accessibility tree names and descriptions, the three languages, 200% root text, forced colours and reduced motion. The checks cover selected states. Screen reader announcements, physical devices, native speaker review and other browser engines still need evaluation.

Observe whether artists find Fit print without help. If they overlook it, compare an outlined button in the same position. Measure whether the extra edge helps them recover framing.
