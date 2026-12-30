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

A4 is ready for interaction review. The [Lunaria workspace](docs/studies/workspace.md) combines [precise entry](docs/decisions/004-precision-input.md) with a motion trace, bookmarks and comparison at a common frame. The [visual study](docs/studies/visuals.md) remains available for checking the desktop reference.

Before the A5 pilot, evaluate whether artists can find exact entry, distinguish the reference from the working copy and return to the same detail after an interruption. Check physical touch, pen and assistive technology alongside the automated browser exercises. Follow the [comparison protocol](docs/decisions/003-visual-baseline.md) for a workspace change.

## Questions before expanding the system

1. Can all views retain their appearance when the host changes how it supplies controls? Record any font substitution, frame movement or compositing difference.
2. Can the selected state, focus ring and ornament remain distinct against highly detailed or near-white subjects? Check the actual composite with solid surfaces and forced colours.
3. Can the layout preserve signed values and units at 200% text size, with longer labels and scripts outside the Latin font subsets?
4. Which behaviours transfer to a second application without bringing in document or renderer assumptions?

Keep [evaluation criteria](docs/evaluation.md) separate from design intent. A successful screenshot comparison proves appearance in the recorded state. Input, recovery and accessibility each need their own evidence.
