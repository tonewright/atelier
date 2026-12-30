![Atelier, a folded gold and blue ribbon on a dark field](docs/studies/atelier.svg)

# Atelier

A design system for creative tools, starting with 3D editing. Built in the open by [Tonewright](https://github.com/tonewright).

**Keep the work in sight. Make every edit easy to question.** An artist should be able to inspect a seam, change how it moves and compare the result without losing the seam, the frame or the original.

**A4 · Creative workspaces.** Open the [Lunaria workspace](examples/visuals/index.html#scene=Physics&mode=workspace) from a local checkout. Play the wing motion, bookmark a frame and select **600 ms** to change the period. Hold **B** for the reference or choose **Compare** to inspect the two poses together. The [workspace guide](docs/studies/workspace.md) walks through a change that reverses the sign of the reading.

The [visual study](docs/studies/visuals.md) covers six desktop scenes. Open **Display** to try compact spacing or a solid inspector independently. Both examples work offline without a build step. There is no installable library yet.

[Design philosophy](DESIGN.md) · [Research](docs/research/README.md) · [Decisions](DECISIONS.md) · [Roadmap](ROADMAP.md)

![Lunaria in Studio, with the six scene choices to the left of the blue enamel moth and its properties on the right](docs/studies/lunaria.png)

## Try an edit

![Two views of the same ribbon, showing how an edit keeps the framing and selection](docs/studies/continuity.svg)

In the [interactive fold study](examples/fold/index.html), change the fold angle, compare it with the original and undo the gesture. Try rejecting the next edit to see which value survives. The [visual comparison protocol](docs/decisions/003-visual-baseline.md) explains how to check for regressions.

In this [worked example](docs/studies/continuity.md), a fold changes and the camera stays put. The question is whether someone can identify the difference, explain its cause and undo it in one step. The drawings are proposals, with an original geometric subject anyone can reproduce.

## Where to start

| If you want to… | Read |
| --- | --- |
| Try precise entry and recover an interrupted edit | [Precision input](docs/decisions/004-precision-input.md) |
| Find the source of a colour, typeface or layout | [Foundations](docs/foundations.md) |
| Understand the visual and interaction choices | [Design philosophy](DESIGN.md) |
| See how creative tools handle difficult trade-offs | [Workspace studies](docs/research/workspaces.md) |
| Follow a gesture through real source code | [Implementation studies](docs/research/implementation.md) |
| See how a design system earns new components | [Systems and governance](docs/research/systems.md) |
| Try to disprove an assumption | [Evaluation protocol](docs/evaluation.md) |
| Find the working rules for this repository | [Working in Atelier](CLAUDE.md) |
| Propose a change or reproduce the artwork | [Contributing](CONTRIBUTING.md) |

Atelier runs without an application checkout. The [architecture guide](docs/architecture.md) explains what belongs in the design system and what stays with each application.

## License

[GPL-3.0-or-later](LICENSE). References are links to their respective publishers. The original drawings and the scripts that produce them are included here. Bundled fonts retain the SIL Open Font License 1.1. See the [Newsreader](foundations/fonts/Newsreader-OFL.txt) and [IBM Plex Sans](foundations/fonts/Plex-OFL.txt) notices.
