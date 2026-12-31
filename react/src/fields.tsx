import type { ComponentPropsWithoutRef, Ref } from "react";
import { glyph } from "./commands.js";
import { Search } from "lucide-react";

const Find = glyph(Search);

type SearchField = {
  field?: Ref<HTMLInputElement>;
  escape?: "clear" | "dialog";
  label: string;
  title?: string;
  value: string;
  search: (term: string) => void;
  enter: () => void;
};

export function FindField({ field, label, title, value, search, enter, escape }: SearchField) {
  return (
    <label className="at-field">
      <Find />
      <input
        ref={field}
        type="search"
        placeholder={label}
        title={title}
        aria-label={label}
        value={value}
        onChange={(e) => search(e.target.value)}
        onKeyDown={(e) => {
          if (e.nativeEvent.isComposing) return;
          if (e.key === "Escape" && escape !== "dialog") {
            e.preventDefault();
            search("");
            e.currentTarget.blur();
          }
          if (e.key === "Enter") {
            e.preventDefault();
            enter();
          }
        }}
      />
    </label>
  );
}

export function DecimalField({
  label,
  name,
  initial,
  disabled,
  invalid,
  cancel,
  accept,
}: {
  label: string;
  name?: string;
  initial: string;
  disabled: boolean;
  invalid: boolean;
  cancel: () => void;
  accept?: (text: string) => void;
}) {
  return (
    <label className="at-field">
      <input
        type="text"
        aria-label={label}
        name={name}
        autoFocus
        defaultValue={initial}
        onFocus={(e) => e.target.select()}
        onKeyDown={(e) => {
          if (e.nativeEvent.isComposing) return;
          if (e.key === "Escape") {
            e.stopPropagation();
            cancel();
          } else if (e.key === "Enter" && accept) {
            e.preventDefault();
            e.stopPropagation();
            accept(e.currentTarget.value);
          }
        }}
        inputMode="decimal"
        aria-invalid={invalid}
        disabled={disabled}
      />
    </label>
  );
}

export function PropertyRow({
  selected,
  className = "",
  ...props
}: ComponentPropsWithoutRef<"div"> & {
  selected: boolean;
}) {
  return (
    <div {...props} className={("at-property-row " + className).trim()} data-lit={selected || undefined} />
  );
}
