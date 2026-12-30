# Workspace controls

**A7.2e study.** An artist is judging the stars against the lake. They want to hide the birds, try another opacity and decide whether to restore the opening settings. Can they get back to the same layer and framing after opening a second panel?

![The inspector beside the full print with Stars selected at half opacity and three toolbar actions](inspector.png)

## Try the edit

Open [Workspace](../../showcase/index.html#workspace) in the showcase.

1. Choose 50% opacity for Stars. Zoom in once. Open **Layer actions** with the three dots and choose **Show only Stars**.
2. Activate **Next layer**. Birds is hidden and opacity is disabled. Turn on **Visible** to bring it back. The zoom stays at 125%.
3. Open **Layer actions** and choose **Reset layers**. Press Escape once to return to the reset command. Press it again to return to the toolbar. Check the Stars reading in [Collection](../../showcase/index.html#collection).
4. Return to Workspace and confirm the reset. Stars and Birds return to full opacity, the grid disappears and its opacity returns to 100%. The selected layer, framing, sun position and inks stay put.

![A confirmation over the inspector describes the reset and leaves the artwork visible](dialog.png)

## What each surface owns

| Element | Interaction |
| --- | --- |
| Inspector | A named section pairs a heading with controls for the selected layer. Its heading announces the new target. Collection and Workspace share the same opacity control. |
| Toolbar | Tab enters the group once. Left and Right move focus in visual order and wrap past the ends. Home and End reach the first and last available buttons. Enter or Space activates a button. |
| Popover | A native auto popover groups ordinary buttons. Tab reaches each available command. Clicking outside or focusing the next control dismisses it. Escape returns to the opener. |
| Dialog | A native modal dialog inside the popover starts on Cancel. Confirming closes both levels. Cancelling leaves the parent available. The backdrop dims the artwork and preserves detail. |

The [bindings](../../controls/surfaces.js) follow the trigger on scroll and resize. The [showcase](../../showcase/workspace.js) supplies the actions, translations and reset policy. See the [package recipe](../../package/README.md#group-actions-in-an-inspector) for the markup and teardown.

A standard group of buttons is simpler when every command should be a separate Tab stop. A visible reset action takes more space but saves a click. Revisit the popover if artists repeatedly open it during ordinary adjustments. On narrow screens the inspector stacks below the drawing and a large dialog may cover it. Keep the consequence clear in the confirmation itself.

## Check the result

With the [Chrome setup](visuals.md#reproduce-the-checks), run `node tools/check-surfaces.mjs --preview` for the [interaction check](../../tools/check-surfaces.mjs) and local inspector, popover and dialog captures. At 1440 × 906 both floating surfaces leave the drawing clear. The [unit tests](../../tests/surfaces.test.mjs) cover placement and reading direction. The [installed package check](../../tests/consumer/browser.mjs) covers disabled and hidden buttons and removal during confirmation.

Chrome on Windows exercised keyboard, pointer, emulated taps, forced colours, 200% root text, English, French and right-to-left Arabic. The checks cover a horizontal toolbar with fixed buttons and one nested dialog. Screen reader announcements, physical touch and pen, other engines and native speaker review remain open.
