# Control guide

**Experimental.** Explore each control in the [interactive showcase](../showcase/index.html). The controls are under evaluation. The examples own the artwork, selected object, valid edits, history and persistence. See the [package guide](../package/README.md) for usage and the [architecture guide](architecture.md) for ownership.

## From the first change

Include these in the same change as each new control or behaviour.

1. **Access.** Specify the name, role and state. Support keyboard and pointer input, visible focus, cancellation and a predictable next focus target. Check enlarged text and forced colours.
2. **Language.** Give the host control of labels, descriptions, units and messages. Exercise long text, another language and right-to-left layout. Explain any content that stays fixed.
3. **Documentation.** Show a working task in the shared showcase. Document a simpler alternative, supported states, ownership and recovery. Mention browser requirements and known limits.
4. **Tests.** Exercise the interaction and a failure or interruption. Include localization and accessibility assertions. Record manual checks separately, including what remains untested.

The [accessibility study](studies/accessibility.md) follows one edit through multiple controls. Use the device matrix to distinguish browser checks from manual trials. The [localization study](studies/localization.md) extends that task across languages.

## Run a command or change a setting

Use a native button for a command and a labelled switch for an immediate binary setting. The [action study](studies/actions.md) covers quiet, outlined and primary buttons, icon labels, optional hints and returning focus when a control disappears or becomes unavailable.

## Choose one value

Use a [segmented radio group](studies/selection.md) to compare a few short choices. Use a labelled select if showing every option makes the surface crowded. Both use native input and [selection styles](../controls/selection.css). A switch changes a single independent setting.

## Find a named item

Use a [collection](../controls/collection.js) when people need to search or filter a list and return to an existing selection. For a few visible options such as Fit and Detail, use ordinary labelled buttons.

In the [editing pilot](studies/pilot.md), search for `right edge`, press Down, then End. The focus ring moves to Right edge 10. The check mark and inspector still identify Right edge 01 until you press Enter. Tab leaves the list. A query with no results preserves the edit target. Reveal selected clears conflicting filters and focuses that target.

- If a row has an [independent action](../package/README.md#add-an-independent-row-action), Tab reaches it from the label. Give the button its own accessible name and state. Call `destroy()` before replacement to remove the owned children and abort listeners.
- Supply a fixed list with unique, nonempty string IDs, a label and a group for each item. Keep the current ID valid. The host reads and updates the selection. Search and group filters live in the supplied state.
- Set the language and direction on the container or an ancestor. For translated copy, supply complete labels for search, group filter, all groups and both reveal states. The count formatter owns the entire result message, including zero and plural forms. See the [right-to-left example in the browser check](../tools/check-finishes.mjs).
- Search matches all words in any order across the group and label, with locale-aware lowercase and Latin accent folding. It does not provide transliteration or linguistic word segmentation. Display labels keep their original spelling.

## Adjust a number

Use [precision input](../controls/precision.js) for a bounded value with a known step. Use a [property row](studies/precision.md) for a synchronous edit that needs dragging, individual steps and exact entry. For a single typed value, use a labelled number field. Use a choice for discrete, named alternatives.

The range groups a held key or pointer drag into a single gesture. Escape or interruption cancels the gesture. The field validates native bounds and steps. Its host chooses whether a valid blur accepts the entry or an explicit action is required. Keep units, invalid input feedback and the previous reading available throughout the edit.

Compare the [dialog and inline paths](studies/finishes.md#what-carried-over). The [precision study](decisions/004-precision-input.md) covers delayed previews and rejected edits. Applications own locale-specific parsing and formatting, including any conversion between stored and displayed units.

## Preview a colour

Use a labelled native colour input for a single immediate choice. Use the [colour picker](studies/colour.md) when an artist needs to compare a draft against a saved colour on the work. For a fixed list of named alternatives, use radio buttons.

Keep the accepted colour visible in its well. Provide names and exact values for swatches. Offer a keyboard route to every colour through hex entry and number fields. Let the host decide whether to accept the draft and record one change.

## Keep commands near the selection

Use a named inspector for a selection with several settings. Keep a single setting inline when it has a clear label. The [workspace controls](studies/surfaces.md) group related commands into one toolbar stop. Tab moves between groups and arrow keys move between buttons. Leave unrelated buttons in the normal Tab order.

Use a popover for occasional actions. Prefer a visible button for a frequent command. Reserve a modal dialog for a decision that must be resolved before continuing. Name the affected work and the consequence, put initial focus on the safe choice and test the path back through each open surface.

## Compare at a frame

Choose the [timeline](studies/time.md) when the shape of the motion helps someone find a frame. A native range with a time reading is simpler for seeking alone. Provide step buttons for precise changes without dragging. Start paused and keep the selected frame when playback stops.

Give the reference a name and a visible toggle. Let someone compare without holding a key. Match the time scale, value scale and framing so the change they see comes from the work. Make replacing the reference a separate action.

## Before supporting a control

Use the [review criteria](research/systems.md#require-evidence-for-each-promise) and record results beside the example. These controls remain experimental.

| Evidence | What a reviewer should be able to do |
| --- | --- |
| Purpose | Reproduce the task, name a simpler alternative and see why it falls short. Identify a case where this control is the wrong choice. |
| Ownership | Follow a value through two independent hosts. Identify who validates it, draws the result, handles rejection and owns undo. |
| Access | Complete the task with a keyboard, a single pointer without dragging and a screen reader. Verify names, roles, state announcements, focus return and recovery. Record platform and device. |
| Language and display | Try long labels, right-to-left input, alternate scripts, signed readings, translated errors and plural forms where relevant. Check enlarged text, forced colours and motion preferences. |
| Visual fidelity | Compare all affected views with their [references](decisions/003-visual-baseline.md). Review intended differences separately. |
| Distribution | Install from the packed artifact. Verify documented imports, notices, upgrade and rollback. Review source, examples, screenshots and package contents for public use. |

[Automated checks](../CONTRIBUTING.md#check-a-change) cover specific interactions. Physical devices, screen readers and observed use in both tasks are still open. Record a missing check as untested.
