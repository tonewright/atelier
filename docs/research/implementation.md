# Under the controls

The implementation question is where an interaction starts and ends. We inspected four public source files. Each link points to a fixed revision. The final example combines ideas across projects and describes a proposed Atelier flow.

## 1. A window remembers its layout

In Blender, [the workspace holds layouts and relations](https://github.com/blender/blender/blob/f837d2ede07f6401f83be54b2bb20207d30f6da5/source/blender/makesdna/DNA_workspace_types.h#L121-L165). The [window and workspace example](https://github.com/blender/blender/blob/f837d2ede07f6401f83be54b2bb20207d30f6da5/source/blender/makesdna/DNA_workspace_types.h#L209-L235) explains why the last active layout cannot live in one global field. Two windows can return to the same workspace and expect different layouts.

**Takeaway.** Let the host identify the window, workspace and document. A shared switcher can display a choice and emit a request. It cannot decide which project should inherit a previous camera.

**Test.** Frame the seam in the first window and the entire object in the second. Visit another tool in the first. Returning should leave the second untouched. Closing the document must retire any stale selection.

## 2. A thumb is more than a painted circle

Adobe's React Aria Components [builds slider state and obtains group, track, label and output properties](https://github.com/adobe/react-spectrum/blob/6be3466d87cc628ee69461230c1b5f4e3b64c6e3/packages/react-aria-components/src/Slider.tsx#L130-L156). Farther down, the [thumb combines input properties with focus handling](https://github.com/adobe/react-spectrum/blob/6be3466d87cc628ee69461230c1b5f4e3b64c6e3/packages/react-aria-components/src/Slider.tsx#L550-L601). The rendered input, visible focus indication and formatted output have different responsibilities.

The public [hooks guide](https://react-aria.adobe.com/hooks) describes routes for composing existing components or building custom structure. The lower-level option carries additional work around semantics and interaction.

**Takeaway.** Start by asking whether composition supports the intended control and input methods. A visual change alone is weak evidence for maintaining a new keyboard implementation.

**Test.** Check an accessible name, a value with units, bounds, disabled behaviour and focus visibility. Repeat with a keyboard and a screen reader. A screenshot cannot answer these questions.

## 3. A callback is only part of an edit

[Lumen's slider](https://github.com/tonewright/lumen/blob/0314bb44b8f84205d0acfbd8bfe041a4c8b885db/src/Slider.tsx#L8-L58) exposes value updates and a separate end callback. Its wrapper adapts the underlying slider and supplies a label, output and track. That is a useful precedent for responsive previews when the final calculation is expensive.

Ending an input gesture does not answer what to do if the document closed, if a later result already arrived or if the artist cancelled. Those answers require host knowledge.

**Takeaway.** Define the outcomes first. A future adapter may reuse a general input primitive. Maintain an independent contract for what the host must receive and what it can reject.

## 4. Undo follows intent

Penpot's [undo model](https://github.com/penpot/penpot/blob/ec39ad52b12f1867f2368817b66d445d20b0733f/frontend/src/app/main/data/workspace/undo.cljs#L8-L49) distinguishes individual history entries, transactions that accumulate changes and groups of consecutive entries. The [merge code](https://github.com/penpot/penpot/blob/ec39ad52b12f1867f2368817b66d445d20b0733f/frontend/src/app/main/data/workspace/undo.cljs#L315-L359) shows how several contributions can become a single undoable action. Its [frontend architecture](https://help.penpot.app/technical-guide/developer/architecture/frontend/) describes an event-driven application store.

**Takeaway.** The application knows how a change affects derived work, history and persistence. Let it own the transaction. A component should never assume that each value it emits deserves a history entry.

**Limit.** Penpot has collaborative editing requirements. Its transaction machinery is evidence for separating responsibilities. Copying that machinery would be premature.

## A trace to review together

Suppose a control starts at 30°. This is a hypothetical sequence, independent of any framework.

| Event | Visible result | Host obligation |
| --- | --- | --- |
| Pointer down | Original value remains identifiable | Remember the selection, revision and starting value |
| Drag to 34°, then 38° | The numeric preview updates | Identify the two preview requests separately |
| The 38° picture arrives first | Display it with the matching value | Associate the picture with the correct request |
| The 34° picture arrives late | Keep the 38° picture | Ignore the obsolete result |
| Release and accept | The value becomes committed | Add one history entry from 30° to 38° |
| Undo | The selected fold returns to 30° | Restore the previous edit without rewinding the camera |

Try a second run with Escape before release. Invalidate outstanding previews, restore 30° and leave history unchanged. Now try selecting a different object before the first result returns. The new selection must never receive the old edit.

The [continuity decision](../decisions/002-continuity.md) records unresolved cases. No implementation language, state library or runtime package is selected by this study.
