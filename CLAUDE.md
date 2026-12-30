# Working in Atelier

Atelier is Tonewright's public design system for creative tools. Read the [design brief](DESIGN.md) before changing what an artist sees or does. Check the [roadmap](ROADMAP.md) for what exists today. The [architecture guide](docs/architecture.md) maps the source, generated files and examples. Studies have no compatibility guarantee.

## Finding things

- **Start with the index.** Search [DECISIONS.md](DECISIONS.md) for the subject, for example `rg -i "editing|boundary" DECISIONS.md`. Read the documents it names. Check related entries before changing an assumption.
- **Find the evidence.** Follow the [research index](docs/research/README.md) to the original guide, study or pinned implementation. Read the relevant code and tests before relying on behaviour. A screenshot cannot establish a keyboard contract.
- **Find the owner.** Search for an existing rule, example, primitive or test before adding one. When another library owns the behaviour, change it there under its own guide. Record what version was actually examined.
- **Check the working tree.** Run `git status --short --branch` and inspect the relevant diff. Preserve unrelated work. Keep changes to consuming applications in their own repositories.

## Rules that span the system

### Structure

**Dependencies point one way.** A host may consume Atelier. Atelier must remain usable without a host checkout, external asset library, running service or developer account. Keep public examples reproducible from a clean clone.

| True of | Home |
| --- | --- |
| A browser control's input semantics and device behaviour | The platform or a tested accessible primitive |
| How a choice, focus state or measurement looks and reads | Atelier's foundations |
| How a reusable control exposes its state and handles input | The control and its interaction tests |
| How several controls share space and transfer focus | A documented workspace pattern |
| Which objects exist, which edits are legal, what gets saved or undone | The host application |
| How an image is rendered or motion is simulated | The renderer or simulation library |

[Decision 001](docs/decisions/001-boundary.md) owns the boundary. Keep application terminology, business rules and storage out of general controls. Test a second application before promoting a host-specific behaviour into the system. Leave an application-specific choice with its owner.

