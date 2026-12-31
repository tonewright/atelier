import { useControlFocus, type FocusProps } from "./focus.js";
import type { ReactNode } from "react";
import { Check, ChevronDown } from "lucide-react";
import {
  Button, Label, ListBox, ListBoxItem, Popover, Radio as Option, RadioGroup as Group,
  Select as Picker, SelectValue, Slider as Range, SliderOutput, SliderThumb, SliderTrack,
  Switch as Toggle,
} from "react-aria-components";

export function Switch({ label, checked, onChange, disabled, showLabel, className, focusRef }: FocusProps & {
  label: string;
  checked: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean;
  showLabel?: boolean;
  className?: string;
}) {
  const inputRef = useControlFocus<HTMLInputElement>(focusRef);
  return <Toggle inputRef={inputRef} className={className ?? "at-switch-control"} aria-label={label}
    isSelected={checked} isDisabled={disabled} onChange={onChange}>
    {showLabel && label}<span className="at-toggle-track" aria-hidden />
  </Toggle>;
}

type ChoiceProps<T extends string = string> = { ariaLabel: string; value: T; onChange: (value: T) => void };

export function RadioGroup({ ariaLabel, value, onChange, children }: ChoiceProps & { children: ReactNode }) {
  return <Group className="at-radios" aria-label={ariaLabel} value={value} onChange={onChange}>
    {children}
  </Group>;
}

export function Radio({ value, disabled, children }: { value: string; disabled?: boolean; children: ReactNode }) {
  return <Option className="at-radio" value={value} isDisabled={disabled}>{children}</Option>;
}

export function Select<T extends string>({ ariaLabel, value, onChange, options, disabled, focusRef }: ChoiceProps<T> & FocusProps & {
  options: readonly { label: string; value: T }[];
  disabled?: boolean;
}) {
  const trigger = useControlFocus<HTMLButtonElement>(focusRef);
  return <Picker className="at-picker" aria-label={ariaLabel} isDisabled={disabled}
    value={value} onChange={key => {
      const match = options.find(item => item.value === key);
      if (match && match.value !== value) onChange(match.value);
    }}>
    <Button ref={trigger} className="at-menu-button">
      <SelectValue /><ChevronDown size={15} strokeWidth={1.5} aria-hidden />
    </Button>
    <Popover className="at-flyout at-picker-list" offset={6}>
      <ListBox>
        {options.map(item => <ListBoxItem className="at-entry" key={item.value} id={item.value} textValue={item.label}>
          {({ isSelected }) => <>{item.label}{isSelected && <Check size={16} aria-hidden />}</>}
        </ListBoxItem>)}
      </ListBox>
    </Popover>
  </Picker>;
}

type RangeProps = FocusProps & ({ label: ReactNode; hideLabel?: false } | { label: string; hideLabel: true }) & {
  value: number;
  onChange: (value: number) => void;
  onChangeEnd?: (value: number) => void;
  format?: (value: number) => string;
  min?: number;
  max?: number;
  step?: number;
  inline?: boolean;
  width?: number | "fill";
  className?: string;
  disabled?: boolean;
};

export function Slider({ label, value, onChange, onChangeEnd, min = 0, max = 100, step = 1,
  format, hideLabel, inline, width, className = "", disabled, focusRef }: RangeProps) {
  const inputRef = useControlFocus<HTMLInputElement>(focusRef);
  const name = inline ? "at-slider at-slider--inline" : "at-slider";
  return <Range className={(name + " " + className).trim()} minValue={min} maxValue={max}
    style={width === "fill" ? { flex: 1 } : { width }}
    value={value} step={step} onChange={onChange} onChangeEnd={onChangeEnd} isDisabled={disabled}
    aria-label={hideLabel ? label : undefined}>
    <div className="at-slider__head">
      {!hideLabel && <Label>{label}</Label>}
      <SliderOutput>{({ state }) => format ? format(state.values[0]) : state.getThumbValueLabel(0)}</SliderOutput>
    </div>
    <SliderTrack className="at-slider__track">
      {({ state }) => <>
        <span style={{ width: state.getThumbPercent(0) * 100 + "%" }} />
        <SliderThumb inputRef={inputRef} className="at-slider__thumb" aria-valuetext={format?.(value)} />
      </>}
    </SliderTrack>
  </Range>;
}
