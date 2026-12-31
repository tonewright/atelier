import { useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ToolBar, FrameTrack, Button, Choice, PictureChoices, useFocusTargets, ColourPicker, Menu, Panel, Popover, Slider, Switch,
  ThemeChoices, Modal, Segments, AngleDial,
} from "@tonewright/atelier-react";
import "@tonewright/atelier-react/styles.css";
import "@tonewright/atelier/time.css";

function Editor() {
  const [theme, setTheme] = useState("blue");
  const [open, show] = useState(false);
  const [section, setSection] = useState("colour");
  const fields = useFocusTargets();
  const [picked, pick] = useState(0);
  const [trial, preview] = useState();
  const [frame, seek] = useState(0);
  const [angle, rotate] = useState(0);
  const [width, resize] = useState(320);
  const [value, change] = useState(0);
  const [committed, commit] = useState(0);
  const [colour, paint] = useState("#aabbcc");
  const [saved, save] = useState(colour);
  const [layer, select] = useState("a");
  const [active, toggle] = useState(false);
  return <main className="atelier" data-workbench>
    <ToolBar label="Wiedergabe" variant="transport" className="preview">
      <Button icon variant="accent" aria-label="Anfang" onClick={() => seek(0)}>↤</Button>
      <Button onClick={() => seek(75)}>Ende</Button>
      <Menu ariaLabel="Tempo" value="1" options={[{ value: "1", label: "1×" }]} onChange={() => {}} />
      <FrameTrack frame={frame} last={75} label="Bild" text={frame + " von 75"} seek={seek}
        points={frame ? "0,40 320,0" : undefined} level={100 - frame * 100 / 75} />
    </ToolBar>
    <Panel head={{ title: "Ebene" }} dock="end" resize={{
      label: "Breite", min: 240, max: 400, width, onChange: resize, onReset: () => resize(320),
    }}>
      <Popover label="Datei" ariaLabel="Datei">
        {close => <div className="at-command-list"><Button onClick={close}>Zurück</Button></div>}
      </Popover>
      <Switch label="Sichtbar" checked={active} onChange={toggle} />
      <Menu ariaLabel="Seite" value={layer} onChange={select}
        options={[{ value: "a", label: "Vorne" }, { value: "b", label: "Hinten" }]} />
      <Slider focusRef={fields.target("gain")} label="Stärke" value={value} onChange={change} onChangeEnd={commit} />
      <ColourPicker label="Farbe" value={colour} onChange={paint}
        onChangeEnd={next => { paint(next); save(next); }} />
      <output id="saved">{saved} {committed} {layer}</output>
    </Panel>
    <div style={{ width: 300 }}>
      <Button onClick={() => show(true)}>Einstellungen</Button>
      {open && <Modal title="Einstellungen" placement="end" close={() => show(false)}>
        <Segments label="Bereich" variant="underline" active={section} change={setSection}
          items={[{ id: "colour", label: "Farben" }, { id: "keys", label: "Tastatur" }]} />
        {section === "colour" && <ThemeChoices label="Farbschema" active={theme}
          names={{ blue: "Blau", graphite: "Graphit", umber: "Umbra", onyx: "Onyx" }}
          change={id => { document.documentElement.dataset.atTheme = id; setTheme(id); }} />}
      </Modal>}
      <PictureChoices label="Papiere" columns={2} choose={pick} preview={preview} fallback="–"
        items={["Weiß", "Weiß", "Blau", "Gelb"].map((label, id) =>
          ({ id, label, disabled: id === 1, selected: picked === id }))} />
      <output id="trial">{trial ?? "–"}</output>
      <Choice label="Papier" focusRef={fields.target("paper")} value={0} change={() => {}}
        options={[{ id: 0, name: "Matt" }, { id: 1, name: "Glanz" }]} />
      <Choice label="Format" focusRef={fields.target("size")} value={0} change={() => {}}
        options={[{ id: 0, name: "A4" }]} searchLabel="Suchen" />
      <Switch disabled label="Verfügbar" focusRef={fields.target("off")} checked={false} onChange={() => {}} />
      {["gain", "paper", "size"].map(key =>
        <Button key={key} onClick={() => fields.focus("off") || fields.focus(key)}>{key}</Button>)}
    </div>
    <form style={{ width: "min(100%, 320px)" }} onSubmit={event => {
      event.preventDefault();
      throw Error("Editing an angle submitted the surrounding form");
    }}>
      <AngleDial label="Drehung" value={angle} onChange={rotate} format={n => n + "°"}
        entryLabel="Grad eingeben" rangeError="Ganze Zahl von −180 bis 180"
        numbers={{ decimal: String, parse: input => input.trim() ? Number(input.replace(",", ".")) : NaN }} />
    </form>
  </main>;
}

createRoot(document.getElementById("root")).render(<Editor />);
