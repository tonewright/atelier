import { useControlFocus, type FocusProps } from "./focus.js";
import { useContext, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Select } from "./inputs.js";
import { Check, ChevronDown, X, type LucideIcon } from "lucide-react";
import { Action, Icon } from "./actions.js";
import { FindField } from "./fields.js";
import { ControlMessages } from "./messages.js";

export function Segments<T extends string>({
  label,
  variant,
  items,
  active,
  change,
}: {
  label: string;
  variant?: "underline";
  items: readonly { id: T; label: string }[];
  active: T;
  change: (id: T) => void;
}) {
  const name = useId();
  return (
    <div className="at-segments" data-variant={variant} role="radiogroup" aria-label={label}>
      {items.map((item) => (
        <label key={item.id}>
          <input
            type="radio"
            name={name}
            value={item.id}
            checked={active === item.id}
            onChange={() => change(item.id)}
          />
          {item.label}
        </label>
      ))}
    </div>
  );
}

const shortList = 8;

export function Menu<T extends string>({
  ariaLabel,
  value,
  options,
  onChange,
}: {
  ariaLabel: string;
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  if (options.length <= shortList) {
    return <Select ariaLabel={ariaLabel} value={value} options={options} onChange={onChange} />;
  }
  return (
    <Choice
      label={ariaLabel}
      value={options.findIndex((item) => item.value === value)}
      options={options.map((item, id) => ({ id, name: item.label }))}
      change={(index) => onChange(options[index].value)}
    />
  );
}

// A native modal owns the top layer. A picker portalled to the document would open behind it.
export function DialogMenu<T extends string>({
  label,
  value,
  items,
  change,
}: {
  label: string;
  value: T;
  items: readonly { id: T; label: string }[];
  change: (value: T) => void;
}) {
  return (
    <select
      className="at-select"
      aria-label={label}
      value={value}
      onChange={(event) => {
        const next = items.find((item) => item.id === event.currentTarget.value);
        if (next) change(next.id);
      }}
    >
      {items.map((item) => (
        <option key={item.id} value={item.id}>
          {item.label}
        </option>
      ))}
    </select>
  );
}

export function Choice({
  value,
  options,
  disabled,
  change,
  searchLabel,
  searchOptions,
  label,
  focusRef,
}: FocusProps & {
  value: number;
  options: readonly { id: number; name: string }[];
  searchLabel?: string;
  searchOptions?: readonly { id: number; name: string }[];
  disabled?: boolean;
  change: (value: number) => void;
  label: string;
}) {
  const [open, show] = useState(false);
  const messages = useContext(ControlMessages);
  const searchable = !!searchLabel || options.length > shortList;
  const trigger = useControlFocus<HTMLButtonElement>(searchable ? focusRef : undefined);
  function close() {
    show(false);
    trigger.current?.focus();
  }
  // Beyond one short menu, offer type-to-filter and a stable selection marker.
  if (searchable) {
    const selected = options.find((item) => item.id === value)?.name;
    return (
      <>
        <button
          type="button"
          ref={trigger}
          className="at-button at-trigger"
          aria-label={label}
          aria-description={selected}
          aria-haspopup="dialog"
          disabled={disabled}
          aria-expanded={open}
          onClick={() => show(true)}
        >
          <span>{selected}</span>
          <ChevronDown size={16} />
        </button>
        {open && (
          <Modal title={label} close={close}>
            <ChoiceList
              dialog
              options={options}
              value={value}
              searchOptions={searchOptions}
              searchLabel={searchLabel ?? messages.findOption}
              change={(id) => {
                close();
                change(id);
              }}
            />
          </Modal>
        )}
      </>
    );
  }
  return (
    <Select
      focusRef={focusRef}
      disabled={disabled}
      ariaLabel={label}
      value={String(value)}
      options={options.map(({ id, name }) => ({ value: String(id), label: name }))}
      onChange={(key) => change(Number(key))}
    />
  );
}

export function Modal({ title, close, children, placement }: {
  title: string;
  close: () => void;
  children: ReactNode;
  placement?: "end";
}) {
  const messages = useContext(ControlMessages);
  const dialog = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const node = dialog.current!;
    if (placement === "end") node.setAttribute("closedby", "any");
    node.showModal();
    node.querySelector<HTMLInputElement>('input[type="search"]')?.focus();
    return () => {
      node.close();
      node.removeAttribute("closedby");
    };
  }, [placement]);
  return (
    <dialog className="at-dialog" role="dialog" aria-label={title} ref={dialog} onCancel={close}
      data-placement={placement}>
      <div className="at-dialog-heading">
        <strong>{title}</strong>
        <Icon label={messages.close} icon={X} click={close} />
      </div>
      {children}
    </dialog>
  );
}

type Option = { id: number; name: string };
export function ChoiceList({
  options,
  searchOptions,
  searchLabel,
  value,
  change,
  dialog,
  icon: Glyph,
}: {
  options: readonly Option[];
  searchOptions?: readonly Option[];
  searchLabel: string;
  value: number;
  change: (id: number) => void;
  dialog?: boolean;
  icon?: LucideIcon;
}) {
  const [query, search] = useState("");
  const messages = useContext(ControlMessages);
  const list = useRef<HTMLDivElement>(null);
  const term = query.trim().toLocaleLowerCase();
  const matches = term
    ? (searchOptions ?? options).filter(
        (item) => item.name.toLocaleLowerCase().includes(term) || (searchOptions && String(item.id) === term),
      )
    : options;
  useLayoutEffect(() => {
    list.current?.querySelector("[aria-pressed=true]")?.scrollIntoView({ block: "nearest" });
  }, [value, query]);
  return (
    <div
      className="at-search"
      onKeyDown={(event) => {
        if (event.nativeEvent.isComposing || !matches.length) return;
        const rows = Array.from(event.currentTarget.querySelectorAll("button"));
        const index = rows.indexOf(event.target as HTMLButtonElement);
        if (rows.length && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
          event.preventDefault();
          rows[Math.max(0, Math.min(rows.length - 1, index + (event.key === "ArrowDown" ? 1 : -1)))].focus();
        }
      }}
    >
      <FindField
        label={searchLabel}
        value={query}
        search={search}
        escape={dialog ? "dialog" : "clear"}
        enter={() => {
          if (matches.length) change(matches[0].id);
        }}
      />
      <div className="at-search-results" ref={list}>
        {!matches.length && <span role="status">{messages.noResults}</span>}
        {matches.map((item) => (
          <Action key={item.id} pressed={item.id === value} click={() => change(item.id)}>
            {Glyph && <Glyph size={16} aria-hidden />}
            {item.name}
            {item.id === value && <Check size={16} aria-hidden />}
          </Action>
        ))}
      </div>
    </div>
  );
}
