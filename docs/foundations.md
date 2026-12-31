# Atelier foundations

A character editor has two kinds of reading. At a distance the artist reads a silhouette. Up close they read the difference between 410 ms and 415 ms. The workspace has to let the eye travel between those tasks without losing either one.

The [founding principles](../DESIGN.md) explain the trade-offs. [Decision 003](decisions/003-visual-baseline.md) explains how to compare revisions. The measurements below describe the desktop layout in the [workspace pattern](../patterns/workspace/workspace.css).

## Compose around the subject

At 1440 × 906 the top and bottom bars are each 68 px tall. The central field gets the remaining 770 px. Within it the subject can extend behind the side regions. Name and chapters sit on the left, selected properties on the right. The rails share the ground with the subject. Adding an opaque card around each group would break that continuous field.

| Landmark | Rule in the desktop reference | Reason |
| --- | --- | --- |
| Outer inset | 4.35 vw, bounded by 30 and 90 px | Align the name, controls and transport to the same edge |
| Chapter rail | 26% wide with navigation up to 212 px | Give the name room beyond the width of the active row |
| Inspector | 21.2 vw, bounded by 265 and 383 px | Keep long sliders usable while protecting the silhouette |
| Stage | 15% inset on each side, orbit centred at 50% across and 46% down | Centre the subject independently of label lengths |
| Motion | Reserve 19 vh for the response plot, bounded by 146 and 213 px. Reduce orbit opacity from 0.5 to 0.17 | Let the joint guide and plot carry the evidence |
| Comparison | 21% left and 26% right insets, 5 px gap, no orbit | Let two equal views read as a pair while the inspector lists differences |

Keep fractional values through layout. The [stylesheet](../patterns/workspace/workspace.css) holds the exact clamps, tracking, margins and shorter-window exceptions. The 860 px minimum width describes the current study. Narrower workspaces still need a separate design.

## Assign type by reading task

| Task | Reference treatment |
| --- | --- |
| Recognise the work | Newsreader italic 400, 5.04 vw bounded by 41 and 94 px, tracking −0.055 em. Comparison uses 3.65 vw bounded by 34 and 65 px. |
| Locate the active tool | Upright Newsreader 400, 3 vw bounded by 34 and 54 px, tracking −0.04 em. |
| Read a prominent quantity | Upright Newsreader with tabular figures, a smaller unit and a shared baseline. Use 6.7 vw for the count and 3.8 vw for displacement, subject to the stylesheet bounds. |
| Operate the editor | IBM Plex Sans, 16 px base, 18 px chapter names, 14–15 px supporting text. Reserve spaced 12 px capitals for short context labels. |

Keep `face.workspace` distinct from `face.label`. Both start with IBM Plex Sans. The workspace inherits the browser's fallback for missing glyphs. A fallback change can alter the width of a value pair such as “30° → 38°”. Inputs have their own fallback stack. Test the actual string, including punctuation, before substituting a family.

