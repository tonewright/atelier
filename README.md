![Atelier, a folded gold and blue ribbon on a dark field](docs/studies/atelier.svg)

# Atelier

A design system for creative tools, starting with 3D editing. Built in the open by [Tonewright](https://github.com/tonewright).

**Keep the work in sight. Make every edit easy to question.** An artist should be able to inspect a seam, change how it moves and compare the result without losing the seam, the frame or the original.

**A1 · Foundations in progress.** Explore the [workspace layout and typography](docs/foundations.md) or open [the interactive fold study](study/index.html) from a local checkout. The study runs offline with no build step. There is no installable library yet.

[Design philosophy](DESIGN.md) · [Research](docs/research/README.md) · [Decisions](DECISIONS.md) · [Roadmap](ROADMAP.md)

## Try an edit

![Two views of the same ribbon, showing how an edit keeps the framing and selection](docs/studies/continuity.svg)

In the interactive study, change the fold angle, compare it with the original and undo the gesture. Try rejecting the next edit to see which value survives. The [six workspace references](docs/decisions/003-visual-baseline.md) govern visual fidelity in Ensemble.

In this [worked example](docs/studies/continuity.md), a fold changes and the camera stays put. The question is whether someone can identify the difference, explain its cause and undo it in one step. The drawings are proposals, with an original geometric subject anyone can reproduce.

## Where to start

| If you want to… | Read |
| --- | --- |
| Understand the visual and interaction choices | [Design philosophy](DESIGN.md) |
| See how creative tools handle difficult trade-offs | [Workspace studies](docs/research/workspaces.md) |
| Follow a gesture through real source code | [Implementation studies](docs/research/implementation.md) |
| See how a design system earns new components | [Systems and governance](docs/research/systems.md) |
| Try to disprove an assumption | [Evaluation protocol](docs/evaluation.md) |
| Find the working rules for this repository | [Working in Atelier](CLAUDE.md) |
| Propose a change or reproduce the artwork | [Contributing](CONTRIBUTING.md) |

Atelier is independent of [Lumen](https://github.com/tonewright/lumen). Ensemble is the first intended application. A second study in Timbre will test which ideas travel well. You can read, reproduce and challenge the work here without either application.

## License

[GPL-3.0-or-later](LICENSE). References are links to their respective publishers. The original drawings and the scripts that produce them are included here. Bundled fonts retain the SIL Open Font License 1.1. See the [Newsreader](study/fonts/Newsreader-OFL.txt) and [IBM Plex Sans](study/fonts/Plex-OFL.txt) notices.
