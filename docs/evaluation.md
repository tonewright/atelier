# How to challenge the design

The [fold study](../examples/fold/index.html) supports a first pass at value entry and interruption. Full workspace trials require a host. Apply the [visual comparison](decisions/003-visual-baseline.md) separately. The A0 plates support a design critique. They cannot establish usability, timing or accessibility. No participants or outcomes are claimed.

## Setup

Use an original fold with a labelled control point and a fixed viewing angle. Start with a simple eight-item project. Repeat with a synthetic list of 180 named controls, two nearly identical names and a long translated label. Use the same asset, initial settings, font size and exposure across variants unless one of those is the variable.

Invite people who are new to the tools and people who edit frequently. Include people who use keyboard navigation, magnification and assistive technology. Explain that the interface is being tested. Get consent before recording. Use neutral task prompts and keep identifying material out of public records.

Alternate which design is seen first. Record the order, task completion, requests for help, wrong-target edits, recovery steps and the participant's explanation of what changed. Timing is secondary to completing the task safely. Do not combine unrelated tasks into one score.

## Trial A. Keep a seam in view

**Prompt.** Find the outer fold, move in close, inspect its material, then change how far it can swing. Show the difference at the same moment.

**Compare.** Automatic framing on every tool change versus retaining the artist's framing with an explicit focus action.

**Observe.** Count re-framing attempts and wrong selections. Ask which object and time are active. If retained framing repeatedly hides the relevant object, test a visible overview before adding automatic camera moves.

## Trial B. Find one value among many

**Prompt.** Find the right edge, enter 38°, undo the change, then find the same control again without using search.

**Compare.** Search and fixed groups versus a selection-filtered list with a visible way to reveal all. Repeat with a full-width title and a smaller title. Change one variable per run.

**Observe.** Record the first control chosen, hidden matches, misread units and the path back. A faster search that increases wrong-target edits fails the task.

## Trial C. Interrupt an expensive edit

**Prompt.** Try a change, cancel it and inspect a different object. Now finish a second change and undo it.

**Faults to inject.** Deliver an old preview after a newer one. Reject a release. Remove the selected item. Interrupt pointer capture. Change focus while temporarily comparing. Close the document with work pending.

**Required outcomes.** A cancelled attempt creates no history entry. An accepted drag creates one. The picture, active target and reported value describe the same revision or show an explicit pending state. A wrong-object write or lost confirmed edit blocks adoption.

## Trial D. Carry the pattern into a second product

Use a motion inspector in one application and an appearance preview in another. In each, select a part, change one setting, compare to a fixed reference and restore it. Use neutral public examples and record differences in units, commit rules, available actions and focus order.

The [Meridian study](studies/finishes.md) records the first comparison with Lunaria and the untested conditions.

If the shared component must know about joint limits, catalogues or document formats, keep that part in the host. A common arrangement alone is insufficient evidence for a shared behavioural API.

## Conditions to record

- Narrow and wide desktop windows, 100% and 200% text zoom, light and dark subjects, long labels and right-to-left content.
- Pointer, pen when available, keyboard alone and a single-pointer route without dragging. Verify that navigation shortcuts do not capture typing.
- Reduced motion, reduced transparency, high contrast, visible focus and a screen reader on each target platform. Record missing coverage explicitly.
- Empty, loading, read-only, edited, rejected and stale states. Record the browser or host, version, operating system and display scale.

## Report one observation

Copy this into an issue. Remove any private identifiers.

```text
Task and variant
Starting state and input method
What the participant tried
What changed on screen
Where help or recovery was needed
Evidence that contradicts the proposal
Recommended change and next test
Untested conditions
```

Keep observations separate from explanations. One reproducible data-loss bug is actionable immediately. A small preference sample is a reason for a follow-up, not a population estimate.
