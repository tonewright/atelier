import { useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Button, ColourPicker, Menu, Panel, Popover, Slider, Switch,
} from "@tonewright/atelier-react";
import "@tonewright/atelier-react/styles.css";

function Editor() {
  const [width, resize] = useState(320);
  const [value, change] = useState(0);
  const [committed, commit] = useState(0);
  const [colour, paint] = useState("#aabbcc");
  const [saved, save] = useState(colour);
  const [layer, select] = useState("a");
  const [active, toggle] = useState(false);
  return <main className="atelier" data-workbench>
    <Panel head={{ title: "Ebene" }} dock="end" resize={{
      label: "Breite", min: 240, max: 400, width, onChange: resize, onReset: () => resize(320),
    }}>
      <Popover label="Datei" ariaLabel="Datei">
        {close => <Button onClick={close}>Zurück</Button>}
      </Popover>
      <Switch label="Sichtbar" checked={active} onChange={toggle} />
      <Menu ariaLabel="Seite" value={layer} onChange={select}
        options={[{ value: "a", label: "Vorne" }, { value: "b", label: "Hinten" }]} />
      <Slider label="Stärke" value={value} onChange={change} onChangeEnd={commit} />
      <ColourPicker label="Farbe" value={colour} onChange={paint}
        onChangeEnd={next => { paint(next); save(next); }} />
      <output id="saved">{saved} {committed} {layer}</output>
    </Panel>
  </main>;
}

createRoot(document.getElementById("root")).render(<Editor />);
