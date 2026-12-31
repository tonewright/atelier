import assert from "node:assert/strict";
import { build } from "esbuild";
import { chromium } from "playwright-core";
import { parts } from "@tonewright/atelier-react/testing";
import { themes } from "@tonewright/atelier-react";
import { themes as palettes } from "../../tools/roles.mjs";
import { fileURLToPath } from "node:url";

const { outputFiles } = await build({
  // The dev dependency exercises the previous controls with the current palette.
  alias: { "@tonewright/atelier/roles.css": fileURLToPath(new URL("../../foundations/roles.css", import.meta.url)) },
  entryPoints: ["test/editor.jsx"], bundle: true, jsx: "automatic", outdir: "dist",
  write: false, loader: { ".woff2": "dataurl" },
});
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({ offline: true, locale: "de-DE", reducedMotion: "reduce" });
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.setContent('<html lang="de"><body><div id="root"></div></body></html>');
  const source = ext => outputFiles.find(file => file.path.endsWith(ext)).text;
  await page.addStyleTag({ content: source(".css") });
  await page.addScriptTag({ content: source(".js") });
  const control = (role, name) => page.getByRole(role, { name });
  const angle = control("slider", "Drehung");
  await angle.scrollIntoViewIfNeeded();
  await angle.press("End");
  assert.equal(await angle.inputValue(), "180");
  await angle.press("Home");
  await angle.press("ArrowRight");
  assert.equal(await angle.getAttribute("aria-valuetext"), "-179°");
  const typeAngle = control("button", "Grad eingeben");
  await typeAngle.click();
  const entry = control("textbox", "Grad eingeben");
  assert.deepEqual(await entry.evaluate(input => [...new FormData(input.form)]), []);
  await entry.fill("21");
  await entry.dispatchEvent("keydown", { key: "Enter", isComposing: true });
  assert.equal(await angle.inputValue(), "-179");
  for (const raw of ["", "181", "0,5"]) {
    await entry.fill(raw);
    await entry.press("Enter");
    assert.equal(await entry.getAttribute("aria-invalid"), "true");
    assert.equal(await angle.inputValue(), "-179");
  }
  await entry.press("Escape");
  assert.ok(await angle.evaluate(node => node === document.activeElement));
  await typeAngle.press("Space");
  await entry.fill("-42");
  await entry.press("Enter");
  assert.equal(await angle.inputValue(), "-42");
  const dial = await angle.boundingBox();
  const cx = dial.x + dial.width / 2, cy = dial.y + dial.height / 2;
  const radius = dial.height * 0.39;
  await page.mouse.click(cx + radius, cy);
  assert.equal(await angle.inputValue(), "90");
  await page.mouse.move(cx, cy - radius);
  await page.mouse.down();
  await page.mouse.move(cx - radius, cy);
  assert.equal(await angle.inputValue(), "-90");
  await page.keyboard.press("Escape");
  await page.mouse.move(cx, cy + radius);
  await page.mouse.up();
  assert.equal(await angle.inputValue(), "90");
  await page.mouse.move(cx - radius, cy);
  await page.mouse.down();
  await page.mouse.move(cx, cy - radius);
  await page.mouse.up();
  assert.equal(await angle.inputValue(), "0");
  await page.evaluate(() => scrollTo(0, 0));
  const track = control("slider", "Bild");
  assert.ok(await control("group", "Wiedergabe").isVisible());
  for (const button of [control("button", "Ende"), control("button", /Tempo/)]) {
    await button.hover();
    assert.deepEqual(await button.evaluate(el => {
      const style = getComputedStyle(el);
      return [style.paddingInlineStart, style.paddingInlineEnd];
    }), ["8px", "8px"]);
  }
  await control("button", /Tempo/).click();
  const picker = control("listbox", /Tempo/);
  assert.ok(await picker.isVisible());
  const popup = page.locator(parts.popover).filter({ has: picker });
  assert.equal(await popup.evaluate(el => getComputedStyle(el).borderRadius), "18px");
  await page.locator("main").evaluate(el => el.setAttribute("data-solid", ""));
  assert.equal(await popup.evaluate(el => getComputedStyle(el).backdropFilter), "none");
  await page.locator("main").evaluate(el => el.removeAttribute("data-solid"));
  await page.keyboard.press("Escape");
  const bounds = await track.boundingBox();
  assert.equal(bounds.height, 32);
  await track.press("End");
  assert.equal(await track.getAttribute("aria-valuetext"), "75 von 75");
  await track.press("ArrowLeft");
  assert.equal(await track.inputValue(), "74");
  await control("button", "Anfang").click();
  assert.equal(await track.inputValue(), "0");
  const width = control("separator", "Breite");
  await width.press("Shift+ArrowLeft");
  assert.equal(await width.getAttribute("aria-valuenow"), "321");
  await width.press("Home");
  assert.equal(await width.getAttribute("aria-valuenow"), "240");
  await width.dblclick();
  assert.equal(await width.getAttribute("aria-valuenow"), "320");
  const file = control("button", "Datei");
  await file.press("Enter");
  await control("button", "Zurück").click();
  await page.waitForFunction(() => document.activeElement?.textContent === "Datei");
  const visible = control("switch", "Sichtbar");
  await visible.press("Space");
  assert.ok(await visible.isChecked());
  await control("button", /Seite/).press("Enter");
  await control("option", "Hinten").click();
  const strength = control("slider", "Stärke");
  await strength.press("End");
  const saved = page.locator("#saved");
  assert.equal(await saved.textContent(), "#aabbcc 100 b");
  const area = await page.locator(parts.colourArea).boundingBox();
  await page.mouse.move(area.x + 20, area.y + 24);
  await page.mouse.down();
  await page.mouse.move(area.x + 80, area.y + 50, { steps: 4 });
  assert.equal(await saved.textContent(), "#aabbcc 100 b");
  await page.mouse.up();
  await page.waitForFunction(() => !document.querySelector("#saved").textContent.startsWith("#aabbcc"));
  const hex = page.locator(parts.colourText);
  await hex.fill("3366cc");
  await hex.press("Enter");
  assert.equal(await saved.textContent(), "#3366cc 100 b");
  const cards = control("group", "Papiere").getByRole("button");
  const trial = page.locator("#trial");
  assert.ok(await cards.nth(1).isDisabled());
  assert.equal(await cards.first().locator(parts.artwork).textContent(), "–");
  await cards.nth(2).hover();
  assert.equal(await trial.textContent(), "2");
  await control("button", "gain").hover();
  assert.equal(await trial.textContent(), "–");
  await cards.first().press("ArrowRight");
  assert.equal(await trial.textContent(), "2");
  await page.keyboard.press("Escape");
  assert.equal(await trial.textContent(), "–");
  await page.keyboard.press("End");
  assert.equal(await trial.textContent(), "3");
  await page.keyboard.press("Space");
  assert.equal(await cards.last().getAttribute("aria-pressed"), "true");
  for (const [key, role, name] of [["gain", "slider", "Stärke"], ["paper", "button", /Papier/], ["size", "button", "Format"]]) {
    await control("button", key).click();
    assert.ok(await control(role, name).evaluate(el => el === document.activeElement), key);
  }
  const settings = control("button", "Einstellungen");
  await settings.press("Enter");
  const sheet = control("dialog", "Einstellungen");
  assert.ok(await sheet.evaluate(el => el.getBoundingClientRect().left > innerWidth / 2));
  assert.equal(await sheet.evaluate(el => getComputedStyle(el, "::backdrop").backdropFilter), "none");
  const choices = control("group", "Farbschema");
  assert.deepEqual(themes, Object.keys(palettes));
  const samples = await choices.locator("[data-at-theme]").evaluateAll(nodes =>
    nodes.map(el => getComputedStyle(el).backgroundImage));
  assert.equal(new Set(samples).size, themes.length);
  assert.ok(!samples.includes("none"));
  await control("button", "Graphit").press("ArrowDown");
  await page.keyboard.press("Space");
  assert.equal(await control("button", "Onyx").getAttribute("aria-pressed"), "true");
  await control("radio", "Farben").press("ArrowRight");
  assert.equal(await choices.count(), 0);
  await page.keyboard.press("Escape");
  assert.ok(await settings.evaluate(el => document.activeElement === el));
  const accent = el => getComputedStyle(el).getPropertyValue("--at-accent").trim();
  for (const id of themes) {
    await page.evaluate(id => { document.documentElement.dataset.atTheme = id; }, id);
    await control("button", /Tempo/).click();
    assert.equal(await popup.evaluate(accent), palettes[id]["state-selection"]);
    assert.equal(await track.evaluate(accent), palettes[id]["state-selection"]);
    await page.keyboard.press("Escape");
  }
  await page.evaluate(() => { document.documentElement.dir = "rtl"; });
  await settings.click();
  assert.ok(await sheet.evaluate(el => el.getBoundingClientRect().right < innerWidth / 2));
  if (await sheet.evaluate(el => el.closedBy === "any")) {
    await page.mouse.click(1000, 100);
    await sheet.waitFor({ state: "hidden" });
    await settings.click();
  }
  await page.setViewportSize({ width: 340, height: 280 });
  assert.ok(await sheet.evaluate(el => {
    const rect = el.getBoundingClientRect();
    return rect.left >= 0 && rect.right <= innerWidth && rect.bottom <= innerHeight && el.scrollWidth <= el.clientWidth;
  }));
  await page.keyboard.press("Escape");
  await page.emulateMedia({ forcedColors: "active" });
  assert.equal(await cards.last().locator(parts.artwork).evaluate(el => getComputedStyle(el).outlineStyle), "solid");
  assert.deepEqual(errors, []);
  console.log("React focus, resizing, selection, slider and colour commit passed in Chrome.");
} finally {
  await browser.close();
}
