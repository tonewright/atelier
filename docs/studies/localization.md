# Localization · Keep the same edit

**A7.4 study.** The [showcase](../../showcase/index.html#precision) pairs English with US number formatting, French with France and Arabic with Egypt. These pairings are examples. An editor can choose its interface language and its number format independently.

## Try it

1. Set **Sun offset** to `-15.0`. Change the language to French and type `−25,0`. The sun and reflection move together. Enter `6,5` and press Enter. The field retains the draft and explains the five-pixel step. Escape restores −25.
2. Switch to Arabic. Type `−٦٥٫٠` and press Enter. Try `6٫5`. It must never become 65. Escape restores −65. On the slider press Left to move to −60 in the right-to-left layout.
3. In Collection, search for `الطيور`. Choose the result and change languages. The selection follows the layer ID. The query stays as typed. Reveal the selection to clear an incompatible filter.
4. Type `bad` in Hex and switch languages. The error changes language and the draft stays editable. Escape returns to the well. The colour code keeps its left-to-right order.
5. In Time, compare the half-second ticks in French and Arabic. Save the SVG from Buttons. Both sun translations should use `-60` in the file.

## What changes with the locale

| Responsibility | Behaviour |
| --- | --- |
| [Host](../../showcase/region.js) | Supplies complete readings, signs, units and messages. The three examples accept Latin digits and a decimal point. French also accepts a comma. Arabic also accepts Arabic-Indic digits and the Arabic decimal separator. Grouping and exponents are outside this small input grammar. |
| [Number entry](../../controls/numbers.js) | A native number field can discard a separator before validation. We observed Chrome interpreting `6٫5` as 65. With the optional [entry callbacks](../../package/README.md#localize-exact-entry), keep the complete text, parse it once per edit and validate the resulting number against a detached native field. Expose a spinbutton and preserve arrow stepping. |
| [Layers](../../controls/collection.js) | The host supplies the whole count, including zero, singular and dual forms. Search follows the query direction. Composition leaves the results in place until completion. |
| [Colour](../../controls/colour.js) and [time](../../controls/time.js) | The host can format degrees and the complete swatch reading. Hex, hue, the time axis and frame buttons stay left to right. The surrounding layout follows the document direction. |

## Coverage and limits

Run the [browser check](../../tools/check-localization.mjs) with the [browser setup](accessibility.md#reproduce-the-checks).

```sh
node tools/check-localization.mjs --preview
node tools/check-localization.mjs --firefox
```

Chrome 159 and Playwright Firefox 151 on Windows 11 exercised the three language settings with an English browser locale. The check covers keyboard navigation, accessible labels, rejection and recovery, synthetic composition, signed export and a long French command at 200% root text. The [consumer check](../../tests/consumer/browser.mjs) also exercises quarter steps, rejection and teardown using decimal commas. The [format tests](../../tests/region.test.mjs) check round trips for fractional readings.

The bundled fonts cover Latin. Chrome’s rendered font inspection on the Precision heading, description and offset hint showed Newsreader and IBM Plex Sans for English and French. On this Windows installation the Arabic heading used Times New Roman for Arabic glyphs and the body used Segoe UI. Fallback choices depend on installed fonts. Check shaping and wrapping on each platform.

Native speaker review, real input methods, spoken number order, mobile keyboards and other scripts remain open. The sample parser is specific to these readings. Use a parser suited to the host’s supported regions and precision.
