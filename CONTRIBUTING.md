# Contributing to Atelier

The most useful A0 contribution is a creative task that exposes a weakness in the [design philosophy](DESIGN.md). A short description is enough to start. Please follow the [Tonewright code of conduct](https://github.com/tonewright/.github/blob/main/CODE_OF_CONDUCT.md).

## Propose a study

Open an [issue](https://github.com/tonewright/atelier/issues) with the task, starting conditions, what you expected and what got in the way. Include a keyboard path or a recovery case if relevant. Explain what result would change your mind.

For research, link a primary source beside the observation. Pin code links to a revision and useful line range. Distinguish documented behaviour, measured results, interpretation and open questions. State where a comparison stops applying.

For a design change, show the same task before and after. Keep other variables fixed. Include a difficult state such as a long label, an empty selection or a rejected edit. Update the [decision index](DECISIONS.md) when a decision changes.

## Check a change

Clone the public repository and use Node.js 22.18 or later. No dependency installation, private checkout or account is needed for local checks.

```sh
git clone https://github.com/tonewright/atelier.git
cd atelier
node tools/check.mjs
```

The check validates local Markdown links and images, document reachability, text hygiene and reproducibility of the SVG plates. It runs offline. It cannot verify external sources, usability, image rights or visual quality.

After editing the drawing source, run `node tools/plates.mjs` and inspect the resulting SVGs in a browser at full width and at a narrow reading width. Check labels, contrast, clipping and the text alternative. Commit the source and regenerated plates together.

## Open a pull request

- Use a short descriptive branch such as `docs/compare-views`. Keep one reviewable change together.
- Explain the problem, the trade-off, verification and anything still untested. Link the affected decision or study.
- Use original examples or material you have permission to publish under the project license. Link to third-party references. Leave private projects, game assets, captures, recordings and machine paths out of the repository.
- Submit contributions under [GPL-3.0-or-later](LICENSE). Keep applicable notices intact.

For sensitive reports, follow [security reporting](SECURITY.md).
