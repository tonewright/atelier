# Lunaria · Comparing motion

**A4 study.** At frame 27 the reference wings have dipped below neutral while the working wings sit above it. The question is whether an artist can find that difference, change the motion and return to the same moment without reconstructing the view.

![Two enamel moths at frame 27 with the reference at −12.7° and the working copy at +25.5°](comparison.png)

## Reproduce the comparison

Open [Lunaria](../../examples/visuals/index.html#scene=Physics&mode=workspace) locally. From the visual study, choose **Display**, set **Layout** to **Workspace**, choose **Done** and open **Physics**. The layout switch keeps the sample and any numeric edits. The [desktop defaults](../foundations.md#workspace-preferences) apply to both layouts.

1. Choose **Materials** and select **Iris**. Return to **Physics**. Set **Swing limit** to 36°, **Period** to 1200 ms and **Damping** to 0.0 /s. Select a reading or press Enter on a slider for [exact entry](../decisions/004-precision-input.md).
2. Focus the curve and press End. Bookmark frame 120. Press Home and step forward to frame 27. Bookmark it too. Both the drawing and the reading should show positive deflection.
3. Hold **B** to inspect the reference at the same frame. The trace and wings change together. Release to return. **Compare** opens a persistent view of both copies and their values.
4. Choose **Set as reference**. Both sides should agree. Exit comparison, undo the last numeric edit and compare again. The reference stays fixed. **Use original** returns the reference to the opening values.
5. Choose **Frame 27** under Bookmarks. Focus returns to the curve in Physics. Try changing the period during playback. The frame should stop when editing starts. Escape in the field cancels the draft.

## What survives

| Action | Result |
| --- | --- |
| Play or pause | The trace spans frames 0 through 120 at 60 samples per second. Play at the last frame starts at zero. There is no autoplay. |
| Step, scrub or choose Peak | Playback stops. Peak finds the first positive maximum of the sampled curve. |
| Hold B in Studio, Materials or Physics | The reference temporarily replaces the subject. Releasing B, changing focus to another window or starting a pointer action restores the working copy. |
| Compare or open Review | The reference and working copy share scale, frame, lighting and artwork brightness. The reference captures finish, swing limit, period and damping. |
| Exit comparison or press Escape in Review | Return to the previous scene and its last identifiable inspector control, with the selected scene as a fallback. |
| Bookmark a frame | The bookmark stores a position on the trace. Changes to the response remain visible when recalling it. Press the same button again at that frame to remove it. |
| Clean view or H | Hide the controls while preserving the space they occupied. Return to editor, H or Escape restores the controls and focus. |
| Reset study | Clear edits, history, bookmarks and the pinned reference. Restore the opening sample and display settings in the chosen layout. |

The address records layout, scene and display choices. Sample edits, history, bookmarks and the pinned reference last only for the current page. **Show baseline** temporarily restores display settings. **Use original** changes only the comparison reference.

## Design choices

Review shows two smaller subjects at a common scale. This makes the sign difference visible across the divider. Holding B lets someone inspect a larger detail without moving their eyes across the window. If people mistake the two views for different moments, test a shared playhead inside Review.

The [transport](../../patterns/workspace/transport.js) measures elapsed time and requests a frame from the host. A late callback from an interrupted run cannot advance a later run. The [example](../../examples/visuals/workspace.js) owns the reference, comparison fields, keyboard routes and bookmark policy. The [response](../../examples/visuals/settings.js) is an illustrative damped sine wave.

## Check the result

Run `node tools/check.mjs` for [timing and state tests](../../tests/transport.test.mjs). With the [browser setup](visuals.md#reproduce-the-checks), run `node tools/check-workspace.mjs` for the editing sequence. Add `--preview` to write `.local/comparison.png` in Chrome with software rendering. Inspect the result before updating the illustration.

The [scene check](../../tools/check-scenes.mjs) exercises the visual study, workspace and [editing pilot](pilot.md) at five sizes with regular and combined settings. The workspace run covers six scenes in each configuration. The [interaction check](../../tools/check-workspace.mjs) exercises focus, playback, comparison, undo, bookmark recall and reset. These checks cover one browser engine. Physical devices, assistive technology, discoverability, persistence and production rendering remain open [evaluation questions](../evaluation.md).
