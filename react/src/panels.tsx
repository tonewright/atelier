import { useRef, type ReactNode, type Ref } from "react";
import { ChevronDown } from "lucide-react";

type Resize = {
  label: string;
  title?: string;
  min: number;
  max: number;
  width: number;
  onChange: (width: number) => void;
  onReset: () => void;
};

function Divider({ label, title, min, max, width, onChange, onReset }: Resize) {
  const drag = useRef<{ x: number; width: number; pointer: number } | null>(null);
  function resize(next: number) {
    onChange(Math.max(min, Math.min(max, Math.round(next))));
  }
  return <div className="at-divider" role="separator" aria-orientation="vertical"
    aria-label={label} title={title} aria-valuenow={width} aria-valuemin={min} aria-valuemax={max}
    tabIndex={0} onDoubleClick={onReset}
    onKeyDown={event => {
      const step = event.shiftKey ? 1 : 8;
      switch (event.key) {
        case "ArrowLeft": resize(width + step); break;
        case "ArrowRight": resize(width - step); break;
        case "Home": resize(min); break;
        case "End": resize(max); break;
        case "Enter": onReset(); break;
        default: return;
      }
      event.preventDefault();
    }}
    onPointerDown={event => {
      if (event.button !== 0 || drag.current) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      drag.current = { pointer: event.pointerId, x: event.clientX, width };
    }}
    onPointerMove={event => {
      const start = drag.current;
      if (start?.pointer === event.pointerId) resize(start.width + start.x - event.clientX);
    }}
    onLostPointerCapture={event => {
      if (drag.current?.pointer === event.pointerId) drag.current = null;
    }}
  />;
}

export function Panel({ head, top, children, foot, ref, className = "", resize, dock }: {
  head: { title: string };
  top?: ReactNode;
  foot?: ReactNode;
  children: ReactNode;
  ref?: Ref<HTMLElement>;
  className?: string;
  resize?: Resize;
  dock?: "end";
}) {
  return <section ref={ref} aria-label={head.title} className={("at-panel " + className).trim()}
    data-dock={dock} style={{ width: resize?.width }}>
    <div className="at-panel__head"><div role="heading" aria-level={2} className="at-panel__title">{head.title}</div></div>
    {top}
    <div className="at-panel__body">{children}</div>
    {foot}
    {resize && <Divider {...resize} />}
  </section>;
}

export function Scroller({ children, scrollerRef }: { children: ReactNode; scrollerRef?: Ref<HTMLDivElement> }) {
  return <div className="at-scroller" ref={scrollerRef}>{children}</div>;
}

export function PanelGroup({ title, count, children }: { title: string; count?: string; children: ReactNode }) {
  return <details className="at-panel-group" open>
    <summary><ChevronDown size={14} strokeWidth={1.5} aria-hidden />{title}<span className="at-count">{count}</span></summary>
    {children}
  </details>;
}

export function PanelItem({ leading, label, selected, meta, onSelect }: {
  leading?: ReactNode;
  label: string;
  selected?: boolean;
  meta?: ReactNode;
  onSelect: () => void;
}) {
  return <button type="button" className="at-panel-item" aria-pressed={selected} onClick={onSelect}>
    {leading}<span>{label}</span>{meta != null && <span className="at-count">{meta}</span>}
  </button>;
}

export function SettingList({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={("at-settings " + className).trim()}>{children}</div>;
}

export function Setting({ label, hint, control, stack }: {
  label: string;
  hint?: ReactNode;
  control: ReactNode;
  stack?: boolean;
}) {
  return <div className="at-setting" data-stack={stack || undefined}>
    <div className="at-setting__copy">{label}{hint && <div>{hint}</div>}</div>
    <div className="at-setting__control">{control}</div>
  </div>;
}

export function Empty({ title, body, role = "status" }: {
  title: string;
  body?: ReactNode;
  role?: "status" | "alert";
}) {
  return <div className="at-empty" role={role}><strong>{title}</strong>{body}</div>;
}

export function Skeleton({ width, height = "1em" }: { width?: string | number; height?: string | number }) {
  return <span aria-hidden className="at-skeleton" style={{ width, height }} />;
}
