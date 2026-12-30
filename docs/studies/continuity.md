# Hold the frame

![The reference fold points 30 degrees from vertical. The editable fold points 38 degrees from vertical.](continuity.svg)

**Question.** Can a person tell what changed without reconstructing the previous view from memory?

## Read the drawing

The hollow circle is the selected pivot. The dashed vertical gives both panes the same origin for the angle. A solid point marks the end of the guide. The reference stays on the left. The right-hand label names the working copy even if colour is unavailable.

The two guide lengths are equal. Their directions differ by eight degrees. The surrounding threads are a procedural illustration. Their shape does not model a cloth simulation.

The display type gives the reading prominence. The names use a quieter sans. Gold marks the working measurement and blue identifies the baseline. These are exploratory uses of the [Tonewright palette](https://github.com/tonewright/lumen/blob/main/styles/tokens.css). Neither colour carries the distinction alone.

## Try to break it

1. Cover the two numbers. Can you tell which end moved? If the change is hard to locate, try an optional mark at the previous endpoint.
2. Read at a narrow width. Which disappears first, the pane label or the direction of the guide? Try a single view with an explicit reference toggle.
3. Imagine the new image arrives late. Where could you say **Showing 30°, waiting for 38°** without covering the pivot?
4. Imagine the second view has a different camera. Decide whether to restore a shared view or label the cameras as independent before comparing.

## Try the interaction

Open the [fold example](../../examples/fold/index.html) locally to edit, compare, cancel and retry. The [walkthrough](../foundations.md#try-the-edit) lists the expected results.

## The next experiment

Compare the existing paired view with a single view that offers a hold action and a persistent toggle. Use identical input data. Ask someone to find the difference, explain the reference, return to editing and undo once. Record wrong-side edits and lost framing before asking which design they prefer.

For a concrete alternative, try keeping the angle text fixed while removing the radial guide. If this improves recognition on a busy surface, the guide should be optional.

## Reproduce

Run `node tools/plates.mjs` from the repository root with Node.js 22.18 or later. The [drawing source](../../tools/plates.mjs) writes this study and the [cover](atelier.svg). SVG text uses local serif and sans fallbacks, so glyphs vary by platform. The geometry and text content are independent of installed fonts.

See the [evaluation protocol](../evaluation.md) for the broader trials.
