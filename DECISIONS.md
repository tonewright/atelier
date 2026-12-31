# Decision index

Each decision has an owner below. Change the owner document first. If a later decision replaces one, link both records and explain what changed.

| Subject | Owner | Standing |
| --- | --- | --- |
| What makes an interface feel like Atelier | [Design philosophy](DESIGN.md) | Working principles |
| Independence from Lumen and the application boundary | [001. System boundary](docs/decisions/001-boundary.md) | A0 direction |
| What survives a tool change or a failed edit | [002. Editing continuity](docs/decisions/002-continuity.md) | Proposed for testing |
| Directory structure, dependencies and generated output | [Architecture](docs/architecture.md) | Current |
| Visual regression checks and approval of changes | [003. Visual baseline](docs/decisions/003-visual-baseline.md) | Review protocol |
| Precise values, gesture boundaries and numeric history | [004. Precision input](docs/decisions/004-precision-input.md) | A3 evaluation |
| Package imports, TypeScript contracts and dependency policy | [005. Package boundary](docs/decisions/005-package.md) | Release candidate |
| Optional React controls and provider boundary | [React adapter](docs/decisions/005-package.md#react-adapter) | Release candidate |
| Versioning, deprecation, migration and publication | [Release policy](docs/releases.md) | A7.8 |
| Typography, colour, layout and display defaults | [Foundations](docs/foundations.md) | Desktop reference |
| Desktop visual trials, settings and measured coverage | [Lunaria](docs/studies/visuals.md) | A2 study |
| Playback, comparison, bookmarks and focus recovery | [Lunaria workspace](docs/studies/workspace.md) | A4 study |
| Filtering, target identity, material detail and undo | [Editing pilot](docs/studies/pilot.md) | A5 study |
| What transfers between two applications and who owns history | [Meridian](docs/studies/finishes.md) | A6 study |
| Button emphasis, switch behaviour, tooltips and focus return | [Showcase](docs/studies/actions.md) | A7.2a study |
| Inline property rows, steps, units and rollback | [Precision input](docs/studies/precision.md) | A7.2b study |
| Browsing, row actions, segmented choices and selects | [Selection](docs/studies/selection.md) | A7.2c study |
| Colour wells, swatches, exact entry and preview | [Colour](docs/studies/colour.md) | A7.2d study |
| Inspectors, toolbars, nested surfaces and focus return | [Workspace controls](docs/studies/surfaces.md) | A7.2e study |
| Frame selection, playback and reference comparison | [Time and comparison](docs/studies/time.md) | A7.2f study |
| Keyboard editing, recovery and device coverage | [Accessibility findings](docs/studies/accessibility.md) | A7.3 study |
| Integrating an existing slider | [Gesture integration](docs/studies/integration.md) | A7.7 study |
| Automated rendering, recovery and package inspection | [Quality checks](docs/studies/quality.md) | A7.6 study |
| Showcase instructions and working examples | [Guide](docs/studies/guide.md) | A7.5 study |
| Regional entry, text direction and font coverage | [Localization](docs/studies/localization.md) | A7.4 study |
| When to use each control and what remains unverified | [Control guide](docs/controls.md) | Experimental |
| What evidence supports a shared component | [Systems study](docs/research/systems.md) | Proposed review criteria |
| How to evaluate a design | [Evaluation protocol](docs/evaluation.md) | Planned tests |
| What each milestone delivers | [Roadmap](ROADMAP.md) | Plan |

A direction can guide new work without declaring a stable API. A proposal needs evidence before it becomes a requirement. A historical observation about another product never obliges Atelier to follow it.
