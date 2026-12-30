# Roadmap

Each milestone answers a question. Moving forward depends on evidence. The sequence is a plan and carries no release dates.

| Stage | Question | Evidence for moving on |
| --- | --- | --- |
| **A0. Research and philosophy** | What should stay true while an artist edits? | A design brief, source studies, decisions, an original comparison and a plan for testing alternatives |
| **A1. Foundations** | Which decisions must vary independently? | Role vocabulary, a small token experiment, alternatives and a documented contrast and fallback review |
| **A2. Visual studies** | How should type, colour, density, surfaces and motion work together? | Comparable scenes at multiple sizes, with reduced motion, solid surfaces and substitute fonts |
| **A3. Input** | Can people preview, enter, cancel and commit a precise value? | One implemented control tested across input methods, stale results and errors, then a small set of related controls |
| **A4. Creative workspaces** | Can the controls share the stage without obscuring it? | A working inspector, comparison, transport and recovery paths using original sample data |
| **A5. Editing pilot** | Does the system support a real editing workload? | A pilot including a long control list, material inspection and motion, with regression evidence |
| **A6. Second application** | What survives a change of product? | A second pilot and a record of what stayed shared, changed or returned to the application |
| **A7. Release readiness** | What can maintainers support over time? | Public examples, versioning and migration policy, accessibility findings, tested package and release checks |

## Current work

The [A6 appearance preview](docs/studies/finishes.md) is ready for review alongside the [A5 editing pilot](docs/studies/pilot.md). Both use the same search and precision controls. Their different undo rules stay in the examples. The [visual study](docs/studies/visuals.md) remains the default Lunaria layout.

## A7 release criteria

1. **Define the supported surface.** List the foundations and controls a consumer can import, their ownership rules and the experimental examples excluded from the package.
2. **Prove installation and upgrade.** Install a packed build in a clean consumer, exercise both editing paths and document versioning, migration and rollback. Inspect the distributed files, licences and notices.
3. **Verify access and fidelity.** Record keyboard, screen reader, physical pointer, text scaling and contrast findings against the [evaluation protocol](docs/evaluation.md). Compare every affected view under the [visual baseline protocol](docs/decisions/003-visual-baseline.md).
4. **Rehearse release.** Run the checks from a clean checkout and verify the resulting package before publishing a version.

## Questions before expanding the system

1. Can all views retain their appearance when the host changes how it supplies controls? Record any font substitution, frame movement or compositing difference.
2. Can the selected state, focus ring and ornament remain distinct against highly detailed or near-white subjects? Check the actual composite with solid surfaces and forced colours.
3. Can the layout preserve signed values and units at 200% text size, with longer labels and scripts outside the Latin font subsets?
4. Can an artist tell which parts a pending look will change after filtering the list?

Keep [evaluation criteria](docs/evaluation.md) separate from design intent. A successful screenshot comparison proves appearance in the recorded state. Input, recovery and accessibility each need their own evidence.
