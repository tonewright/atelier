# What an artist has to remember

An artist spots an unwanted fold, selects it, tries a change and checks the result from a second angle. Count how many things the interface asks them to remember between those steps. The camera, selection, time, previous value and active side of a comparison are all candidates for disappearing at the wrong moment.

## Finding a place again

| Product | Documented behaviour | Implication for Atelier | Cost or limit |
| --- | --- | --- | --- |
| [Final Cut Pro](https://support.apple.com/guide/final-cut-pro/ver6b3626147/mac) | Preset workspaces rearrange the browser, viewer and timeline. A person can save and share a custom layout. | Offer a predictable way back to a known layout. | A saved arrangement can become awkward on another display. |
| [Logic Pro](https://support.apple.com/guide/logicpro/lgcp9bbbcb23/mac) | Screensets recall windows and zoom levels. Switching stores the current arrangement automatically. | A return visit should recover the artist's context without a save ceremony. | Automatic recall can also preserve an accidental zoom. Provide reset. |
| [Blender](https://docs.blender.org/manual/en/latest/interface/window_system/workspaces.html) | Workspaces collect layouts and can pin a scene. The [implementation](implementation.md) distinguishes windows. | Describe which state belongs to this view, this project and this tool. | Two windows showing the same project can have different purposes. |
| [Play](https://play-9683f630.mintlify.app/en/articles/editor) | Visible workspace buttons have numeric shortcuts. On iOS, selection can open attributes in a drawer. | Preserve names and selection when an inspector moves to a smaller surface. | A drawer can hide the object that caused it to open. |

**Decision to test.** On the first visit, offer a useful view of the selection. After an intentional camera move, keep it through tool changes. Make framing the selection explicit and reversible. Compare this with automatic framing in [trial A](../evaluation.md).

## Finding an operation

[Shapr3D](https://support.shapr3d.com/hc/en-us/articles/7873882619548-Adaptive-user-interface) uses selected geometry to offer relevant actions and keeps additional valid operations behind More. [Feather](https://support.feather.art/docs/interfaceandgestures/interface) gives its system and tool menus fixed positions, while the bottom menu changes with the 3D task. Clean view retains an exit affordance.

Selection can narrow a large choice. It can also make a familiar command disappear. In Atelier, keep the inspector's identity and the path back stable. If a command becomes unavailable because the selection is mixed, explain the conflict where the command normally lives. Do not silently apply the edit to an eligible subset.

**Counterexample.** If the operator knows the name of the operation but cannot tell which geometry enables it, selection alone is a poor index. Offer a searchable command by name with its prerequisites.

## Seeing the consequence

[Procreate's Reference Companion](https://help.procreate.com/articles/ZWopfZ-reference) can show the current work in a separate floating view. [Lightroom Classic](https://helpx.adobe.com/lightroom-classic/desktop/process-and-develop-photos/develop-module-tools.html) assigns different roles to its reference and active photographs. Entering Crop prompts an exit from Reference View. These interactions answer different questions.

| Question | View to try | What stays linked |
| --- | --- | --- |
| Does this detail still fit the whole? | A live overview beside a zoomed detail | One object and revision, two independent cameras |
| Did the edit improve this fold? | A labelled baseline beside a working copy | Same camera, time and lighting, different revisions |
| How does the material respond to light? | Same arrangement with light as the variable | Same camera, time and revision, different light settings |

The system should say what differs. A mismatched pose or asset can make a tiny change appear dramatic. When two objects cannot be compared at the same frame, identify the mismatch and offer independent inspection. Never label that pair a matched comparison.

## Seeing change over time

[Procreate Dreams](https://help.procreate.com/dreams/handbook/interface-and-gestures/interface) separates the stage from the timeline. [Motion's curve sets](https://support.apple.com/guide/motion/motn14749d28/mac) can restrict visible parameters to animated, modified, active or selected categories. The first example gives time a stable location. The second keeps unrelated curves from drowning out one question.

In the motion study, begin with the selected chain and a labelled time cursor. Keep the current frame visible while tuning. Show the number of hidden traces and provide a route back to all. If the inspector offers a peak measurement, make it possible to jump to that sample without dragging.

A permanent timeline is expensive for a static task. Test a collapsed transport that remembers the frame when the artist switches to materials. A stale graph should identify the last completed revision or clear itself.

## Evidence about learning

Kurtenbach and Buxton's [field study of marking menus](https://billbuxton.com/MMUserLearn.html) describes experienced users returning to the visible menu to refresh their memory. It concerned a particular analysis application. It gives us a reason to keep a discoverable path next to an accelerator. It cannot predict speed in a 3D editor.

Adobe Research's [DiscoverySpace](https://research.adobe.com/publication/discoveryspace-suggesting-actions-in-complex-software/) studied suggested actions in a Photoshop extension. Its authors report promising results for novice confidence and discovery. That supports testing a contextual suggestion such as **Frame selection**. A workflow with destructive consequences would need stronger safeguards.

**What could change our minds.** If suggestions move the common controls, if experts have to reopen panels repeatedly or if newcomers cannot find the missing options, prefer a stable list with a clearly labelled filter.

## Why these examples were on the shortlist

Apple recognised [Play and Feather in 2025](https://developer.apple.com/design/awards/2025/), [Procreate Dreams in 2024](https://developer.apple.com/design/awards/2024/) and [Procreate in 2022](https://developer.apple.com/design/awards/2022/). We also included established desktop editors for their distinct workspace and comparison behaviour.
