# Meridian · Previewing a finish

**A6 second application.** Can an artist try a colour across several parts, check it against the original and keep or undo the whole look in one step?

![Meridian with a lagoon dial, the parts list on the left and a 70 percent tint pending on the right](meridian.png)

## Try a look

Open [Meridian](../../examples/finishes/index.html) from a checkout. All edits live in this tab. Reloading returns the watch to its original finish.

1. Select **Main dial**. Choose **Lagoon**. The first swatch sets the strength to 70%. Try changing the strength, then press Escape before releasing the pointer. The reading and the dial should return to 70%.
2. Type **-15** in Brightness and press Enter. Search for `moon`, press Enter to select **Moon disc** and choose **Iris**. Two parts should be pending.
3. Choose **Detail**, then switch between **Original** and **Working**. The framing stays fixed. The original is read-only. You can also hold B outside the fields to peek. H hides the tools. Escape brings them back.
4. Choose **Apply look**. On the moon disc, choose **Restore original** to stage its original finish. Choose **Discard** to return to the applied look.
5. Search for `case` and press Enter. Choose **Undo**. The dial and moon should both return to their starting colours. The list reveals **Moon disc**, the active part when the look was applied. Focus returns to Tint strength.

A swatch keeps any nonzero strength. Tint strength accepts 0–100% and Brightness accepts −40% to +40%, both in whole steps from an initial 0%. Each number can be typed, stepped or dragged. Enter or leaving a valid field updates the draft. You can also choose Apply look or Discard directly from a valid entry. Escape cancels the entry. Leaving an invalid entry restores the previous value. Undo is unavailable while visible edits are pending. Apply or discard those edits first. If the selection at Apply was unchanged, Undo reveals the first changed part in list order.

## What carried over

[Trial D](../evaluation.md#trial-d-carry-the-pattern-into-a-second-product) compares the [motion and inlay editor](pilot.md) with an appearance preview. Both examples consume the same [collection](../../controls/collection.js), [number bindings](../../controls/precision.js) and [foundations](../foundations.md) directly. Each runs independently.

| Decision | Lunaria | Meridian |
| --- | --- | --- |
| Target | 180 engraved marks in the inspector | Nine parts in a separate left column |
| Focus | Search, group, reveal, row, reading, range. Exact entry opens a dialog. | Search, group, reveal, row, swatches, then inline fields and ranges. |
| Units | Degrees for tilt and swing, milliseconds for period, inverse seconds for damping | Whole percentages for colour and brightness |
| Commit | Each completed numeric gesture enters the current inspector’s history | A gesture changes the draft. Apply records all changed parts together. |
| Compare | Two poses at the same frame, with a replaceable reference | One fixed frame alternates between the immutable original and the working look |
| Recovery | Undo reveals the edited mark and focuses the affected range. Redo is available. | Discard abandons a draft. Undo restores one applied look and focuses the revealed part’s first range. |
| Other actions | Playback, bookmarks, pinning and material inspection | Swatches, framing and per-part restoration |

The common behaviour ends at finding a choice and signalling an edit. Meridian’s [look model](../../examples/finishes/look.js) owns the undo boundary. Its [editor](../../examples/finishes/editor.js) decides how focus returns, and the [watch drawing](../../examples/finishes/watch.js) interprets the colours. A shared history tied to slider release would split one look into several undo steps. Keep history and comparison in the applications. Revisit this if two independent editors need the same commit, selection and recovery rules.

The batch approach puts a decision between the artist and Undo. Observe whether people can identify the pending parts after changing a filter. If they apply a change they forgot about, compare the count with a named list of pending parts.

## Reproduce the checks

Run `node tools/check.mjs` for [look and history tests](../../tests/look.test.mjs). With the [optional Chrome setup](visuals.md#reproduce-the-checks), run `node tools/check-finishes.mjs --preview`. The [browser check](../../tools/check-finishes.mjs) exercises both applications and writes `.local/meridian.png` at 1440 × 906.

Chrome 159 on Windows at device scale 1 passed the two editing paths offline. The layout check covers 860 × 700, 1000 × 700, 1280 × 800, 1440 × 906 and 1920 × 1080 with compact spacing and solid inspectors independently off and on. Software rendering reproduced the original and restored watch images in the same run.

The illustration uses colour mixing in sRGB. Physical materials, colour calibration and rendering performance remain untested. The automation uses keyboard, mouse and emulated touch. A separate check sets the root font size to 200% at 860 × 700 and checks a long heading and a signed reading for horizontal overflow. An Arabic collection exercises right-to-left labels, result counts, keyboard selection and recovery with forced colours and reduced motion enabled. The [search tests](../../tests/collection.test.mjs) cover Turkish case mapping and Japanese voicing marks.

These are isolated examples. Full translations, physical devices, screen readers, other engines and observed editing sessions remain open.
