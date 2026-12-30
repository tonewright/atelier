# Add cancellation to a slider

An existing widget may already own the accessible name, reading, keyboard steps and pointer capture. Binding a second set of DOM handlers can produce two changes on release. Use the [gesture example](../../package/README.md#keep-an-existing-slider) when the host only needs to group previews. For a native input use [the range binding](../../package/README.md#adjust-a-reading).

## What the host keeps

Keep the last committed value separate from the displayed value. A redraw during a drag must leave the saved value intact. Group previews until the widget signals release. Commit one history entry only if the reading changed.

If Escape interrupts an active drag, restore the saved value and redraw. Keep focus on the widget. Ignore trailing change callbacks for that drag until release. The gesture ignores a duplicate ending, but a new preview starts a new gesture. Cancel before unmount, selection changes or replacing the document. Leave Escape available to the surrounding editor when idle.

Use the widget’s labels and localized formatters throughout. Keep camera, display preferences and selection outside the gesture. Register the adapter once per mounted widget and release its listeners on teardown.

## Repeat the check

- Run the [installed consumer](../../tests/consumer/imports.mjs) with `npm test` in `tests/consumer` after installing its dependencies. The example commits 55, previews 70, cancels and then receives a stale release. The reading stays at 55. Undo has one entry for 25.
- For a visible exercise open the [physics study](../../examples/visuals/index.html#scene=Physics). Adjust amplitude with the keyboard. Start a second change and press Escape while dragging. Release the pointer and check the previous reading and frame. The native range shares the gesture implementation.
- In an adopting editor, build with and without the adapter. Check the [full frames](../decisions/003-visual-baseline.md) at rest, after edits and after recovery. Compare both builds under the same rendering conditions. Time the same sequence of edits separately. Retain the original build as the rollback path.

Repeat cancellation after a successful keyboard step. This distinguishes restoring the latest saved value from restoring the initial reading. The public exercises cover the callback contract and the native range. Each host still needs to check its own renderer, hardware, shortcuts and undo stack.
