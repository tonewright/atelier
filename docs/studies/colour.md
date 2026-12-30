# Colour wells and picker

**A7.2d study.** An artist wants to change the sunlight in a print. How can they compare a new ink with the original, try a few variations and keep just one change?

![Sunlight retains its Apricot well while the print, fields and selected Orchid swatch show the preview](colour.png)

## Try the edit

Open [Colour](../../showcase/index.html#colour) in the showcase.

1. Choose Orchid. The sun, stars and reflections change together. The Sunlight well keeps the saved value `#FFCB79`. The reading below the palette names the preview.
2. Change the hue. Tap the colour field or enter saturation and brightness directly. Press Escape inside the picker to restore Apricot and return focus to Sunlight.
3. Choose Lake. Type `BC97F2` in Hex and press Enter. The Lake well now shows the accepted value. Try an incomplete code and check that Apply stays unavailable until you correct or cancel it.
4. Start another preview and switch languages. The preview stays in place. Go to Buttons and save the SVG. Only the accepted edit travels with the print.

The reference below the editor lists interface colours. Switching between Hex and RGB there changes only how the reference is written.

## What stays visible

A native colour input suits an immediate change to one value. This editor spends more space to keep both saved inks visible beside the drawing. A pending edit locks the other well until the artist applies or cancels. If artists regularly need to judge both replacements together, test a shared draft before extending this interaction.

| Input | Behaviour |
| --- | --- |
| Well | A named button shows the saved hex value. The pressed well identifies the edit target. |
| Swatch | A button names the colour and its code. A ring and pressed state identify the matching draft. |
| Hue | A native slider covers 0 to 360 degrees in whole steps. Both ends represent red. |
| Colour field | Saturation increases to the right and brightness increases upwards. Tap or drag. The two labelled number inputs cover the same range in whole percentages from 0 to 100. |
| Hex | Enter six sRGB digits with an optional leading hash. Keep the last valid preview while correcting an error. |
| Apply and Cancel | A changed, valid colour enables Apply. Escape and Cancel restore the accepted colour. Cancelling during a drag stops the gesture. |

The slider and hex codes keep their direction in right-to-left layouts. The remaining controls follow the document direction. Native inputs expose all three channels to assistive technology. The two-dimensional field duplicates those inputs and stays outside the accessibility tree. A status region reports previews, invalid input and rejected edits. An invalid field links to the message until correction or cancellation. Returning to the well brings its name and reading into view.

## Ownership and checks

The [binding](../../controls/colour.js) keeps unrounded coordinates between edits. The [showcase](../../showcase/inks.js) tracks each ink independently even when their values match. See the [package recipe](../../package/README.md#preview-a-colour) for acceptance, cancellation and teardown. This study covers opaque sRGB colours with synchronous acceptance. Alpha, device profiles, print conversion and delayed rendering remain outside its scope.

With the [Chrome setup](visuals.md#reproduce-the-checks), run `node tools/check-colour.mjs --preview` for the [editing sequence](../../tools/check-colour.mjs) and `.local/colour.png`. The [conversion tests](../../tests/colour.test.mjs) cover neutral colours and exact round trips. The [installed package check](../../tests/consumer/browser.mjs) exercises disabled controls, rejection and teardown.

Chrome on Windows exercised keyboard input, pointer drags, emulated taps, forced colours, 200% root text, English, French and right-to-left Arabic. The [accessibility study](accessibility.md) repeats part of this task in Firefox. Physical touch and pen, screen reader announcements and native speaker review remain open.
