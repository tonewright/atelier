# Precision input · One property, three ways to edit

**A7.2b study.** Use a property row when an artist needs to explore a range, repeat a step and type an exact number while watching the same subject. For a single exact entry, a labelled number field takes less space. For named choices, use a small set of buttons or a select.

![A print with Zoom and Sun offset rows, each pairing a numeric reading and unit with a slider and two step buttons](precision.png)

## Try it

Open [Precision input](../../showcase/index.html#precision) from a checkout. Zoom changes the viewing scale. Sun offset moves the sun and its reflection in the artwork. Both use the [same binding](../../controls/precision.js).

1. Increase **Zoom** once to 125%. Focus its slider and press F2. Type 175. The print enlarges and the row identifies the original 125%. Escape restores it.
2. Enter 133. The draft stays editable, the view returns to 125% and the message explains the 25% step. Type 150 and press Enter to keep it.
3. Drag **Sun offset**, press Escape before releasing and keep moving. The sun should stay at the original position through release. Use the minus button to move it by 5 px without dragging.
4. Type −65 using a minus sign and the digits, then Tab away. Switch to French or Arabic. The reading, offset and viewing scale should survive. In Arabic the slider follows the reading direction while the artwork keeps its orientation.
5. In **Buttons**, choose **Save SVG**. The full print should include the new sun position. Zoom only changes what you see while editing.

| Property | Start | Limits | Step | Saved in the print |
| --- | ---: | --- | ---: | --- |
| Zoom | 100% | 100–200% | 25% | No |
| Sun offset | 0 px | −120 to 120 px | 5 px | Yes |

## Input and recovery

- **Slider.** Drag or hold an arrow key to preview. Release sends at most one changed value. Escape or focus loss during a gesture restores the original. Enter or F2 selects the number for typing.
- **Number.** A valid draft previews immediately. Enter or leaving the field accepts it. Empty, out-of-range and off-step drafts set `aria-invalid` and restore the picture. Enter keeps an invalid draft available for correction. Escape or leaving an invalid field restores the accepted number.
- **Step buttons.** Click, tap or use Space or Enter. Each activation moves one native step. At a limit the unavailable direction stays focusable with `aria-disabled` so focus stays on the button. The opposite direction remains available.
- **Host rejection.** A host can decline a legal input by retaining its accepted value. Both controls and the preview return to that value. A status message explains the refusal. The showcase accepts every legal step. The [consumer check](../../tests/consumer/browser.mjs) exercises refusal.

## Integration

Use the [package recipe](../../package/README.md#pair-a-slider-with-exact-entry). The number input defines the bounds and step. Give both inputs the property name and unit, connect them to a shared status, and supply distinct localized names for both buttons. A native number input uses browser conventions for entry. The host supplies localized readings, instructions and complete messages. Check signs, long labels and the unit at enlarged text sizes.

The row reads the accepted value synchronously. A preview can be repeated or abandoned. Keep history and persistence in the commit handler. Refresh after an external change and destroy before removing the controls. For delayed decisions, staged edits or explicit Apply, use the [individual bindings](../decisions/004-precision-input.md) and manage pending state in the host.

## Evidence and limits

Run `node tools/check-values.mjs --preview` with the [Chrome setup](visuals.md#reproduce-the-checks) to exercise [the two rows](../../tools/check-values.mjs) and write `.local/precision.png`. The [showcase check](../../tools/check-actions.mjs) covers layout at 200% root text in three languages. The [package checks](../../CONTRIBUTING.md#check-the-package) cover fractional steps, a grouped hold, rejection, refresh and teardown.

Chrome on Windows exercised keyboard, mouse, emulated taps, forced colours and right-to-left input. The [accessibility study](accessibility.md) checks recovery and slider contrast in Chrome and Firefox. Physical touch and pen, screen reader announcements and native speaker review still need evaluation. Observe whether artists use the step buttons often enough to justify shortening the slider.
