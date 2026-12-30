# 002. Keep the edit attached to its subject

**Standing** Proposal for evaluation. [Decision 004](004-precision-input.md) tests the single-value case. The [workspace study](../studies/workspace.md) tests comparison, interruption and return to a frame. Changes of document and selection remain open.

## Problem

The inspector can switch faster than the renderer. A late picture of one selection can look like a successful edit of another. A changed camera can look like a changed silhouette. The [source studies](../research/implementation.md) show why input, view state and document history need explicit boundaries.

## Proposed behaviour

| Event | Preserve | Invalidate or change |
| --- | --- | --- |
| Switch tools in one document | Selection when valid, deliberate framing, time and reference | Replace task-specific controls. Move focus to a named destination if its former target disappears. |
| Select another object during a drag | The last confirmed values for both objects | Cancel the uncommitted preview before retargeting. Announce cancellation. |
| Release an edit | Object identity, unit, original value and the latest request | Mark the result pending until the host accepts or rejects it. |
| Reject the edit | The last confirmed picture and history | Explain the rejected value, restore a usable input and offer a retry. |
| Close or replace the document | The other windows' state | Invalidate pending requests, bookmarks and references tied to the old document. |
| Undo a committed edit | Current camera and panel arrangement | Revert one intentional change including its derived effects. |

For a slow operation, the host decides whether to disable conflicting edits or permit a newer revision. It must identify which result belongs to which document and request. Never reassign a pending change to a later selection.

## Comparison

A reference has a name, a source revision and a declared comparison variable. The artist must deliberately replace it. A temporary comparison action has both a hold gesture and a persistent toggle. Release, lost focus and cancellation must leave the working state unambiguous.

## Questions that remain

- Does automatic cancellation on selection change cost more work than a prompt for multi-field edits?
- Can someone predict how many steps Undo will reverse after holding a direction key?
- Does retaining the camera confuse people moving from surface inspection to full-body motion?

Evaluate the [fold scenario](../studies/continuity.md) before turning these proposals into an API.
