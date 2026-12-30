# From the print to your editor

Open [Precision input](../../showcase/index.html#precision) locally. Set zoom to 125 and press Enter. Type 250 and press Enter again. The field keeps the invalid draft, the description gives the limits and the print stays at 125%. Press Escape to return to 125. Switch to French or Arabic and repeat the edit.

Open **View markup** under the print. Each page explains the choice of control and a keyboard exercise. **Live markup** shows the current DOM. Its IDs, generated children and state belong to this particular print.

## Integrate a row

1. [Build and install the archive](../../package/README.md#try-the-preview) in a browser project that can bundle ES modules and CSS imports.
2. Open **Integration example** in the showcase. Copy the first block into the body of an empty page and the second into the page’s JavaScript module. Load the module after the markup. Keep the imports in order.
3. Set rotation to 12, then try 80. The output should stay at 12°. Press Escape. Tab back to the slider and check that its accessible name includes the unit.
4. Replace the example’s output with a preview of your document. Record one history entry in the commit callback. Translate messages, supply [regional input](localization.md) where needed and destroy the binding before removing the row.

The examples use English labels and messages. The host chooses the surrounding surface, command handlers and language. Buttons, switches and hints share one example. The [package guide](../../package/README.md) also covers standalone fields and row actions.

## Maintain the guide

Edit the fenced examples in the package guide, run `node tools/recipes.mjs` and commit the [generated copy](../../showcase/recipes.js) so it works offline. Keep the [usage notes](../../showcase/notes.js) together in all three languages. The [browser check](../../tests/consumer/recipes.mjs) opens each disclosure by keyboard, reads the displayed code and runs it against an installed archive. It resolves CSS imports to local stylesheets. Test the final bundler, translated copy and assistive technology in the host.
