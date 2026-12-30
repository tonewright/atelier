# Contributing to Atelier

The most useful contribution is a creative task that exposes a weakness in the [design philosophy](DESIGN.md). A short description is enough to start. Please follow the [Tonewright code of conduct](https://github.com/tonewright/.github/blob/main/CODE_OF_CONDUCT.md).

## Propose a study

Open an [issue](https://github.com/tonewright/atelier/issues) with the task, starting conditions, what you expected and what got in the way. Include a keyboard path or a recovery case if relevant. Explain what result would change your mind.

For research, link a primary source beside the observation. Pin code links to a revision and useful line range. Distinguish documented behaviour, measured results, interpretation and open questions. State where a comparison stops applying.

For a design change, show the same task before and after. Keep other variables fixed. Include a difficult state such as a long label, an empty selection or a rejected edit. Update the [decision index](DECISIONS.md) when a decision changes.

See the [architecture guide](docs/architecture.md) for directory ownership and dependency rules.

## Check a change

Clone the public repository and use Node.js 22.18 or later. No dependency installation, private checkout or account is needed for local checks.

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

For changes to the visual study, use the [scene matrix](docs/studies/visuals.md) and record the viewport and display settings. The optional [Chrome setup](docs/studies/visuals.md#reproduce-the-checks) supports the browser checks. Run `node tools/check-scenes.mjs` for all three layouts, `node tools/check-input.mjs` for [precision input](docs/decisions/004-precision-input.md), `node tools/check-workspace.mjs` for [playback and comparison](docs/studies/workspace.md) and `node tools/check-pilot.mjs` for [filtering and recovery](docs/studies/pilot.md). Exercise the affected controls by hand as well. Report which devices and browsers you used.

## Open a pull request

- Use a short descriptive branch such as `docs/compare-views`. Keep one reviewable change together.
- Explain the problem, the trade-off, verification and anything still untested. Link the affected decision or study.
- Use original examples or material you have permission to publish under the project license. Link to third-party references. Remove customer data, machine paths, unpublished plans and identifying metadata. Review the rendered result as well as the source.
- Submit contributions under [GPL-3.0-or-later](LICENSE). Keep applicable notices intact.

For sensitive reports, follow [security reporting](SECURITY.md).
