# Roadmap

Each milestone answers a question. Moving forward depends on evidence. The sequence is a plan and carries no release dates.

| Stage | Question | Evidence for moving on |
| --- | --- | --- |
| **A0. Research and philosophy** | What should stay true while an artist edits? | A design brief, source studies, decisions, an original comparison and a plan for testing alternatives |
| **A1. Foundations** | Which decisions must vary independently? | Role vocabulary, a small token experiment, alternatives and a documented contrast and fallback review |
| **A2. Visual studies** | How should type, colour, density, surfaces and motion work together? | Comparable scenes at multiple sizes, with reduced motion, solid surfaces and substitute fonts |
| **A3. Input** | Can people preview, enter, cancel and commit a precise value? | One implemented control tested across input methods, stale results and errors, then a small set of related controls |
| **A4. Creative workspaces** | Can the controls share the stage without obscuring it? | A working inspector, comparison, transport and recovery paths using original sample data |
| **A5. Ensemble** | Does the system support a real editing workload? | A pilot including a long control list, material inspection and motion, with regression evidence |
| **A6. Timbre** | What survives a change of product? | A second pilot and a record of what stayed shared, changed or returned to the application |
| **A7. Release readiness** | What can maintainers support over time? | Public examples, versioning and migration policy, accessibility findings, tested package and release checks |

## Current work

A0 is open for critique. Start with the [design brief](DESIGN.md), [research](docs/research/README.md) and [first study](docs/studies/continuity.md). Pilot applications, packages and production changes are future work.

## First questions for A1

1. Can keyboard focus, active selection and ornament change independently while preserving the family resemblance?
2. Which reading tasks justify a display face? Try a long translated title, aligned negative values and a warning at 200% text size.
3. Can the proposed roles survive a bright white subject and a near-black one, with all translucent surfaces replaced by opaque ones?
4. Can one source of role definitions survive export, alias resolution and a deliberate invalid reference without silently changing meaning?

Start with the smallest set of values needed for the fold comparison. Keep competing answers visible until the [evaluation criteria](docs/evaluation.md) distinguish them.
