![Atelier, a folded gold and blue ribbon on a dark field](docs/studies/atelier.svg)

# Atelier

A design system for creative tools, starting with 3D editing. Built in the open by [Tonewright](https://github.com/tonewright).

**Keep the work in sight. Make every edit easy to question.** An artist should be able to inspect a seam, change how it moves and compare the result without losing the seam, the frame or the original.

**Status** · Interactive studies and an [experimental local package](docs/decisions/005-package.md). The examples work offline. No version has been released.

[Design philosophy](DESIGN.md) · [Control guide](docs/controls.md) · [Research](docs/research/README.md) · [Roadmap](ROADMAP.md)

![Lunaria in Studio, with the six scene choices to the left of the blue enamel moth and its properties on the right](docs/studies/lunaria.png)

## Try an edit

Clone the project and open an example in a desktop browser. There is no build step. To verify the checkout, run `node tools/check.mjs` with [Git and Node.js](CONTRIBUTING.md#check-a-change).

```sh
git clone https://github.com/tonewright/atelier.git
cd atelier
```

| Open locally | Try this | Follow the interaction |
| --- | --- | --- |
| [examples/actions/index.html](examples/actions/index.html) | Zoom into **Solstice**, hide the stars and save the full print. Try the same task in Arabic. | [Choose button emphasis and test focus](docs/studies/actions.md) |
| [examples/visuals/index.html](examples/visuals/index.html) | In Display, choose Editing pilot. In Parts, find **Right edge 10**, set its tilt to **38°** and inspect the finish. | [Find one mark among 180](docs/studies/pilot.md) |
| [examples/finishes/index.html](examples/finishes/index.html) | Tint the dial and moon, compare with Original and apply both together. Undo once. | [Compare two editors](docs/studies/finishes.md) |
| [examples/fold/index.html](examples/fold/index.html) | Reject the next fold edit. Check which value survives and retry. | [Recover a failed edit](docs/studies/continuity.md) |

![Meridian showing a pending tint on a watch dial, with parts on the left and precise values on the right](docs/studies/meridian.png)

Lunaria commits an angle when a gesture ends. Meridian lets an artist judge several colours before applying a look. The [same controls](docs/controls.md) support both tasks. Each application decides what Undo means.

## Where to start

| If you want to… | Read |
| --- | --- |
| Try a typed control in a clean project | [Package guide](package/README.md) and [verification](CONTRIBUTING.md#check-the-package) |
| Play a response and compare two poses at one frame | [Lunaria workspace](docs/studies/workspace.md) |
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
