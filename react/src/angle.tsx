import { useId, useRef, useState, type PointerEvent } from "react";
import type { LucideIcon } from "lucide-react";
import { Button } from "./commands.js";
import { DecimalField } from "./fields.js";

const halfTurn = 180;
const radius = 112;
const ticks = Array.from({ length: 72 }, (_, i) => (
  <path key={i} d={`M0 -120v-${i % 9 === 0 ? 10 : i % 3 === 0 ? 6 : 3}`}
    transform={`rotate(${i * 5})`} opacity={i % 9 === 0 ? .85 : .46} />
));

type Props = {
  label: string;
  value: number;
  onChange: (degrees: number) => void;
  format: (degrees: number) => string;
  entryLabel: string;
  rangeError: string;
  numbers: { decimal: (value: number) => string; parse: (text: string) => number };
  icon?: LucideIcon;
};

// SVG coordinates stay in physical screen order, including in an RTL document.
function direction(event: PointerEvent<SVGCircleElement>) {
  const bounds = event.currentTarget.getBoundingClientRect();
  const x = event.clientX - bounds.left - bounds.width / 2;
  const y = event.clientY - bounds.top - bounds.height / 2;
  // Crossing the centre during a drag has no useful bearing.
  if (Math.hypot(x, y) < bounds.width / 8) return;
  return Math.round(Math.atan2(x, -y) * halfTurn / Math.PI);
}

/** Controlled whole degrees, zero at the top, clockwise positive. */
export function AngleDial({ label, value, onChange, format, entryLabel, rangeError, numbers, icon: Icon }: Props) {
  const slider = useRef<HTMLInputElement>(null);
  const drag = useRef<{ ring: SVGCircleElement; pointer: number; start: number } | null>(null);
  const [editing, edit] = useState(false);
  const [invalid, warn] = useState(false);
  const labelId = useId();

  function move(event: PointerEvent<SVGCircleElement>) {
    if (drag.current?.pointer !== event.pointerId) return;
    const next = direction(event);
    if (next !== undefined && next !== value) change(next);
  }
  function change(degrees: number) {
    // Rounding just left of the top can produce a visible minus sign on zero.
    onChange(degrees === 0 ? 0 : degrees);
  }
  function cancel() {
    const gesture = drag.current;
    if (!gesture) return;
    drag.current = null;
    if (gesture.ring.hasPointerCapture(gesture.pointer)) gesture.ring.releasePointerCapture(gesture.pointer);
    onChange(gesture.start);
  }
  function finish() {
    edit(false);
    slider.current?.focus({ preventScroll: true });
  }
  function accept(text: string) {
    const next = numbers.parse(text);
    if (!Number.isInteger(next) || Math.abs(next) > halfTurn) {
      warn(true);
      return;
    }
    change(next);
    finish();
  }

  return <div className="at-angle">
    <input ref={slider} type="range" dir="ltr" min={-halfTurn} max={halfTurn} value={value}
      aria-labelledby={labelId} aria-valuetext={format(value)}
      onChange={event => onChange(event.currentTarget.valueAsNumber)}
      onBlur={cancel}
      onKeyDown={event => {
        if (event.key === "Escape" && drag.current) {
          event.preventDefault();
          event.stopPropagation();
          cancel();
        }
      }} />
    <svg viewBox="-160 -143 320 286" aria-hidden="true" focusable="false">
      <circle r={radius} className="at-angle-track" strokeWidth="2" />
      <g stroke="currentColor">{ticks}</g>
      <circle r="93" className="at-angle-track" />
      <g stroke="var(--at-accent)">
        <circle r={radius} pathLength="360" strokeDasharray={`${Math.abs(value)} 360`} strokeWidth="3"
          transform={`scale(${value < 0 ? -1 : 1} 1) rotate(-90)`} />
        <path d="M0 -128v20" strokeWidth="2" />
      </g>
      <g className="at-angle-marks" textAnchor="middle" fill="currentColor">
        <text x="-148" y="5">{format(-90)}</text>
        <text x="146" y="5">{format(90)}</text>
      </g>
      <g transform={`rotate(${value}) translate(0 -${radius}) rotate(${-value})`}>
        <circle r={Icon ? 16 : 10} fill="var(--at-accent)" stroke="var(--at-bg)" strokeWidth="2.5" />
        {Icon && <Icon x="-10" y="-10" size={20} strokeWidth={1.6} color="var(--at-fg-on-accent)" />}
      </g>
      <circle r={radius} className="at-angle-ring" stroke="transparent" strokeWidth="48"
        onPointerDown={event => {
          if (drag.current || !event.isPrimary || event.button !== 0) return;
          event.preventDefault();
          slider.current?.focus({ preventScroll: true });
          event.currentTarget.setPointerCapture(event.pointerId);
          drag.current = { ring: event.currentTarget, pointer: event.pointerId, start: value };
          move(event);
        }}
        onPointerMove={move}
        onPointerUp={event => {
          if (drag.current?.pointer !== event.pointerId) return;
          move(event);
          drag.current = null;
        }}
        onLostPointerCapture={event => { if (drag.current?.pointer === event.pointerId) cancel(); }} />
    </svg>
    <div className="at-angle-centre">
      {editing ? <div onBlur={() => edit(false)} onInput={() => warn(false)}>
        <DecimalField label={entryLabel} initial={numbers.decimal(value)}
          invalid={invalid} disabled={false} cancel={finish} accept={accept} />
        {invalid && <span role="alert">{rangeError}</span>}
      </div> : <Button aria-label={entryLabel} title={entryLabel}
        onClick={() => { warn(false); edit(true); }}>{format(value)}</Button>}
      <span id={labelId}>{label}</span>
    </div>
  </div>;
}
