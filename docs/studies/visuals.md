# Lunaria · Visual studies

**Question.** Can a person compare two finishes or read a moving value when the typeface, spacing or surface changes?

Open [Lunaria](../../examples/visuals/index.html) from a local checkout. The six scenes use the [desktop workspace pattern](../../patterns/workspace/workspace.css) and one original vector illustration. All artwork, fonts and controls work offline. The enamel colours, dimensions and response curve are illustrative.

Use the default **Visual study** layout for the comparisons below. The [Workspace layout](workspace.md) adds playback, frame bookmarks and a comparison of motion and finish. The [Editing pilot](pilot.md) also offers a searchable collection and magnified material detail.

## Make a controlled comparison

Start with **Materials**, choose **Iris** and open **Compare**. The left moth keeps the Celeste finish. The right moth uses Iris. Changing the lighting or artwork brightness affects both. Use **Exit comparison** to return to the previous scene.

Open **Display**, change one setting and choose **Done**. Switch between **Show baseline** and **Show trial** in the footer. The artwork, scene, light, finish and sample frame stay fixed. Display settings follow system preferences for reduced motion and transparency where supported. The switches can request further reduction. **Restore display** clears only the display settings. **Reset study** also restores the sample.

The URL fragment records the layout, scene, artwork brightness and display settings. For example, append `#scene=Physics&density=compact&surface=solid` to the local page address. Finish, isolation, lighting controls, sample frame and temporary baseline inspection are session state.

| Scene | Try | Inspect |
| --- | --- | --- |
| Studio | Change between the paired faces, Plex alone and the system fallback. Turn on long labels. | Does the work's name still fit beside the silhouette? Does the large count stay distinct from its unit? |
| Parts | Isolate one pair of wings. Switch between compact and regular spacing. | Can you locate the active row and read the count? Isolation ends when leaving this view and returns on the next visit. |
| Materials | Try each finish on the lightest and darkest artwork. Navigate by keyboard. | Can you distinguish a selected finish from a focused control? |
| Physics | Set swing to 36°, damping to zero and keep the 600 ms period. Choose First peak, then move the chart slider to frame 27. | The reading changes from +36.0° to −36.0°. Check both tips and the sign without moving the frame. |
| Lighting | Choose a light and reverse the key rotation. Toggle the solid inspector. | Look for a moving control, a cut-off sign or a competing edge near the wing. |
| Review | Compare two finishes. Turn on the fallback and long labels. | Check the side labels and central divider. The two subjects must retain the same scale. |

## What changes and what stays fixed

The [workspace preferences](../foundations.md#workspace-preferences) keep the original faces and regular spacing by default. Compact spacing and solid inspectors are independent options. The remaining [trial styles](../../examples/visuals/trials.css) load only in this example. For exact values, cancellation and history in Physics and Lighting, follow the [input study](../decisions/004-precision-input.md).

- **Type and density.** Plex alone and a Georgia/system stack are alternatives. Compact spacing reduces the height of chapter and choice rows. The long title tests wrapping with Latin diacritics. Testing another writing system will require appropriate content and fonts.
- **Colour and surface.** Brightness changes the artwork independently of control colours. The solid inspector paints an opaque backing around the existing bounds. It keeps the same control positions. Check the [solid contrast pairs](../foundations.md#contrast-on-solid-surfaces) separately from focus indicators on imagery.
- **Motion.** A short transition accompanies changes in brightness and control state. Reduced motion removes those transitions. The plot is manually sampled. The selected frame stays under the reader's control in either mode.

## Reproduce the checks

Run `node tools/check.mjs` for the data, artwork and repository checks. The optional [scene check](../../tools/check-scenes.mjs) needs an installed Chrome browser and Playwright Core. From a clean checkout, install the browser driver locally and run the test.

```sh
npm install --no-save --no-package-lock --ignore-scripts playwright-core@1.61.0
node tools/check-scenes.mjs
```

Playwright Core (Apache-2.0) drives the installed browser, including keyboard input and media preferences. It adds no runtime dependency to the page. A manual pass through the table above works without it.

To reproduce the [Studio preview](lunaria.png), use `node tools/check-scenes.mjs --preview`. Inspect the new `.local/lunaria.png` before updating the illustration. The tool leaves tracked files untouched.

### Recorded desktop pass

Chrome 159 on Windows, device scale 1, en-US, 30 December 2026. The table covers the Visual study layout. Each size ran all six scenes in the default configuration, then again with system fallback, compact spacing, long labels, solid surfaces and reduced motion together.

| Viewport in CSS pixels | Regular | Combined trial |
| --- | ---: | ---: |
| 860 × 700 | 6 of 6 | 6 of 6 |
| 1000 × 700 | 6 of 6 | 6 of 6 |
| 1280 × 800 | 6 of 6 | 6 of 6 |
| 1440 × 906 | 6 of 6 | 6 of 6 |
| 1920 × 1080 | 6 of 6 | 6 of 6 |

The check measures overflow in the rails, inspector, bars and reading, and tests the artwork bounds against the stage and controls. It exercises both signed extremes at each size. A separate pass checks the baseline switch, the Plex alternative, solid inspector bounds, transition duration and a forced-colour layout.

The first Physics layout cut off a raised wing. Its drawing now reserves the full angular sweep before the first sample. The fallback displacement needed a separate line box to accommodate the descenders. The computed transition duration also revealed a selector that overrode the system motion preference. The browser check covers these regressions.

Passing these checks does not establish legibility, accessibility conformance or user preference. The next [evaluation](../evaluation.md) should include enlarged text, other writing systems, keyboard and screen reader feedback, and a second rendering engine. Use [the comparison protocol](../decisions/003-visual-baseline.md) for visual changes in each application.
