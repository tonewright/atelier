# Architecture

Atelier provides named visual decisions and a desktop layout study. A host supplies the document, input rules, rendering and history. The [system boundary](decisions/001-boundary.md) explains why.

## Where a change belongs

| Directory | Owns | Depends on |
| --- | --- | --- |
| `foundations/` | [Role definitions](../foundations/roles.tokens.json), generated [CSS](../foundations/roles.css), [font declarations](../foundations/fonts.css) and licensed font files | Local assets only |
| `patterns/workspace/` | [Full-window composition](../patterns/workspace/workspace.css), including the frame, task-specific layouts and window constraints | Foundations |
| `examples/fold/` | [Runnable example](../examples/fold/index.html), artwork, example interaction and simulated document history | Foundations and browser APIs |
| `examples/visuals/` | [Desktop visual study](../examples/visuals/index.html), illustration, trial styles and sample data | Workspace pattern and browser APIs |
| `tools/` | CSS export, SVG generation, visual comparisons and repository checks | Node.js and Git. The optional [scene check](studies/visuals.md#reproduce-the-checks) also uses Chrome and Playwright Core. |
| `tests/` | Observable behaviour, invalid inputs, asset integrity and publication checks | Node.js and the subject under test |
| `docs/` | Decisions, research, evaluation criteria and illustrated studies | Public evidence and reproducible examples |

Keep dependencies pointing towards the foundations. A pattern must never import an example. No stylesheet in the foundations may assume the presence of a workspace or a particular application. Leave an example's artwork and simulated services with that example.

## Build and review paths

- **Named values.** Edit the token source, run `node tools/roles.mjs` and inspect the resulting CSS. The [exporter](../tools/roles.mjs) resolves aliases before writing. Commit source and output together. The [foundations guide](foundations.md) explains the roles and limitations.
- **Workspace.** The entry stylesheet imports the foundations followed by the [frame](../patterns/workspace/frame.css), [chapter layouts](../patterns/workspace/chapters.css) and [responsive rules](../patterns/workspace/windows.css). Order matters. These styles target an entire document, including its headings, navigation and dialogs. Use a dedicated page with border-box sizing. Host inputs inherit the local `--control-*` properties. The host owns the markup, selection and renderer. Follow the [visual comparison protocol](decisions/003-visual-baseline.md) when changing a shared rule.
- **Fold.** The [browser controller](../examples/fold/study.js) translates DOM events into requests to the [example host](../examples/fold/edit.js). The host validates whole-degree angles, owns undo and discards obsolete responses. The drawing reads the accepted angle while an edit is pending. This example can run from disk without a build or a service.
- **Visual study.** The [controller](../examples/visuals/study.js) coordinates the [settings and response curve](../examples/visuals/settings.js) with the [drawing](../examples/visuals/specimen.js). Keep the [trial overrides](../examples/visuals/trials.css) local until a change earns separate review.
- **Illustrations.** The [plate generator](../tools/plates.mjs) and the fold example share [one geometry function](../examples/fold/geometry.js). Change the source and run `node tools/plates.mjs`. Inspect both SVGs. They remain static illustrations with their own typography.

## Before adding a layer

A one-off layout belongs in its example. A second use should show which behaviours, states and failure cases are shared. Use the [promotion criteria](research/systems.md) before introducing a shared component or a package boundary. Keep device handling with the platform or an accessible primitive and leave document policy in the host.

See [Contributing](../CONTRIBUTING.md) for setup and checks.
