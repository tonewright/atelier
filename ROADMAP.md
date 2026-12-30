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

[A7.2a](docs/studies/actions.md) added actions, switches and hints to the [experimental package](docs/decisions/005-package.md). [A7.2b](docs/studies/precision.md) added property rows. [A7.2c](docs/studies/selection.md) added independent row actions, segmented choices and selects. [A7.2d](docs/studies/colour.md) added a colour picker with wells and swatches. [A7.2e](docs/studies/surfaces.md) added inspectors, toolbars, popovers and dialogs. [A7.2f](docs/studies/time.md) added timelines, playback and comparison. [A7.3](docs/studies/accessibility.md) checked editing and recovery in two engines. Screen reader and physical device trials remain open. [A7.4](docs/studies/localization.md) covers regional entry and recovery. The [A7.5 showcase](docs/studies/guide.md) includes tested recipes. [A7.6 checks](docs/studies/quality.md) compare full captures and time a preview. [A7.7](docs/studies/integration.md) adds an adapter path for existing widgets. [A7.8](docs/releases.md) defines the release process for the [first candidate](CHANGELOG.md).

The [Lunaria pilot](docs/studies/pilot.md) commits one gesture at a time. [Meridian](docs/studies/finishes.md) commits a group of edits together. Both use the same search and precision controls. Retain these earlier studies for regression checks. The [visual study](docs/studies/visuals.md) remains Lunaria’s default layout.

## A7 · From studies to a supported release

Each phase names the evidence a reviewer needs. Revisit an earlier decision if a later trial exposes a problem. The [control guide](docs/controls.md) describes the bar for each individual control.

### A7.1 · Architecture

Define the package boundary, explicit imports, TypeScript contracts and dependency policy. Keep application state, persistence, rendering and full-page layouts outside the package.

**Exit evidence.** A clean consumer can import the declared entry points and type-check realistic usage. Tests reject accidental exports and check the package contents, including fonts and licences. Both studies still work offline.

### A7.2 · Purpose-built controls

Start with commands and state, then precision and selection. Each phase lists candidates. Extend the showcase for each control. Demonstrate two uses in that guide or an existing workflow. Drop it if a simpler native control already meets the need.

**From the first change.** Every control ships with accessible semantics, keyboard and pointer behaviour, localized content, usage and recovery documentation, and tests for those promises. Cover focus return, text enlargement, right-to-left layout, disabled states and teardown where applicable. Name gaps in manual coverage. A7.3 and A7.4 verify whole workflows across platforms and languages. See the [control guide](docs/controls.md) for the review criteria.

| Phase | Candidates | What to demonstrate |
| --- | --- | --- |
| [A7.2a · Actions and focus](docs/studies/actions.md) | Text and icon buttons with quiet, outline and primary emphasis, switches, tooltips and visible focus | Activate a command once, read and change a setting, dismiss a hint and keep keyboard focus. |
| [A7.2b · Precise values](docs/studies/precision.md) | Precision slider, number field and property row | Drag, step or type the same value with units. Preview, reject and cancel without losing the previous reading. |
| [A7.2c · Selection](docs/studies/selection.md) | Collection, item row, segmented control and select | Browse without changing selection. Recover a filtered target and operate row actions independently. |
| [A7.2d · Colour](docs/studies/colour.md) | Colour well, picker and swatch palette | Identify a colour by name and value, preview a replacement, then cancel or commit once. |
| [A7.2e · Workspace](docs/studies/surfaces.md) | Inspector, toolbar, popover and dialog | Keep the subject visible, reach each action and return focus after closing nested surfaces. |
| [A7.2f · Time and comparison](docs/studies/time.md) | Timeline, transport and comparison patterns | Step to a frame, hold it through a comparison and resume without losing the reference or framing. |

**Further candidates.** Assess scrubbing, vector fields, range sliders and angle dials against the value controls. Consider trees and preset pickers for larger collections, texture wells, gradients and material previews for appearance, and curve editors, keyframe tracks and bookmark strips for motion. Require a separate use case before expanding a phase.

**Exit evidence.** Each candidate has a working section in the showcase, a documented simpler alternative and tests for its supported states, including interruption and recovery. The host owns the document and its history.

### A7.3 · Accessibility

Use the [task and device matrix](docs/studies/accessibility.md) to evaluate complete editing tasks against the [accessibility criteria](docs/research/systems.md#accessibility-has-observable-outcomes). Include keyboard-only use, screen readers, physical touch and pen, alternatives to dragging, enlarged text, forced colours, contrast and motion preferences.

**Exit evidence.** Publish a platform and device matrix with reproducible findings. Resolve barriers to completing or recovering an edit before supporting the affected control. Separate automated results from manual trials.

### A7.4 · Localization

Use the [localization study](docs/studies/localization.md) to give hosts control over complete messages, plural forms, number formats and units. Test signed values, decimal separators, composition, long translations, bidirectional text and fallback fonts. Keep storage units stable across locales.

**Exit evidence.** Demonstrate entry, validation and recovery in multiple locales, including a right-to-left layout. Check accessible names, feedback and keyboard navigation. Record script coverage and remaining limitations.

### A7.5 · Documentation

Maintain [usage guidance, keyboard exercises and tested recipes](docs/studies/guide.md) alongside the live controls and markup. Preserve a short path from the README to a working example.

**Exit evidence.** A newcomer can reproduce an edit, handle failure and integrate a control from the published instructions alone. Check links, example code, accessibility, asset rights and public wording.

### A7.6 · Quality assurance

Automate the [visual baseline protocol](docs/decisions/003-visual-baseline.md) and interaction checks in CI. Measure input and rendering cost under repeatable workloads. Inspect the distribution and documentation for unintended files, local paths and identifying metadata.

**Exit evidence.** Demonstrate that a visual regression, a broken recovery path and an unexpected package file each fail the appropriate check. Record the rendering environment, performance baselines and review process for intentional changes.

### A7.7 · Integration in one editor

Use the [gesture integration](docs/studies/integration.md) to adopt the package in one existing 3D editor, starting with a reversible inspector change. Keep host implementation work in its own repository. Preserve the approved appearance, selection, framing, history, shortcuts and display preferences.

**Exit evidence.** Compare every affected view, exercise a real editing session, measure responsiveness and demonstrate rollback. Record transferable findings with a redistributable example.

### A7.8 · Release

Apply the [versioning, compatibility, deprecation and migration policy](docs/releases.md). Rehearse the release from a clean checkout. Review the exact archive, source revision, licence notices, changelog, known limitations and recovery procedure.

**Exit evidence.** Install, upgrade and roll back the packed candidate in a clean consumer. Verify release checks and review the publication contents before tagging. Confirm the distributed files match the tested artifact after publication.

## Questions before expanding the system

1. Can all views retain their appearance when the host changes how it supplies controls? Record any font substitution, frame movement or compositing difference.
2. Can the selected state, focus ring and ornament remain distinct against highly detailed or near-white subjects? Check the actual composite with solid surfaces and forced colours.
3. Can the layout preserve signed values and units at 200% text size, with longer labels and scripts outside the Latin font subsets?
4. Can an artist tell which parts a pending look will change after filtering the list?

Keep [evaluation criteria](docs/evaluation.md) separate from design intent. A successful screenshot comparison proves appearance in the recorded state. Input, recovery and accessibility each need their own evidence.
