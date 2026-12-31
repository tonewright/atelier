# Releases and compatibility

**Standing** Release candidate. Use [GitHub Releases](https://github.com/tonewright/atelier/releases) for versioned package archives. The manifest keeps npm registry publication disabled. The code is GPL-3.0-or-later. The [font notices](foundations.md) accompany the fonts.

## Choose a version

Pin the exact archive, record its SHA-256 and keep a copy of the previous working build. Start with the [package instructions](../package/README.md). The archive contains ES modules, declarations, CSS and font assets. For React 19, add the [matching adapter](../react/README.md) and its runtime dependencies. Use a bundler that resolves the package exports and CSS imports. The showcase and study files belong to the source distribution.

The supported surface for a given candidate consists of [documented imports](decisions/005-package.md), declarations, markup supplied by the host, role names and documented interaction behaviour. Generated descendants, internal modules, study data and test helpers can change. Roles apply to the document root when imported. Test host styling, browser features, translation, focus and undo in the target application.

- A prerelease may change any contract. Review the [changelog](../CHANGELOG.md) for each upgrade. Report problems on the latest candidate or the default branch.
- In a numbered 0.x release line, reserve patch versions for compatible fixes. A minor version may change a contract. From 1.0 onward use minor versions for compatible additions and major versions for breaking changes.
- Before retiring a supported entry point, mark its declaration and guide as deprecated, document the replacement and provide a migration example. Keep the old path through at least one subsequent compatible release. Remove it only in a breaking version. Describe urgent exceptions and recovery in the release notes.

## Upgrade and recover

Read the version-specific migration notes. Save work, end pending gestures and destroy mounted bindings before replacing a version. Install the new archive, update the lockfile and rebuild. Repeat a commit, rejection, cancellation, undo and comparison. Check accessible names, translation, asset loading and [full views](decisions/003-visual-baseline.md).

If an edit changes unexpectedly, return to the last working package and host lockfile together. Reinstall, rebuild and repeat the same edit on a copy of the document. An archive downgrade cannot undo an edit saved by the host. If a distributed file differs from its manifest, stop using that release and report the revision and checksum. Maintainers should flag the affected version, retain its history and issue a new version after verification.

## Prepare a candidate

1. Update the [manifest](../package/manifest.json), guide, changelog, migration notes and limitations together. Use a clean, full checkout of the reviewed revision with Node.js 22.18, npm, Git and tar. Run the [repository and browser checks](../CONTRIBUTING.md#check-a-change).
2. In `react`, run `npm ci --ignore-scripts` and `npm test`. In `tests/consumer`, run `npm ci --ignore-scripts`, `npm test -- --browser` and `npm run rehearse`. The [rehearsal](../tests/consumer/rehearse.mjs) packs twice, compares bytes and exercises install, upgrade and rollback against the pinned browser release in a temporary project. Check the previous archive against its published digest. Refresh the prior revision for the next release. Install both candidate archives together in a React editor and verify the controls before publishing.
3. Inspect the new directory printed under `dist/`. List each archive with `tar -tzf` and check every path against `release.json`. Check the licence, both font notices, metadata, examples, public wording and file sizes. Inspect the rendered studies. Review the full changes and hosted checks before merging.
4. Repeat on the clean merge commit. Confirm each archive matches the reviewed candidate byte for byte and that the manifest records the merge commit. Tag that commit as `v` followed by the exact package version. Attach both tested tarballs, `SHA256SUMS` and `release.json` to a GitHub release. Mark candidates as prereleases. Link the matching tagged source and changelog.
5. Download the assets again. Compare every byte, verify the recorded revision against the tag and install the downloaded archives offline with cached dependencies. Confirm the matching source remains available. Do not replace a published archive in place.

The rehearsal never creates a tag or publishes a package. A passing run establishes the archive and consumer contract for the recorded revision. Review the [known gaps](../CHANGELOG.md#limits) before adopting a candidate.
