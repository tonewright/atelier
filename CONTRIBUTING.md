# Contributing to Atelier

The most useful contribution is a creative task that exposes a weakness in the [design philosophy](DESIGN.md). A short description is enough to start. Please follow the [Tonewright code of conduct](https://github.com/tonewright/.github/blob/main/CODE_OF_CONDUCT.md).

## Propose a study

Open an [issue](https://github.com/tonewright/atelier/issues) with the task, starting conditions, what you expected and what got in the way. Include a keyboard path or a recovery case if relevant. Explain what result would change your mind.

For research, link a primary source beside the observation. Pin code links to a revision and useful line range. Distinguish documented behaviour, measured results, interpretation and open questions. State where a comparison stops applying.

For a design change, show the same task before and after. Keep other variables fixed. Include a difficult state such as a long label, an empty selection or a rejected edit. Update the [decision index](DECISIONS.md) when a decision changes.

For every control, include [accessibility, localization, documentation and tests](docs/controls.md#from-the-first-change) in the first change. State what belongs to the host and include a recovery path. Record which languages, devices and access settings you tried.

See the [architecture guide](docs/architecture.md) for directory ownership and dependency rules.

## Check a change

For changes under `react/`, also run the [React checks](react/README.md) from that directory.

Clone the public repository and use Node.js 22.18 or later. The default repository checks need only Git and Node.js. The browser and release checks have additional requirements.

```sh
git clone https://github.com/tonewright/atelier.git
cd atelier
node tools/check.mjs
```

Stage new files before running the check. It uses Git’s tracked paths to validate local links, document and asset reachability, stylesheet dependencies, text hygiene, SVG reproduction, exported roles, font files, contrast pairs and the edit model.

The [publication checks](tools/publication.mjs) flag common machine paths, local network links and accidentally tracked environment files. They run offline. Review the full diff, rendered examples, metadata, commit messages and pull request text yourself. Automation cannot determine whether a plan is public, verify a source or establish permission to redistribute an asset.

After editing the drawing source, run `node tools/plates.mjs` and inspect the resulting SVGs in a browser at full width and at a narrow reading width. Check labels, contrast, clipping and the text alternative. Commit the source and regenerated plates together.

For a foundation change, edit [the token source](foundations/roles.tokens.json), run `node tools/roles.mjs` and review the generated CSS. Open [the study](examples/fold/index.html) locally and try the [input and recovery sequence](docs/foundations.md#try-the-edit). Record browser, scale, changed behaviour and missing coverage.

For a workspace refactor, [compare all affected views](docs/decisions/003-visual-baseline.md) with the same inputs before and after the change. Use a reproducible public example in the pull request. Document the environments you checked and any missing coverage.

Use the [optional Chrome setup](docs/studies/visuals.md#reproduce-the-checks) for browser checks. Exercise the affected controls by hand as well. Report the browser, device, viewport and display settings.

| When changing | Run |
| --- | --- |
| [Rendering, recovery and timing](docs/studies/quality.md) | `node tools/check-quality.mjs` with Git history and tar |
| [Showcase instructions and recipes](docs/studies/guide.md) | `node tools/recipes.mjs --check` and `npm test -- --browser` in `tests/consumer` |
| [Regional entry and recovery](docs/studies/localization.md) | `node tools/check-localization.mjs` and `node tools/check-localization.mjs --firefox` |
| [Editing and recovery across controls](docs/studies/accessibility.md#reproduce-the-checks) | `node tools/check-accessibility.mjs` and `node tools/check-accessibility.mjs --firefox` |
| [Actions, switches, tooltips and focus](docs/studies/actions.md) | `node tools/check-actions.mjs` |
| [Workspace controls](docs/studies/surfaces.md) | `node tools/check-surfaces.mjs` |
| [Colour wells and picker](docs/studies/colour.md) | `node tools/check-colour.mjs` |
| [Selection and row actions](docs/studies/selection.md) | `node tools/check-selection.mjs` and `node tools/check-actions.mjs` |
| [Desktop layouts](docs/studies/visuals.md) | `node tools/check-scenes.mjs` |
| [Property rows in the showcase](docs/studies/precision.md) | `node tools/check-values.mjs` and `node tools/check-actions.mjs` |
| [Precision input](docs/decisions/004-precision-input.md) | `node tools/check-input.mjs` |
| [Timeline and comparison](docs/studies/time.md) | `node tools/check-time.mjs` |
| [Playback and comparison](docs/studies/workspace.md) | `node tools/check-workspace.mjs` |
| [Filtering and recovery](docs/studies/pilot.md) | `node tools/check-pilot.mjs` |
| [Both editing paths and translated labels](docs/studies/finishes.md) | `node tools/check-finishes.mjs` |

## Check the package

Run `node tools/package.mjs` from the repository root to stage the [browser package](docs/decisions/005-package.md). It prints a new directory under `dist/`. Review the files there against the [package guide](package/README.md). Never commit the output. Follow the [release checklist](docs/releases.md#prepare-a-candidate) to rehearse an upgrade and rollback.

For a change to the packaged controls, declarations, styles or builder, also test the archive. From the repository root, enter the isolated consumer fixture.

```sh
cd tests/consumer
npm ci --ignore-scripts --no-audit --no-fund
npm test
```

`npm ci` installs the pinned TypeScript compiler. The test packs the preview and installs the resulting archive in a temporary project offline. It verifies files, imports and type contracts. CI runs this check on Windows and Linux.

For the optional [browser pass](tests/consumer/browser.mjs), install Playwright Core at the repository root using the [Chrome setup](docs/studies/visuals.md#reproduce-the-checks). Run `npm test -- --browser` in `tests/consumer`. This exercises the installed modules in a clean page. Linux CI runs this browser pass and the showcase checks for actions, precision input, selection, colour, workspace controls and time. It also checks the editing task in Chrome and Firefox. Run the remaining study checks separately for the complete editing tasks.

## Open a pull request

- Use a short descriptive branch such as `docs/compare-views`. Keep one reviewable change together.
- Explain the problem, the trade-off, verification and anything still untested. Link the affected decision or study.
- Use original examples or material you have permission to publish under the project license. Link to third-party references. Remove customer data, machine paths, unpublished plans and identifying metadata. Review the rendered result as well as the source.
- Submit contributions under [GPL-3.0-or-later](LICENSE). Keep applicable notices intact.

For sensitive reports, follow [security reporting](SECURITY.md).
