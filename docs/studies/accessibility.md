# Accessibility · From a rejected value to a saved print

**A7.3 study · Manual trials open.** Can someone recover an edit, change tools and save the intended result without a mouse? In the [showcase](../../showcase/index.html), the same print follows the artist across all nine sections. This lets us verify the final artwork as well as focus, names and readings along the way.

The [review criteria](../research/systems.md#accessibility-has-observable-outcomes) use WCAG 2.2 AA as a design reference. The following results cover specific tasks. They establish neither conformance nor support for a device.

## Try the keyboard edit

Start with a fresh page in English. Use Tab and Shift+Tab to reach links and controls, Enter to follow a link and Space to toggle a switch. Each section link moves focus to the new heading.

1. In **Precision input**, replace Zoom with 133 and press Enter. The field keeps the invalid draft. The message explains the step and the print stays at 100%. Correct it to 125. Set Sun offset to −65 px. On its slider, hold Left and press Escape before releasing Left. Check the original offset.
2. In **Collection**, search for `bird`. Press Down and Enter to select Birds. Tab to its visibility button and press Space. The opacity choices become unavailable.
3. In **Workspace**, confirm Birds is still selected. From the toolbar press End, then Enter. Open **Reset layers**. Escape should return to Reset, then to Layer actions on a second press. Birds should still be hidden. Tab to Visible, turn it on and change opacity to 50%.
4. In **Colour**, enter `bad` in Hex. Tab away and back. The field should still explain the error. Escape returns to Sunlight. Enter `bc97f2` and press Enter. The well now reads `#BC97F2`.
5. In **Time**, focus the curve and press Right once. Hold B and release it. Compare should switch off, frame 37 should stay selected and zoom should still be 125%. Use **Compare** twice to do the same check without holding a key.
6. In **Buttons**, save the SVG. It should contain the full print with the new ink, Birds at half opacity and both the sun and its reflection offset by −65 px. The timing preview and viewing zoom stay out of the file.

## Findings

In Firefox with forced colours, the slider thumbs were visible but both tracks disappeared. Using system colours for the track and thumb restored both. On the offset slider, the count of columns with a visible contrast edge rose from 0 to 221 out of 225.

| Before | After |
| --- | --- |
| ![Zoom and Sun offset show isolated circles with no track between the step buttons.](precision-before.png) | ![Both sliders show a dark track with a contrasting gap around the thumb.](precision-forced.png) |

| Observation | Change and check |
| --- | --- |
| Section links moved keyboard focus to an unmarked heading. The current link lost its diamond in forced colours. | Outline the heading on keyboard focus. Underline the current link in forced colours. Check both after navigation. |
| At 200% root text in Firefox, returning to the well left its name above the viewport. | [Reveal the whole well](../../controls/colour.js) after applying or cancelling. Check focus, the top edge and the target under its centre. |
| The Hex error appeared below the palette but had no programmatic link back to the field. | Associate the invalid field with its own status until correction or cancellation. Check the error description in Chrome’s accessibility tree. |
| The numeric input itself was about 22.4 CSS pixels tall inside a taller clickable label. | Give the input a minimum height of 24 CSS pixels. The surrounding row keeps its original size. |

**Open question for screen readers.** Chrome 159 reported `37` as the timeline slider’s value text through the DevTools accessibility tree. The element’s `aria-valuetext` was `Frame 37 of 120 · +34 px`. Check what a listener actually hears when stepping, comparing and returning. Adding a second live announcement could repeat the value on platforms that already speak it.

## Platform and device matrix

These are automated observations from Windows 11, build 26300. Both browsers ran headless in English at one device pixel per CSS pixel. Firefox is the Playwright build. Media preferences and touch events were emulated.

| Task | Chrome 159.0.8154.113 | Firefox 151.0 |
| --- | --- | --- |
| Keyboard edit through SVG export, 1440 × 906, reduced motion | Passed | Passed |
| Same edit, 860 × 700, 200% root text, forced colours and reduced motion | Passed | Passed |
| Tap without dragging, 320 × 640, reduced motion | Passed | Passed |
| Forced colours, columns with visible track contrast at 1440 × 906 | Offset 223/225, hue 343/345 | Offset 221/225, hue 341/345 |
| Browser accessibility tree | Hex error linked, timeline speech unresolved | No tree inspection |

The tap path changes layer settings, cancels a reset, moves the sun one step, applies a swatch, taps near the timeline midpoint and steps to frame 62 for comparison. Across the nine sections, each engine measured 166 target boxes including repeated controls and focusable step buttons at a limit. The count excludes natively disabled controls. Each measured at least [24 × 24 CSS pixels](https://www.w3.org/TR/WCAG22/#target-size-minimum). The check covers the initial surfaces and allows vertical scrolling. It does not measure every transient state.

The [foundation tests](../../tests/roles.test.mjs) check solid colour pairs. For the two rendered tracks, the browser check samples each column near the vertical centre against its own background. It looks for a contrast ratio of at least [3:1](https://www.w3.org/TR/WCAG22/#non-text-contrast) in at least 75% of columns. That coverage threshold is a regression check for a missing track. It allows space around the thumb. It cannot certify contrast for every pixel, theme or image.

## Manual trials still needed

| Platform and input | Task and evidence to record |
| --- | --- |
| Windows with NVDA and Chrome or Firefox | Repeat the keyboard edit. Record the words heard for the error, saved reading, dialog, selected layer, frame and comparison. Check for missing or duplicate speech. |
| macOS with VoiceOver and Safari | Repeat the same task. Record how navigation enters the toolbar, returns from each surface and reaches the curve. |
| Touchscreen with and without a screen reader | Run the tap path, including the step buttons and persistent Compare. Check exact frame selection and whether a swipe to scroll changes the value. |
| Pen on a touch display | Try a single tap, drag, loss of contact and interruption on a slider and the colour field. Verify the last accepted reading and any pending preview. |
| System magnification and contrast themes | Test real browser zoom, dark and light system palettes and reduced motion. Check the focused control, messages, tracks and wells at each return. |

Use the [evaluation protocol](../evaluation.md#report-one-observation) to record the device, browser, assistive technology, settings, outcome and recovery. Keep recordings and personal details out of public reports. A barrier that prevents completing or recovering an edit keeps the affected control experimental.

## Reproduce the checks

Use the [Chrome setup](visuals.md#reproduce-the-checks). Run from the repository root. The Firefox install downloads the browser paired with the pinned Playwright Core version. It adds no runtime dependency to the showcase.

```sh
node tools/check.mjs
node tools/check-accessibility.mjs --preview
node node_modules/playwright-core/cli.js install firefox
node tools/check-accessibility.mjs --firefox --preview
```

The [browser check](../../tools/check-accessibility.mjs) runs the task offline and prints the browser version, target count and contrast samples. The optional preview writes the precision and colour captures to `.local/`. The [previous precision styles](https://github.com/tonewright/atelier/blob/8731c947a88cd9512898bbac638d60a1c7a0ee5b/controls/precision.css#L102-L108) provide the comparison.
