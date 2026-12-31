import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement as h } from "react";
import { renderToStaticMarkup as render } from "react-dom/server";
import {
  Choice,
  ChoiceList,
  CollectionPanel,
  ControlMessages,
  DecimalField,
  FrameTrack,
  Segments,
} from "@tonewright/atelier-react";

const change = () => assert.fail("Rendering must not send an edit");

test("independent radio groups keep separate names and controlled selection", () => {
  const group = h(Segments, {
    label: "Kanal",
    active: "r",
    change,
    items: [
      { id: "r", label: "Rot" },
      { id: "g", label: "Grün" },
    ],
  });
  const html = render(h("div", null, group, group));
  const names = Array.from(html.matchAll(/name="([^"]+)"/g), (match) => match[1]);
  assert.equal(names.length, 4);
  assert.equal(names[0], names[1]);
  assert.notEqual(names[1], names[2]);
  assert.equal(html.match(/checked=""/g).length, 2);
});

test("folding keeps children mounted and links the disclosure to the hidden list", () => {
  const html = render(
    h(
      CollectionPanel,
      {
        title: "Teile",
        count: "0",
        label: "Öffnen",
        open: false,
        onOpenChange: change,
      },
      "Inhalt",
    ),
  );
  const id = html.match(/aria-controls="([^"]+)"/)[1];
  assert.ok(html.includes('id="' + id + '"'));
  assert.match(html, /aria-expanded="false"/);
  assert.match(html, /hidden="">Inhalt/);
  assert.match(html, /<small>0<\/small>/);
});

test("long lists retain signed IDs and translated fallback text", () => {
  const options = Array.from({ length: 9 }, (_, i) => ({ id: i - 3, name: "Wert " + i }));
  const html = render(h(Choice, { options, label: "Liste", value: -2, change }));
  assert.match(html, /aria-description="Wert 1"/);
  assert.match(html, /aria-haspopup="dialog"/);
  const empty = render(
    h(
      ControlMessages,
      { value: { noResults: "Keine Treffer" } },
      h(ChoiceList, { options: [], searchLabel: "Suche", value: 0, change }),
    ),
  );
  assert.match(empty, /role="status">Keine Treffer/);
});

test("drafts preserve locale and a one-frame track has finite positioning", () => {
  const field = render(
    h(DecimalField, {
      name: "value",
      initial: "0,25",
      label: "Breite",
      disabled: false,
      invalid: true,
      cancel: change,
    }),
  );
  assert.match(field, /aria-invalid="true"/);
  assert.match(field, /value="0,25"/);
  const track = render(h(FrameTrack, { frame: 0, last: 0, label: "Zeit", text: "0 s", seek: change }));
  assert.match(track, /aria-valuetext="0 s"/);
  assert.doesNotMatch(track, /NaN|Infinity/);
});
