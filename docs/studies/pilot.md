# Lunaria · Editing one of 180 inlays

**A5 editing pilot.** A thin gold mark near a wingtip is easy to confuse with the next one. Can an artist adjust it, check the finish in detail and undo the change after looking elsewhere?

![The right wingtip circled on Lunaria and Right edge 10 selected in the filtered list with a tilt of 38 degrees](inlays.png)

## Follow one edit

Open the [editing pilot](../../examples/visuals/index.html#scene=Parts&mode=pilot) from a local checkout. Alternatively, open **Display**, set **Layout** to **Editing pilot** and choose **Parts**.

1. Search for `right edge`. Ten marks match. Select **Right edge 10**. Check the ring at the tip of the right forewing and the name above the slider.
2. Select the **0°** reading. Type **38** and press Enter. The tilt is relative to the original engraving. Each mark starts at 0° and accepts whole degrees from −45° to 45°. Escape restores the previous angle.
3. Choose **Inspect material**, then **Iris**. The detail shows the same mark at a larger scale. The finish applies to the whole specimen. Select the name below the detail to return to the inlay.
4. Choose **Physics**, play the sample and bookmark a frame. **Compare** holds the two poses at the same moment. Check the changed inlay count. **Set as reference** captures all the angles along with the finish and response. Choose a bookmark to return to the curve.
5. Return to **Parts**. Clear the query, filter to **Left** and select **Left edge 01**. Choose Undo. The inspector should reveal **Right edge 10** at 0°. Redo should restore 38°. The left wing and any pinned reference should stay unchanged.

## Selection and recovery

The [collection](../../controls/collection.js) keeps search, group and selection separate. A query matches words in any order, ignoring case and accents. Filtering never changes the edit target. The name above the slider stays visible even when the result count reaches zero. **Reveal selected** clears filters that exclude the target and moves focus to its row.

In the search field, Down moves to the first result and Enter selects it. On a row, use Up, Down, Home or End to move focus and Enter or Space to select. Tab leaves the list from the row you are browsing. Exiting Compare restores focus to that row even if a different mark is selected. A check mark identifies the current selection. The ring follows the selection on the drawing. The [number control](../decisions/004-precision-input.md) handles precision and cancellation.

The [example](../../examples/visuals/inlays.js) owns the 180 identifiers, artwork, magnified view and history. Each forewing has nine bands of ten marks. Each tilt edit records the identifier and both values. Undo follows that identifier even if another row is selected. Switching layouts keeps the edits in this tab. The other layouts hide the inlays. Reset study and reload clear the sample edits.

## What to check

Run `node tools/check.mjs` for [identity, search and reference tests](../../tests/inlays.test.mjs). With the [optional Chrome setup](visuals.md#reproduce-the-checks), run `node tools/check-pilot.mjs` for the [editing sequence](../../tools/check-pilot.mjs) and `node tools/check-scenes.mjs` for the three layouts at five sizes. Add `--preview` to the pilot check to write `.local/inlays.png` at 1440 × 906 with software rendering.

This is an original vector sample with an illustrative motion curve. It exercises target selection, material detail, preview and recovery in a single document. The [evaluation protocol](../evaluation.md) still calls for observed editing sessions, physical devices, assistive technology and other writing systems. If people change the wrong mark while it is filtered out, compare the current behaviour with requiring them to reveal the mark before editing.
