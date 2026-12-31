import { useRef, type KeyboardEvent, type ReactNode } from "react";
import { Check } from "lucide-react";
import { Button } from "./commands.js";

export type PictureOption<Id> = {
  id: Id;
  label: string;
  description?: string;
  artwork?: ReactNode;
  selected?: boolean;
  disabled?: boolean;
};

// Use actual cell indices so a disabled option cannot shift the next column.
export function navigateChoices(event: KeyboardEvent<HTMLElement>, columns = 1) {
  if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const { currentTarget, target, key } = event;
  const forward = getComputedStyle(currentTarget).direction === "rtl" ? -1 : 1;
  const step = { ArrowRight: forward, ArrowLeft: -forward, ArrowDown: columns, ArrowUp: -columns,
    Home: 1, End: -1 }[key];
  if (!step || !(target instanceof HTMLButtonElement)) return;
  const cells = [...currentTarget.querySelectorAll<HTMLButtonElement>(":scope > button")];
  const index = cells.indexOf(target);
  if (index < 0) return;
  event.preventDefault();
  const last = cells.length - 1;
  let next = key === "Home" ? 0 : key === "End" ? last : index + step;
  if (next > last && key === "ArrowDown" && Math.floor(index / columns) < Math.floor(last / columns)) next = last;
  while (cells[next]?.disabled) next += step;
  cells[next]?.focus();
}

type Props<Id extends string | number> = {
  label: string;
  items: readonly PictureOption<Id>[];
  columns: number;
  className?: string;
  fallback?: ReactNode;
  preview?: (id: Id | undefined) => void;
  choose: (id: Id) => void;
};

export function PictureChoices<Id extends string | number>({
  label, items, columns, className = "", fallback, preview, choose,
}: Props<Id>) {
  const active = useRef<Id | undefined>(undefined);
  if (!Number.isInteger(columns) || columns < 1) throw RangeError("Expected a positive column count");
  return <div className={("at-pictures " + className).trim()} role="group" aria-label={label}
    style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
    onKeyDown={event => navigateChoices(event, columns)}>
    {items.map(({ id, label, description, selected, disabled, artwork }) => {
      function begin() {
        if (!preview || disabled || selected || active.current === id) return;
        active.current = id;
        preview(id);
      }
      function end() {
        if (active.current !== id) return;
        active.current = undefined;
        preview?.(undefined);
      }
      return <Button key={id} className="at-picture at-image-action" aria-label={label}
        aria-description={description || undefined} aria-pressed={!!selected} disabled={disabled}
        onPointerEnter={event => { if (event.pointerType === "mouse") begin(); }}
        onPointerLeave={end} onPointerCancel={end}
        onFocus={event => { if (event.currentTarget.matches(":focus-visible")) begin(); }} onBlur={end}
        onKeyDown={event => { if (event.key === "Escape" && active.current === id) { event.preventDefault(); end(); } }}
        onClick={() => choose(id)}>
        <span className="at-artwork" aria-hidden>{artwork ?? fallback}</span>
        <span className="at-caption">{label}{selected && <Check size={16} aria-hidden />}</span>
      </Button>;
    })}
  </div>;
}
