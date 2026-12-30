# Selection · Keep the edit target in sight

**A7.2c study.** An artist is adjusting the stars in a landscape. To judge their brightness, the artist hides the birds, checks the grid and returns to the stars. Which layer will the next change affect?

![Stars selected in Layers with a separate visibility button for each layer and three opacity settings beside the print](selection.png)

## Try the edit

Open [Collection](../../showcase/index.html#collection) from a checkout.

1. Choose **50%** for Stars. Focus the search field and press Down twice to browse to Birds. The ring moves to Birds. The check mark and opacity label stay with Stars.
2. Press Tab, then Space. The eye hides the birds. Stars should still be selected at 50%. Shift+Tab returns to the Birds label. Press Enter to select it. Opacity is unavailable while the layer is hidden.
3. Show Birds and give it 25% opacity. Filter to **Print** and search for `grid`. The empty list keeps Birds as the target. Choose **Reveal selected**. The query clears, Print stays active and focus returns to Birds.
4. Switch to French or Arabic. The selected ID and group survive translation. A search keeps the original text so a term in the previous language may yield no matches. Reveal selected can recover the target.
5. In **Buttons**, save the SVG. Visible print layers retain their opacity. The viewing grid stays out of the file. In [Colour](../../showcase/index.html#colour), switch between Hex and RGB below the ink editor. Only the notation changes.

## Choose a control

| Task | Control | Interaction |
| --- | --- | --- |
| Find and return to a named item | Searchable collection | Filtering changes the visible set. Enter in search selects the first match. Down browses it. |
| Change a neighbouring item without selecting it | Optional row action | Each label and its action are separate buttons. Give the action a name that includes the item. |
| Compare a few short, mutually exclusive choices | Segmented radio group | Arrow keys change the checked choice immediately. Tab leaves the group. Use separate groups for independent settings. |
| Choose from a longer list in a small space | Native select | The browser owns navigation and dismissal. The group filter and language menu use the same style. |

For a few layers, the [Switches](../../showcase/index.html#switches) page is a shorter route to visibility alone. Use a collection when people need a named edit target. See the [editing pilot](pilot.md) for a list of 180 items without row actions.

## Keyboard and ownership

Up, Down, Home and End browse the visible rows. Enter or Space on a label selects it. Tab moves from the browsed label to its action, then leaves the list. Shift+Tab reverses that path. Vertical navigation from an action prefers the same column and falls back to the label when the destination action is disabled. A list without actions has one Tab stop among its items.

The [binding](../../controls/collection.js) owns focus, rendering and filtering. The host supplies stable item IDs, labels, groups, a valid selected ID and localized messages. It owns the effect of selection and any action, including its enabled and pressed states. When the selection is filtered out, keep the target visible in the inspector. Reveal removes only filters that exclude it.

The [package recipe](../../package/README.md#add-an-independent-row-action) shows how to attach a button and release its listeners. The [selection styles](../../controls/selection.css) keep radio inputs and selects native. Browsers with customizable selects show the dark menu, gold check and keyboard ring. Others use their system picker.

## Evidence and limits

With the [Chrome setup](visuals.md#reproduce-the-checks), run `node tools/check-selection.mjs --preview` for [the editing sequence](../../tools/check-selection.mjs) and `.local/selection.png`. The [action check](../../tools/check-actions.mjs) covers the open picker, Escape and layout. The [installed package check](../../tests/consumer/browser.mjs) covers disabled actions and teardown.

Chrome on Windows exercised keyboard, pointer, emulated taps, forced colours, 200% root text, English, French and right-to-left Arabic. Other engines, physical devices, screen readers and native speaker review remain open. Observe whether people can distinguish the focused row from the selected layer before adding more row actions.
