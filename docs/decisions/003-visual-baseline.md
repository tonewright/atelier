# 003. Preserve all six workspace views

**Standing** Visual reference for Ensemble, 30 December 2026.

## Decision

The six accepted desktop views define the appearance of Atelier in Ensemble. An extraction succeeds when the same document, state and renderer produce the same pixels. A convincing resemblance is insufficient. Verify the whole frame, including the subject, camera, lettering, controls, tonal transitions and empty space.

The [workspace stylesheet](../../study/workspace.css) records this composition. Its selectors describe the study host. It assumes a full window, border-box sizing, the original control behaviour and a host renderer. The host maps the `--control-*` properties to its inputs at the scope where each property changes. The entry point imports [roles](../../study/roles.css), [fonts](../../study/fonts.css), [frame](../../study/frame.css), [chapter styles](../../study/chapters.css) and [window constraints](../../study/windows.css) in that order. These files are a design reference. Installing this stylesheet into another document would affect its headings, navigation and window layout.

The [ribbon](../../study/index.html) isolates interaction and legibility questions. Its simpler controls, spacing and subject cannot establish workspace fidelity. The [continuity proposal](002-continuity.md) remains an experiment where the existing views use different camera presets.

## Capture contract

Use the original six captures as read-only references. Use the same host, subject, document state, fonts, browser build, operating system, locale, graphics backend and scale. The reference environment is Windows, Chrome 159.0.8154.113 with SwiftShader, en-US, 1440 × 906 CSS pixels at device scale 1, default zoom. Capture the viewport as a lossless PNG with no browser frame. Wait for the fonts and scene, keep the pointer at the top left and allow the view to settle. Activate each chapter without moving the pointer across the controls. Leave framing unlocked. Start a fresh document and visit the views in order.

| View | State and landmarks to inspect |
| --- | --- |
| Studio | Opening camera, complete silhouette, large part count, project statistics and chapter 01 |
| Parts | Eight visible parts, selected row, individual visibility controls and selection statistics |
| Materials | Default colour map, texture inset, channel choices, material selector and framed detail |
| Physics | Heavy preset, five joints, guide visible, frame 5 of 120, 124.7 mm reading and response curve above the footer |
| Lighting | Daylight before changing the room, lighting presets and controls, uninterrupted gradient behind the subject |
| Review | Choose Indoor in Lighting, then open Review. Reference on the left, working copy on the right, four changes with units and an empty bookmark list |

Use the view names above as filenames with the `.png` extension. Keep all captures outside version control. For a new set saved in the ignored `.local/captures` directory, run the following.

```sh
node tools/check-views.mjs .local/captures
```

The [checker](../../tools/check-views.mjs) pins SHA-256 digests of the original PNGs. It has no update mode. A missing or changed file fails. A different encoder can change the bytes without changing a pixel. Diagnose failures by decoding both files to equal-size RGBA arrays and counting pixels with any unequal channel. Record the count, bounds, maximum channel difference and capture environment for each view. Inspect typography, compositing and frame state before changing layout. Never crop, mask, rescale, round away a channel difference or average across views.

## Initial comparison

On 30 December 2026 two complete runs with a stationary pointer matched all six original PNGs byte for byte, including the run after splitting the stylesheet. Each view contained 1,304,640 pixels. The extracted styles ran in the same study host with its existing controls and renderer.

Earlier runs with pointer navigation showed intermittent one-level channel differences in Parts, Physics and Lighting. A separate, repeatable difference around the arrows in Review went away when the workspace font fallback was restored. Keep pointer interaction checks separate from the stationary capture. Do not waive a failed comparison on the basis of these observations.

## What earns a change

- **Refactoring** requires zero differing pixels in each of the six views. Record any capture instability. A match in one environment says nothing about another.
- **New input and recovery states** must leave the established resting views intact. Check focus, cancellation, stale replies and a rejected edit separately.
- **Visible improvements** need a separate comparison against the same six references, a specific artist task that gets better and explicit design approval. Keep the existing reference until that decision is recorded. Explain any cost in legibility, precision, framing or access. A gain in one chapter cannot excuse a regression in another.
- **Additional environments** need their own [evaluation](../evaluation.md). A compact layout, large text, fallback script or high-contrast mode must protect access and the subject. Measure them independently of the desktop reference.

Only maintainers with access to the original material can perform the full comparison. Public checks cover the role definitions, assets, examples and edit model. Publish findings and reproducible public studies. Keep the source material and screenshots private.
