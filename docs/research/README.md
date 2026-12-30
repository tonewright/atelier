# A0 research

**Review date** 30 December 2026. **Question** How can a creative application make a precise change easy to see, easy to repeat and safe to reverse?

We followed one task through three kinds of evidence. Imagine selecting a fold on a model, changing its response and comparing two versions.

1. [Workspace studies](workspaces.md) examine the ways a person can locate, adjust and revisit a detail.
2. [Implementation studies](implementation.md) trace layout recall, input handling and undo through four public source files at fixed revisions.
3. [Systems and governance](systems.md) examine how a visual choice becomes a named role, an accessible control and eventually a shared commitment.

The [worked example](../studies/continuity.md) and [evaluation protocol](../evaluation.md) turn the research into proposals people can challenge.

## How we chose the evidence

We chose tools with different pressures on the same limited screen. A timeline competes for height, a 3D inspector competes for width and a reference competes for both. We included direct manipulation, keyboard-heavy workflows, pen input, small screens and multi-window editing. The choice is purposive. It cannot establish a ranking or show how common a pattern is.

We read first-party guides for visible behaviour, public source for implementation and published studies for evidence about people. We separate these from our own inferences. The manuals are living documents. Code links freeze the version inspected. An award identifies a useful example to examine and supplies no evidence about the effect of one interaction.

| Claim | Evidence we have | Evidence still needed |
| --- | --- | --- |
| A tool switch can preserve useful working context | [Apple and Blender](workspaces.md) | Whether artists want the same camera when moving between these particular tools |
| A visible action can coexist with a fast expert path | [Gesture research and product examples](workspaces.md) | Discovery and repeat use with keyboard, mouse, pen and assistive technology |
| One gesture can be a single unit of history | [React Aria, Lumen and Penpot](implementation.md) | Cancellation, late previews and interleaving edits in a real host |
| Expressive type can coexist with dense controls | [Carbon and Atelier's typography question](systems.md) | Legibility at narrow widths, enlarged text and different scripts |
| A pattern deserves a public API | [Contribution models](systems.md) | A second application with the same interaction and failure states |

## Limits

This is desk research and source inspection. We have no comparative timings, interviews, production integrations or accessibility conformance results. We did not inspect the internals of closed applications. A reference to a commercial product describes a specific behaviour, without reproducing its artwork or implying affiliation.

For a new observation, give the source, the exact task, a limitation and a test that might reverse your recommendation. [Contributing](../../CONTRIBUTING.md) explains how to propose one.