The bundled WOFF2 assets are the Latin variable subsets from [Newsreader 6.0.2](https://www.npmjs.com/package/@fontsource-variable/newsreader/v/6.0.2) and [IBM Plex Sans 6.0.1](https://www.npmjs.com/package/@fontsource-variable/ibm-plex-sans/v/6.0.1). Keep the [Newsreader](../foundations/fonts/Newsreader-OFL.txt) and [Plex](../foundations/fonts/Plex-OFL.txt) notices with them. Other scripts require separate coverage and shaping checks.

## Workspace preferences

Set `data-at-theme` on the document element to `blue`, `graphite`, `umber` or `onyx`.
The document owns the choice so controls mounted outside the editor inherit the same
roles. Omitting the attribute preserves the original foundations. A preview can use
the attribute on a child to sample its own surface, text, selection and stage roles.
Use `background: var(--stage-background)` for the workspace behind transparent artwork.
Keep material colours, lighting, exported images and semantic status colours independent.

The [theme definitions](../foundations/themes.json) supply the same roles for each
palette. Run the role exporter after editing them. The host chooses the initial theme,
translates its names and decides whether to remember it.

Use Newsreader for titles and prominent quantities, IBM Plex Sans for controls and regular spacing by default. Keep the inspector open to the artwork unless the system requests reduced transparency or the artist chooses a solid surface.

The [workspace preferences](../patterns/workspace/preferences.css) work independently on the document root. Omit both attributes for the defaults.

- `data-density="compact"` reduces chapter and choice row heights and group spacing. It keeps the font pairing.
- `data-surface="solid"` gives the inspector an opaque backing without moving its controls. In automatic mode the workspace follows `prefers-reduced-transparency` where supported.

Try either option in [Lunaria](studies/visuals.md). A host decides how to remember the choice.

## Light, ink and interaction

The field starts at `#0a0b0f`. A radial wash mixes 35% `stage.haze` into `surface.panel` at the centre, passes through `stage.falloff` at 46% and returns to the panel at 73%. Thin rules use white at 12% over the local ground. A flattened grey line changes with respect to the image underneath it.

The orbit and the selected chapter both use `#d9c08a`. They have separate roles. The orbit stays behind the work and ignores input. The chapter adds a filled row and a mark. Keyboard focus in the ribbon uses a light blue edge with a dark surround. Error text explains which value survived. Each signal must remain understandable when colour alone is ambiguous.

### Contrast on solid surfaces

Ratios below use [WCAG relative luminance](https://www.w3.org/TR/WCAG22/#dfn-relative-luminance) for the exported sRGB pairs, rounded only for display. The [tests](../tests/roles.test.mjs) use the unrounded values, with floors of 4.5 for ordinary text and 3 for meaningful edges.

| Foreground | Canvas | Panel | Hover |
| --- | ---: | ---: | ---: |
| Main text | 16.93 | 15.41 | 13.01 |
| Quiet text | 8.85 | 8.06 | 6.80 |
| Selection | 11.11 | 10.11 | 8.53 |
| Focus | 13.18 | 12.00 | 10.13 |
| Failure | 9.77 | 8.89 | 7.50 |
| Control border | 4.78 | 4.35 | 3.67 |

These calculations cover solid pairs only. Check actual composited pixels around text, handles and focus rings over bright artwork, shadows and the gradient. A line used only for grouping cannot stand in for a control boundary.

## Change a role

Edit [roles.tokens.json](../foundations/roles.tokens.json) and run `node tools/roles.mjs`. Inspect the resulting [CSS](../foundations/roles.css). Run `node tools/check.mjs` before review. The [exporter](../tools/roles.mjs) implements a small subset of the [Design Tokens Format Module 2025.10](https://www.designtokens.org/tr/2025.10/format/) with two levels of names, explicit types and whole-value aliases. It accepts opaque sRGB, px or rem dimensions and font lists. It rejects missing references, cycles and type changes. The exporter emits semantic roles only. The example owns the colours of the ribbon itself.

Use semantic roles for decisions that can change independently. Leave the geometry of a specific chapter in its stylesheet. The ribbon's `size` and `space` groups are experimental. Keep these experimental sizes separate from the desktop pattern’s own layout rules.

## Try the edit

Open [examples/fold/index.html](../examples/fold/index.html) locally. All controls and fonts work offline. The reference is 30°. The working copy starts one accepted edit ahead at 38°.

1. Choose Compare. Drag the lower-right part of the working ribbon or use the slider. Escape during a drag must preserve the prior angle even if the pointer keeps moving. Release a new drag and undo it once.
2. Enter 59°, then increment to 60° with an arrow key. Choose **Reject next edit** and step once. The picture should return to 60°. Retry should apply 61°.
3. Choose **Wait 2 seconds**, change the value and cancel. Choose **Immediate** and apply another value. The late result must leave the newer edit intact.
4. Switch between the paired faces, Plex alone and the system fallback. Try the long title, compact spacing, light ribbon and hidden dial. Inspect the sign, unit, reference, focus and error at enlarged text sizes.

The study host owns the bounds and history. A pending edit keeps the confirmed drawing and identifies both angles. Each completion belongs to one request. A newer preview or cancellation invalidates older replies. The [edit tests](../tests/edit.test.mjs) cover this model. Real preview latency, document replacement, pen input, assistive technology and editing in a production host remain open [evaluation tasks](evaluation.md).
