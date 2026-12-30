# Visual and interaction checks

Run `node tools/check-quality.mjs` from a checkout with Git history, tar and the [Chrome setup](visuals.md#reproduce-the-checks). The [runner](../../tools/check-quality.mjs) renders both the [reference revision](https://github.com/tonewright/atelier/commit/205688367a83904b0f99f6afb1c37fcba05dea75) and working tree offline. Each run keeps its own reference, candidate and report under `.local/`.

## What must match

The 21 captures cover six study scenes, a compact solid inspector with long labels, nine guide pages, hover, comparison, a precision preview, focus after recovery and Arabic entry. Both sides use one Chrome installation at 1440 × 906 CSS pixels, default zoom, scale 1, en-US and the bundled IBM Plex Sans and Newsreader faces. The Arabic fallback depends on the system. The runner waits for fonts, disables GPU acceleration and partial raster, hides the blinking caret and finishes transitions for captures.

Compare every file, including the stage. For an intentional change, follow the [design review protocol](../decisions/003-visual-baseline.md) and review all affected states. Pin a new immutable reference only after approval. Keep the old comparison available and document the reason for the revision. A different renderer can produce different bytes. Compare within a run.

The runner adds an outline in a separate pair of captures and blocks Escape after a successful recovery. It must detect both changes. [Archive checks](../../tests/inspection.test.mjs) send an extra filename through the same list check used before installation. They reject extra metadata in the manifest and optional chunks in documentation PNGs. Font identity and licence files have separate tests. Read the actual text and inspect images for personal information and redistribution rights before publication.

## Timing a preview

The runner alternates 125% and 175% zoom once per animation frame. It verifies the displayed reading and requests layout after each synthetic input. After ten warm-up frames it reports 60 samples in milliseconds. One run on Windows x64 build 26300 with Chrome 159.0.8154.113 gave these nearest-rank results.

| Measurement | Median | 95th percentile |
| --- | ---: | ---: |
| Input through synchronous layout | 1.5 | 1.7 |
| Interval between frame callbacks | 16.6 | 17.6 |

Repeat on the same machine and compare several runs before attributing a slowdown. Frame intervals include scheduling and display cadence. They do not measure physical input latency, GPU work in isolation or time to scanout. CI logs the results without imposing a machine-specific time limit on an edit.
