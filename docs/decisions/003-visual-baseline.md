# 003. Preserve visual fidelity during a refactor

**Standing** Review protocol for workspace changes.

## Decision

An application owns the reference images for its supported views. Every existing view must retain its appearance when code moves, design tokens replace literals or a control changes its implementation. Use the same document, renderer and state on both sides. A difference in one view cannot cancel out a difference in another.

A change intended to improve the design deserves a separate comparison. State the task it improves, show the cost elsewhere and obtain explicit design approval before replacing any reference. Keep the existing reference available throughout review.

## Review a control redesign

Show the proposed control in a working inspector at the intended width, using the distributed styles and behaviour. Name the problem and compare the same task before and after. Keep the existing type, spacing and framing unless one of them is the subject of the proposal.

Capture the resting state, an active edit and recovery. Identify which regions should change in each state, then inspect the full images for differences elsewhere. Check focus separately after cancellation. A match with the original controls establishes the baseline. Only the run with the replacement in place exercises the proposal.

## Compare a change

1. List the views and states the change can affect. Include a selected item, changing digits, a long label and a comparison with two versions of the same subject.
2. Capture the original at the intended viewport, zoom, device scale and locale. Record the browser, operating system, fonts and graphics backend. Wait for fonts, scene loading and transitions. Keep the pointer still for resting views. Test hover and keyboard focus separately.
3. Render the proposed version under the same conditions. Preserve framing, time, selection and artwork. Use identical filenames in two separate directories.
4. Compare the complete images. Do not mask regions, crop the artwork, rescale or tolerate small colour changes.

```sh
node tools/check-views.mjs .local/reference .local/candidate
```

The [checker](../../tools/check-views.mjs) compares the bytes of every PNG and SVG directly inside the two directories. Empty sets, missing views, additional views and changed files fail. It never writes to either directory. A different encoder can change bytes while producing identical pixels. Investigate such a failure by comparing the decoded RGBA values at the original size. Record the count and bounds of changed pixels, the largest channel difference and the cause. Reproduce the original encoding before accepting the automated check.

Use material cleared for publication in shared reports. The [fold example](../../examples/fold/index.html) provides a reproducible input for Edit and Compare. A fold comparison covers only those states. Each adopting application must check its own complete set of views.

See the [automated comparison](../studies/quality.md) for the current scenes, reference and rendering settings.

## Scope of the evidence

Image identity covers appearance in the captured state. Separately test interrupted input, keyboard access, delayed results, errors and recovery using the [evaluation protocol](../evaluation.md). Establish additional references for other display sizes, scripts and accessibility settings. Document missing coverage explicitly.
