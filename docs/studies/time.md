# Time and comparison

**A7.2f study.** The sun reaches the same destination in two seconds. Does it move too early? Stop at the same instant in each version and look at the space between the sun and the peak.

![Working version at frame 36. The sun has moved 31 pixels to the right and the curve rises quickly.](time.png)

## Try the edit

Open [Time](../../showcase/index.html#time) in the showcase.

1. Zoom in once. At frame 36, **Early** reads +31 px. Choose **Compare**. The **Even** reference reads −40 px. The zoom stays at 125% and the playhead stays 0.6 seconds into the shot.
2. Press Escape. Choose **Set reference** to keep Early, then change Motion to **Late**. The reading changes to −95 px.
3. Choose **Play** and then **Compare**. Playback pauses. Choose **Play** again to resume the working version at that frame. At the end, Play starts from zero.
4. Click the curve to seek. Try the step buttons, or focus the curve and use Left, Right, Home and End. Hold B for a temporary comparison. Release B to return.

![Even reference at frame 36. The sun has moved 40 pixels to the left and the curve is a straight line.](reference.png)

## Keep the comparison fair

The [showcase](../../showcase/motion.js) keeps the frame, zoom and print settings separate from timing. Each curve covers frames 0 through 120 at 60 frames per second. The vertical scale always runs from −100 to +100 pixels relative to the print's sun offset. Leaving Time pauses playback and clears comparison. Returning restores the frame and timing choices. Saving the print elsewhere in the showcase uses the static offset.

The [timeline](../../controls/time.js) uses elapsed time so a delayed update can skip intermediate frames. Seeking pauses playback. A user can tap the track or step without dragging. The native slider exposes the frame and signed displacement. Steps update a separate status. Playback keeps that status quiet. The comparison button has a stable name and pressed state. Losing window focus pauses playback and ends a temporary comparison.

The host decides when to capture a reference and what to show on return. See the [package recipe](../../package/README.md#compare-at-a-frame) for setup and teardown. A simple range takes less space when the shape of the curve adds no information. A long recording or several synchronized tracks would need a way to narrow the time window. This study covers one short trace.

## Check the result

With the [Chrome setup](visuals.md#reproduce-the-checks), run `node tools/check-time.mjs --preview` for the [interaction check](../../tools/check-time.mjs) and both captures. The [clock tests](../../tests/transport.test.mjs) exercise delayed callbacks, interruption, endpoints and invalid samples. The [installed package check](../../tests/consumer/browser.mjs) covers a second frame rate, external seeks, translated labels, text entry and removing an active binding.

Chrome on Windows exercised keyboard, pointer, emulated taps, forced colours and enlarged text. English, French and Arabic use localized readings. Time progresses left to right in all three views. Playback starts only on request. See the [accessibility study](accessibility.md) for the Firefox comparison and an open question about how Chrome exposes the frame reading. Screen reader announcements, physical touch and pen and native speaker review remain open.
