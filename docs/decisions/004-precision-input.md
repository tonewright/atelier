# 004. Give a gesture one undo step

**Standing** A3 implementation for evaluation. The [fold](../../examples/fold/index.html) and [Lunaria](../../examples/visuals/index.html) exercise the same input code with different owners for history. The [property row](../studies/precision.md) combines the inline paths for synchronous edits. The interface can still change.

## Try it

In Lunaria, choose **Physics** and select **600 ms**. Type **750**. Watch the peaks move while the sample frame stays fixed. Press Escape to return to 600 ms. Open the field again, step twice and apply. One undo should take 700 ms back to 600 ms.

In the fold, choose **Wait 2 seconds** and increase the angle. Start typing another angle before the reply arrives. The new draft should survive, even if the field is temporarily empty. Press Escape to recover the last accepted angle. Choose **Reject next edit**, step once and retry.

## Interaction

| Action | While editing | Finish |
| --- | --- | --- |
| Drag a range or hold a direction key | Preview each native step. Keep the starting value available. | Release to submit once. Escape cancels the gesture through release. Losing focus or removing the control cancels an unfinished gesture. |
| Select a Lunaria reading or press Enter or F2 on its slider | Show the original, unit, bounds and increment beside the work. Preview valid input, including repeated steps. | Apply or Enter submits. Cancel or Escape restores the original. Focus returns to the opener if it remains available. |
| Edit the fold's visible number field | Preview a valid angle immediately. An incomplete or invalid draft leaves the accepted picture in place. | Enter or leaving the field submits a valid draft. Escape restores the accepted angle. Leaving an invalid draft discards it. |
| Undo or redo a number | Use the history buttons or Ctrl+Z and Ctrl+Shift+Z. Use Command on macOS. | Each changed, accepted gesture adds one step. A cancellation or an unchanged value preserves redo. Text fields keep native editing shortcuts. |

The examples reject out-of-range and off-step entries. An error states the range or increment. In the dialog, invalid input disables Apply until corrected. The artist can still cancel.

| Example | Quantity | Start | Bounds | Increment |
| --- | --- | ---: | ---: | ---: |
| Fold | Angle | 38° | 0–90° | 1° |
| Physics | Swing limit | 26° | 5–36° | 1° |
| Physics | Period | 600 ms | 300–1200 ms | 50 ms |
| Physics | Damping | 1.6 /s | 0–4 /s | 0.1 /s |
| Lighting | Key rotation | 0° | −90° to +90° | 1° |

## Ownership

The browser supplies the native range, number field and dialog. The [bindings](../../controls/precision.js) group previews and signal commit or cancellation. The host supplies the original, legal values and units, updates the drawing and decides whether to accept the change. Tear down the bindings before replacing their target.

- [Lunaria](../../examples/visuals/values.js) converts milliseconds to seconds at the document boundary. Physics and Lighting each keep their own numeric history until **Reset study** or reload. Finish, light selection, display settings and sample frame stay outside that history.
- The [fold host](../../examples/fold/edit.js) starts with a 30° reference and one accepted edit. A pending request keeps the confirmed drawing and identifies the requested angle. A newer preview or cancellation retires the old request. Only the current reply can update history. See [editing continuity](002-continuity.md) for the wider document questions.

## Trade-offs and evidence

A step per repeat would make it possible to undo only the last tick of a long hold. It would also require many undos to recover the starting angle. Revisit grouping if artists routinely need to recover intermediate steps. The reading opens a dialog to keep the inspector small and the subject visible. Try an inline field if people miss the reading or need to move quickly between several fields.

The [tests](../../tests/precision.test.mjs) cover gesture endings, unit conversion, history and late replies. The optional [browser check](../../tools/check-input.mjs) exercises keyboard, mouse, emulated taps, validation, focus, interruption and recovery. Follow [Contributing](../../CONTRIBUTING.md#check-a-change) to run it. Physical touch and pen devices, screen readers, other browser engines and real document replacement still need evaluation.