- **One subject, one implementation.** Keep a rule with the code that owns it. Derive examples and generated files from that source. Review a replacement for old callers and remove obsolete copies in the same change.
- **Keep modules small.** Split a source file by responsibility before it exceeds 500 lines of code, excluding blanks and comments. Include tests and styles. Generated files belong with their generator. Avoid cycles and catch-all modules named `common`, `util`, `helpers` or `misc`.
- **Keep dependencies deliberate.** Use the toolchain documented in [Contributing](CONTRIBUTING.md). Check an existing dependency before adding another. Explain its purpose, licence, public cost and alternative. The default checks need only Git and Node.js. See the [visual study](docs/studies/visuals.md#reproduce-the-checks) for the optional browser check.
- **Licence.** Project contributions use [GPL-3.0-or-later](LICENSE). Keep applicable notices. Link to third-party examples. Publish only original material or assets cleared for the proposed use.

### Code

- Keep formatting local to the change. Avoid unrelated rewrites.
- Document the public behaviour of a control, including units, bounds, defaults, cancellation and ownership of the value. Keep implementation comments for hazards, constraints and reasons the code cannot express.
- Leave obvious numbers inline. Name limits, tolerances and conversion factors when their meaning is unclear. Two values share a constant only when they represent the same rule.
- Keep generated artwork deterministic. Change [the drawing source](tools/plates.mjs) and regenerate both plates. Avoid hand edits to its output.

### Screens and interaction

Include [accessibility, localization, documentation and tests](docs/controls.md#from-the-first-change) with the first implementation of every control. Record untested conditions alongside the example.

Start with the artist's task. Name the selection, what should remain visible, the intended action and how to recover. Compare alternatives on the same work at the same scale.

- Give the subject priority. Keep deliberate framing, time and selection understandable across tool changes. For an exception, describe what changes and how the artist returns.
- Keep names, values, units and status readable at larger text sizes. Use short words artists recognise. Refer to a character by name or as the character.
- Give a surface one clear primary action when it needs one. Keep warnings rare, accurate and actionable. State the problem, its effect and the next step.
- Distinguish focus, selection, errors and ornament without relying on colour alone. Check bright, dark and busy content behind floating controls.
- Provide keyboard access and a usable pointer route without dragging. Verify focus after opening, closing and cancelling. Respect reduced motion and solid-surface preferences.
- Show a preview's status when the picture lags behind the value. The host owns history and rejects stale results. Use the [editing proposal](docs/decisions/002-continuity.md) to design the interruption cases.

### Tests

- **One test per claim.** Reproduce a defect on the smallest useful example. Extend the test that already owns the claim. Show that it catches a broken case before relying on the fix.
- **Test the boundary.** Check the outcome an artist or consumer can observe. Include refusal, cancellation or recovery when the operation can lose work. Avoid checks tied only to a private implementation detail.
- **Control time.** Advance an injected clock or count work in deterministic tests. Keep measured timings in a separate comparison with the input, environment and method recorded.
- **Keep examples public.** Prefer synthetic data in memory. Clean up scratch files. Publish only material suitable for redistribution. Review filenames, links, metadata and visible content. Keep local paths, logs and personal information out of examples, commits, issues and build output.
- **State the limits.** A generated drawing tests reproduction. An automated interaction test covers its exercised paths. Neither establishes usability, accessibility conformance or performance in a host.

## How every change is made

1. **Describe the problem.** Identify the affected task, evidence and owner. For a design choice, name a plausible alternative and the observation that would reverse the choice.
2. **Make the smallest complete change.** Fix the cause at its source. If only a mitigation is possible, identify the remaining problem. Include the relevant example, documentation and check.
3. **Run the focused check.** For artwork, run `node tools/plates.mjs`, inspect the result at wide and narrow widths, then run `node tools/plates.mjs --check`. For research, reopen the sources and verify the cited detail. For a control, exercise the affected input and recovery path.
4. **Review the diff.** Check wording and links for documentation. Review ownership when a boundary moves. Review keyboard, pointer, contrast, layout and focus for visible changes. Measure before and after when a change affects rendering or interaction cost. Use the [evaluation protocol](docs/evaluation.md) for a study.
5. **Verify the complete change.** Stage only intended files, including new documents, because the checker reads Git's tracked paths. Run `node tools/check.mjs` and `git diff --cached --check`. Review `git diff --cached` before committing. The [workflow](.github/workflows/check.yml) runs the repository check on Windows and Linux.

Do not claim a review, platform run or user test that did not happen. Report the exact outstanding gap.

## Documentation

Write for designers, engineers and artists who have never seen another Tonewright repository. Keep one current home for each rule. Link to it from other documents.

| Document | What belongs there |
| --- | --- |
| [Design brief](DESIGN.md) | Principles, trade-offs and signals that a design failed |
| [Research](docs/research/README.md) | Source, observation, interpretation, limits and a question to test |
| [Decisions](DECISIONS.md) | Current owner, standing, alternatives and consequences |
| [Fold](docs/studies/continuity.md) and [desktop studies](docs/studies/visuals.md) | Reproducible inputs, what varies, what stays fixed and what remains unknown |
| [Evaluation](docs/evaluation.md) | Task, conditions, observable outcomes and missing coverage |
| [Roadmap](ROADMAP.md) | Future scope and evidence needed to proceed |

Put a decision's standing near the beginning. Keep its number stable. When the decision changes, update its record and index together. Link a replacement in both directions. Keep historical context in Git where it does not help the reader make a decision.

Cite primary sources beside claims. Pin code links to a revision and useful lines. Record the review date for a research pass. Separate a published observation from an Atelier inference, and both from a measured result. Preserve evidence that challenges the preferred direction.

## Worktrees, commits and landing

- Use a descriptive topic branch such as `docs/compare-views` or `feature/value-entry`. For concurrent work, use a separate Git worktree and index per task.
- Keep one coherent change in a commit, including checks and documentation. Use a present-tense subject of at most 72 characters in the form `type(scope): description`. Scope by subject, for example `docs(research): compare ways to restore a view`.
- Explain the cause, trade-off and limits in the body where useful. Omit co-author trailers, automated credits and attribution footers.
- Follow [Contributing](CONTRIBUTING.md) for pull requests. Check the branch and tested commit before landing. If the base changed, review and verify the resulting tree again. Never overwrite another contributor's work.
- Check the published result when publishing is part of the task. Confirm the intended revision, links and hosted checks. Report anything that remains unverified.
