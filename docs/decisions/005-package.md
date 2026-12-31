# 005. A small package for browser editors

**Standing** Release candidate. The [manifest](../../package/manifest.json) blocks npm registry publication. See the [release policy](../releases.md) for compatibility and distribution.

## Decision

Offer one framework-independent browser package, `@tonewright/atelier`, with explicit entry points. A host should be able to bind a single slider without loading a typeface, styling its document or creating a workspace.

| Import after the package name | What it provides | Host responsibility |
| --- | --- | --- |
| `/actions` | [Tooltip binding](../../package/actions.d.ts) | Supply localized text, a native trigger and a manual popover. Destroy the binding before removal. |
| `/actions.css` | Button, switch, hint and focus styles | Choose emphasis, name each control and preserve the native activation path |
| `/precision` | [Gesture grouping, range, field and row bindings](../../package/precision.d.ts) | Label native inputs, set bounds and steps, validate edits, handle cancellation and destroy bindings |
| `/precision.css` | Property row, reading, slider and feedback styles | Load roles and action styles first. Supply a labelled row and status. |
| `/colour` | [Colour picker with wells and swatches](../../package/colour.d.ts) | Supply stable IDs, a palette, localized messages, previews and synchronous acceptance. Destroy before replacement. |
| `/colour.css` | Colour field, wells, readings and swatches | Load roles and action styles first. Supply a dedicated container. |
| `/collection` | [A searchable list](../../package/collection.d.ts) | Supply items, stable IDs, selection, filters, messages and optional row actions. Destroy before replacement. |
| `/roles.css` | Visual roles on the document root | Decide where the global variables belong |
| `/surfaces` | [Toolbar and surface bindings](../../package/surfaces.d.ts) | Name the controls, provide native triggers and surfaces, handle commands and destroy bindings. |
| `/surfaces.css` | Inspector, toolbar, popover and dialog styles | Load roles and action styles first. Place the inspector beside the work. |
| `/time` | [Timeline and comparison bindings](../../package/time.d.ts) | Own the frame and reference, supply samples and labels, draw the result and destroy both bindings. |
| `/time.css` | Transport, trace and comparison states | Load roles and action styles first. Supply a dedicated timeline container and comparison button. |
| `/selection.css` | Segmented radio groups and native selects | Load the roles first. Supply a legend, labels, unique group names and change handlers. |
| `/collection.css` | Collection styles, including focus and selection | Load the roles first and use a dedicated collection container |
| `/fonts.css` | Local Latin font faces and relative font URLs | Retain the notices, select fallbacks and check script coverage |

There is no root import. The package excludes the workspace layout, example artwork, application state and test helpers. The [second application study](../studies/finishes.md) shows why. The same range can commit a gesture immediately or stage part of a larger edit. Only the host knows which history is correct.

The [package guide](../../package/README.md) shows how to bind a control. Use an ES module build with a CSS loader or resolve the styles separately. Importing the JavaScript alone needs no document. Calling a binding requires a browser DOM.

## Build and verification

The [builder](../../tools/package.mjs) creates a fresh directory from an explicit file list. The examples on disk keep classic scripts so they open offline. For each packaged module the builder replaces the exact Node test export at the end of the script with the browser exports. An unexpected footer stops the build. No interaction logic is copied into a second source file.

The [default tests](../../tests/package.test.mjs) inspect the manifest, module exports, assets and notices. A [clean consumer](../../tests/consumer/verify.mjs) packs and installs the preview offline, compares every installed file with the staged bytes, checks allowed and rejected imports and compiles [strict TypeScript examples](../../tests/consumer/contract.mts). See [Contributing](../../CONTRIBUTING.md#check-the-package) for commands and coverage.

## Dependency policy

- Keep runtime imports independent of any host, UI framework, renderer and service. Prefer native input semantics. Evaluate an existing accessible primitive before implementing new device behaviour.
- For a proposed dependency, record the task, alternative, licence, shipped size, maintenance owner, accessibility implications and removal path. A runtime addition requires revisiting this decision and the archive checks.
- Keep test tools isolated. The default checks use Git and Node.js. The consumer fixture pins TypeScript 5.9.3 under Apache-2.0 to check declarations and rejected calls. A JavaScript import test alone misses type errors. The compiler stays outside the archive. Browser checks use the existing optional Chrome setup.

## React adapter

**Standing** Optional release candidate. The [React adapter](../../react/README.md) ships separately. It adds React components and an opt-in document stylesheet. The browser archive retains its original imports, dependency policy and checks.

Atelier owns the controlled API, visual roles, message slots and workspace layout. [React Aria Components](https://react-spectrum.adobe.com/react-aria/) supplies keyboard interaction, focus management and accessible input semantics under Apache-2.0. A controlled colour edit can outlive a render while the host applies a change. The React picker therefore reports preview and end events directly instead of binding a synchronous browser editor to React-owned markup. React and React DOM 19 are MIT-licensed peers. Lucide React provides icons under the ISC licence and includes MIT-licensed Feather assets.

Keep provider-specific selectors and tests inside the adapter. Changing providers requires checking the same controlled events, geometry and keyboard paths against the replacement. Removing the adapter leaves browser-only consumers unaffected. Review the [build and size notes](../../react/README.md) when changing dependencies.

## Alternatives and limits

A package per control would allow separate releases at the cost of coordinating shared roles. Reconsider if consumers need independent upgrade schedules. A full workspace import would couple every consumer to a document-wide stylesheet. Reconsider a shared composition when independent editors need the same layout and focus transitions.

Test older bundlers and assistive technology in each target application. Review [known limitations](../../CHANGELOG.md#limits) before adopting the candidate.
