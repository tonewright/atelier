import { useState } from "react";
import {
  ColorArea, ColorField, ColorSlider, ColorSwatch, ColorThumb, Input,
  SliderTrack, parseColor, type Color,
} from "react-aria-components";

type Props = {
  label: string;
  value: string;
  onChange: (hex: string) => void;
  onChangeEnd: (hex: string) => void;
};

const hex = (color: Color) => color.toString("hex").toLowerCase();

export function ColourPicker({ label, value, onChange, onChangeEnd }: Props) {
  // A hex round trip drops the hue at zero saturation. Keep the precise gesture
  // until the host supplies a different value (including undo and reset).
  const [gesture, setGesture] = useState(() => parseColor(value).toFormat("hsb"));
  const color = hex(gesture) === value.toLowerCase() ? gesture : parseColor(value).toFormat("hsb");
  function preview(next: Color) {
    setGesture(next);
    onChange(hex(next));
  }
  function commit(next: Color) {
    onChangeEnd(hex(next));
  }
  return <div className="at-colourpicker" role="group" aria-label={label}>
    <ColorArea className="at-colourpicker__area" colorSpace="hsb" xChannel="saturation" yChannel="brightness"
      value={color} onChange={preview} onChangeEnd={commit} aria-label={label}>
      <ColorThumb />
    </ColorArea>
    <ColorSlider colorSpace="hsb" channel="hue" value={color} onChange={preview} onChangeEnd={commit}>
      <SliderTrack><ColorThumb /></SliderTrack>
    </ColorSlider>
    <div className="at-colourpicker__row">
      <ColorSwatch color={color} />
      <ColorField isRequired value={color} aria-label={label} onChange={next => {
        if (next && hex(next) !== hex(color)) commit(next);
      }}>
        <Input className="at-colourpicker__hex" />
      </ColorField>
    </div>
  </div>;
}
