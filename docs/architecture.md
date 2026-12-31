# Architecture

Atelier provides named visual decisions, input bindings and a desktop layout study. A host supplies the document, legal values, rendering and history. The [system boundary](decisions/001-boundary.md) explains why.

## Where a change belongs

| Directory | Owns | Depends on |
| --- | --- | --- |
| `foundations/` | [Role definitions](../foundations/roles.tokens.json), generated [CSS](../foundations/roles.css), [font declarations](../foundations/fonts.css) and licensed font files | Local assets only |
| `controls/` | [Reusable controls](controls.md), their styles and browser input bindings | Foundations and browser APIs |
| `package/` | [Distribution manifest, declarations and package guide](decisions/005-package.md) | Public controls and foundations |
| `react/` | [Optional React controls and workspace surfaces](../react/README.md) | Atelier browser package and the [adapter dependencies](decisions/005-package.md#react-adapter) |
| `patterns/workspace/` | [Full-window composition](../patterns/workspace/workspace.css), including the frame, task-specific layouts, window constraints and display preferences | Foundations and browser APIs |
| `showcase/` | [Interactive control guide](../showcase/index.html), translations, shared artwork, markup and viewing state | Controls, foundations and browser APIs |
| `examples/fold/` | [Runnable example](../examples/fold/index.html), artwork, example interaction and simulated document history | Controls, foundations and browser APIs |
| `examples/visuals/` | [Desktop visual study](../examples/visuals/index.html), illustration, trial styles and sample data | Controls, workspace pattern and browser APIs |
| `examples/finishes/` | [Appearance preview](../examples/finishes/index.html), watch drawing, staged finishes and batch undo | Controls, foundations and browser APIs |
| `tools/` | CSS export, SVG generation, package staging, visual comparisons and repository checks | Node.js and Git. The [showcase](../CONTRIBUTING.md#check-a-change), [scene](studies/visuals.md#reproduce-the-checks), [input](../tools/check-input.mjs), [workspace](../tools/check-workspace.mjs), [pilot](../tools/check-pilot.mjs) and [appearance](../tools/check-finishes.mjs) checks also use Chrome and Playwright Core. |
| `tests/consumer/` | [Packed installation and import checks](../tests/consumer/verify.mjs) | npm, pinned TypeScript and optional browser driver |
| `tests/` | Observable behaviour, invalid inputs, asset integrity and publication checks | Node.js and the subject under test |
| `docs/` | Decisions, research, evaluation criteria and illustrated studies | Public evidence and reproducible examples |

Keep dependencies pointing towards the foundations. A pattern must never import an example. No stylesheet in the foundations may assume the presence of a workspace or a particular application. Leave an example's artwork and simulated services with that example.

## Build and review paths

- **Package distribution.** The [builder](../tools/package.mjs) stages only the [documented entry points](decisions/005-package.md) and their supporting files under `dist/`. Run the [consumer check](../CONTRIBUTING.md#check-the-package) after changing the distribution. The [release rehearsal](releases.md) verifies upgrade and rollback outside the checkout.
- **Named values.** Edit the token source, run `node tools/roles.mjs` and inspect the resulting CSS. The [exporter](../tools/roles.mjs) resolves aliases before writing. Commit source and output together. The [foundations guide](foundations.md) explains the roles and limitations.
- **Workspace.** The entry stylesheet imports the foundations followed by the [frame](../patterns/workspace/frame.css), [chapter layouts](../patterns/workspace/chapters.css), [responsive rules](../patterns/workspace/windows.css) and [display preferences](../patterns/workspace/preferences.css). Order matters. These styles target an entire document, including its headings, navigation and dialogs. Use a dedicated page with border-box sizing. Host inputs inherit the local `--control-*` properties. The host owns the markup, selection and renderer. Follow the [visual comparison protocol](decisions/003-visual-baseline.md) when changing a shared rule.
- **Actions.** Native buttons and checkboxes own activation and state. The [tooltip binding](../controls/actions.js) manages hover, keyboard focus and dismissal. The [showcase](studies/actions.md) owns translations, commands and focus recovery. Add new examples to that guide. The earlier studies under `examples/` remain available for regression checks.
- **Precision input.** The [bindings](../controls/precision.js) translate native events into previews, commits and cancellations. The [property row](studies/precision.md) pairs a native range and numeric field for synchronous edits. The examples share [interaction rules](decisions/004-precision-input.md) and supply separate hosts. Existing widgets can use [gesture grouping](studies/integration.md) independently. The [localized draft parser adapter](../controls/numbers.js) stays internal to the precision and colour entry points.
- **Collections.** The [collection](../controls/collection.js) indexes named items by stable ID, manages filtering and moves keyboard focus. A host may supply one independent action per row. The [selection study](studies/selection.md) also uses native radios and selects for mutually exclusive choices. The [editing pilot](../examples/visuals/inlays.js) owns the selection, geometry, material detail and undo target. See the [pilot guide](studies/pilot.md) for selection and recovery behaviour.
- **Localized entry.** The [optional number adapter](../controls/numbers.js) shares native bounds and step validation across colour channels and precision rows. The [showcase](../showcase/region.js) owns regional grammar and units. The package builder links the helper as a private module.
- **Colour.** The [picker](../controls/colour.js) owns the draft and input state. Its [styles](../controls/colour.css) use the action styles and foundation roles. The [showcase](../showcase/inks.js) names the inks, applies previews to the drawing and stores accepted values separately.
- **Inspector and actions.** The [surface bindings](../controls/surfaces.js) manage toolbar focus and position native popovers and dialogs. The [styles](../controls/surfaces.css) apply to individual elements. The [showcase](../showcase/workspace.js) shares layer settings with Collection and decides what to reset. The full workspace layout stays separate.
- **Appearance.** The [second application](studies/finishes.md) uses the collection and precision bindings in a separate layout. Its [look model](../examples/finishes/look.js) records a group of edits only when the artist applies them.
- **Playback.** The [timeline and comparison bindings](../controls/time.js) share an elapsed-time clock with the workspace study. The [showcase](../showcase/motion.js) supplies sample values and owns the frame, motion and reference. The [timeline styles](../controls/time.css) draw a playhead over a native range. The [Lunaria workspace](../examples/visuals/workspace.js) decides when to pause, which properties to compare and how to recall a bookmark. The [guide](studies/workspace.md) covers the return paths.
- **Fold.** The [browser controller](../examples/fold/study.js) translates DOM events into requests to the [example host](../examples/fold/edit.js). The host validates whole-degree angles, owns undo and discards obsolete responses. The drawing reads the accepted angle while an edit is pending. This example can run from disk without a build or a service.
- **Visual study.** The [controller](../examples/visuals/study.js) coordinates the [settings and response curve](../examples/visuals/settings.js) with the [drawing](../examples/visuals/specimen.js). The [inspector](../examples/visuals/values.js) owns unit conversion, exact entry and scene history. Keep the [trial overrides](../examples/visuals/trials.css) local until a change earns separate review.
- **Illustrations.** The [plate generator](../tools/plates.mjs) and the fold example share [one geometry function](../examples/fold/geometry.js). Change the source and run `node tools/plates.mjs`. Inspect both SVGs. They remain static illustrations with their own typography.

## Before adding a layer

A one-off layout belongs in its example. A second use should show which behaviours, states and failure cases are shared. Use the [promotion criteria](research/systems.md) before introducing a shared component or a package boundary. Keep device handling with the platform or an accessible primitive and leave document policy in the host.

See [Contributing](../CONTRIBUTING.md) for setup and checks.
