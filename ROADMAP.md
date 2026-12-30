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

[A7.1](docs/decisions/005-package.md) defines the experimental package and its TypeScript contracts. A local package lets us test the boundary before promising compatibility. No version has been released.

The [Lunaria pilot](docs/studies/pilot.md) commits one gesture at a time. [Meridian](docs/studies/finishes.md) commits a group of edits together. Both use the same search and precision controls. Keep the two examples as independent test cases. The [visual study](docs/studies/visuals.md) remains Lunaria’s default layout.

## A7 · From studies to a supported release

Each phase names the evidence a reviewer needs. Revisit an earlier decision if a later trial exposes a problem. The [control guide](docs/controls.md) describes the bar for each individual control.

### A7.1 · Architecture

**In review.** Define the package boundary, explicit imports, TypeScript contracts and dependency policy. Keep application state, persistence, rendering and full-page layouts outside the package.

**Exit evidence.** A clean consumer can import the declared entry points and type-check realistic usage. Tests reject accidental exports and check the package contents, including fonts and licences. Both studies still work offline.

### A7.2 · Purpose-built controls

Start with selection and precise adjustment. Document when each control helps, when to use a simpler alternative and which state belongs to the host. Exercise empty, disabled, edited, invalid and interrupted states where they apply.

**Exit evidence.** Each candidate solves a demonstrated task in two contexts. Interaction tests cover preview, commit, cancellation, focus return and teardown. New controls need their own evidence of need.

### A7.3 · Accessibility

Evaluate complete editing tasks against the [accessibility criteria](docs/research/systems.md#accessibility-has-observable-outcomes). Include keyboard-only use, screen readers, physical touch and pen, alternatives to dragging, enlarged text, forced colours, contrast and motion preferences.

**Exit evidence.** Publish a platform and device matrix with reproducible findings. Resolve barriers to completing or recovering an edit before supporting the affected control. Separate automated results from manual trials.

### A7.4 · Localization

Give hosts control over complete messages, plural forms, number formats and units. Test signed values, decimal separators, composition, long translations, bidirectional text and fallback fonts. Keep storage units stable across locales.

**Exit evidence.** Demonstrate entry, validation and recovery in multiple locales, including a right-to-left layout. Check accessible names, feedback and keyboard navigation. Record script coverage and remaining limitations.

### A7.5 · Documentation

Create an interactive guide with live examples, source, usage guidance, alternatives, keyboard behaviour and integration recipes. Preserve a short path from the README to a working example.

**Exit evidence.** A newcomer can reproduce an edit, handle failure and integrate a control from the published instructions alone. Check links, example code, accessibility, asset rights and public wording.

### A7.6 · Quality assurance

Automate the [visual baseline protocol](docs/decisions/003-visual-baseline.md) and interaction checks in CI. Measure input and rendering cost under repeatable workloads. Inspect the distribution and documentation for unintended files, local paths and identifying metadata.

**Exit evidence.** Demonstrate that a visual regression, a broken recovery path and an unexpected package file each fail the appropriate check. Record the rendering environment, performance baselines and review process for intentional changes.

### A7.7 · Integration in one editor

Adopt the package in one existing 3D editor, starting with a reversible inspector change. Keep host implementation work in its own repository. Preserve the approved appearance, selection, framing, history, shortcuts and display preferences.

**Exit evidence.** Compare every affected view, exercise a real editing session, measure responsiveness and demonstrate rollback. Record transferable findings with a redistributable example.

### A7.8 · Release

Define versioning, compatibility, deprecation and migration policy. Rehearse the release from a clean checkout. Review the exact archive, source revision, licence notices, changelog, known limitations and recovery procedure.

**Exit evidence.** Install, upgrade and roll back the packed candidate in a clean consumer. Verify release checks and review the publication contents before tagging. Confirm the distributed files match the tested artifact after publication.

## Questions before expanding the system

1. Can all views retain their appearance when the host changes how it supplies controls? Record any font substitution, frame movement or compositing difference.
2. Can the selected state, focus ring and ornament remain distinct against highly detailed or near-white subjects? Check the actual composite with solid surfaces and forced colours.
3. Can the layout preserve signed values and units at 200% text size, with longer labels and scripts outside the Latin font subsets?
4. Can an artist tell which parts a pending look will change after filtering the list?

Keep [evaluation criteria](docs/evaluation.md) separate from design intent. A successful screenshot comparison proves appearance in the recorded state. Input, recovery and accessibility each need their own evidence.
