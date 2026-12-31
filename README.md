![Atelier, a folded gold and blue ribbon on a dark field](docs/studies/atelier.svg)

# Atelier

A design system for creative tools, starting with 3D editing. Built in the open by [Tonewright](https://github.com/tonewright).

**Keep the work in sight. Make every edit easy to question.** An artist should be able to inspect a seam, change how it moves and compare the result without losing the seam, the frame or the original.

**Status** · [Release candidate](CHANGELOG.md) for browser editors. The examples work offline. [Get the archives](https://github.com/tonewright/atelier/releases) · [Browser](package/README.md) · [React 19](react/README.md) · [Compatibility and recovery](docs/releases.md)

[Design philosophy](DESIGN.md) · [Control guide](docs/controls.md) · [Research](docs/research/README.md) · [Roadmap](ROADMAP.md)

## Explore the showcase

Clone Atelier and open [showcase/index.html](showcase/index.html) in a desktop browser. There is no build step.

```sh
git clone https://github.com/tonewright/atelier.git
cd atelier
```

![The Atelier showcase comparing three button treatments beside a print of a mountain lake](docs/studies/showcase.png)

Start with [Buttons](showcase/index.html#buttons). Try the same command at three levels of emphasis. Hide the stars in [Switches](showcase/index.html#switches), change the zoom in [Precision input](showcase/index.html#precision) and return to Buttons. The print keeps your choices. Open **View markup** for keyboard exercises and **Integration example** for the code. [Try a failed edit and wire a property row](docs/studies/guide.md). Switch between English, French and Arabic without leaving the page.

The [action guide](docs/studies/actions.md) explains keyboard focus. Try [precision input](docs/studies/precision.md) to compare a view change with an edit saved in the artwork. In [Collection](showcase/index.html#collection), [hide one layer while editing another](docs/studies/selection.md). In [Colour](showcase/index.html#colour), [try a new ink](docs/studies/colour.md) and press Escape to restore the previous one. In [Workspace](showcase/index.html#workspace), [isolate a layer](docs/studies/surfaces.md) and try cancelling a reset. In [Time](showcase/index.html#time), [compare two paths](docs/studies/time.md) at the same frame.

Follow the [keyboard editing task](docs/studies/accessibility.md) from an invalid number to a saved print. The study records what worked, the barriers found and which devices still need a trial.

See [Contributing](CONTRIBUTING.md#check-a-change) to verify a local checkout.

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
