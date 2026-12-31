import type { FocusProps } from "./focus.js";
import type { ReactNode } from "react";
import { Switch } from "./inputs.js";
import { BarButton, glyph } from "./commands.js";
import type { LucideIcon } from "lucide-react";

export function Action({
  children,
  click,
  label,
  disclosure,
  media,
  primary,
  pressed,
  disabled,
}: {
  children: ReactNode;
  click: () => void;
  label?: string;
  disclosure?: { expanded: boolean; controls: string };
  media?: boolean;
  primary?: boolean;
  pressed?: boolean;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      className={media ? "at-button at-media" : primary ? "at-button at-primary" : "at-button at-quiet"}
      aria-pressed={pressed}
      aria-controls={disclosure?.controls}
      aria-expanded={disclosure?.expanded}
      title={disclosure && label}
      disabled={disabled}
      aria-label={label}
      onClick={click}
    >
      {children}
    </button>
  );
}

export function Icon({
  icon,
  label,
  click,
  disabled,
  pressed,
}: {
  icon: LucideIcon;
  label: string;
  click: () => void;
  disabled?: boolean;
  pressed?: boolean;
}) {
  const Symbol = glyph(icon);
  return (
    <BarButton label={label} title={label} pressed={pressed} onClick={click} disabled={disabled}>
      <Symbol size={18} />
    </BarButton>
  );
}

export function Toggle({
  label,
  checked,
  disabled,
  change,
  focusRef,
}: FocusProps & {
  label: string;
  checked: boolean;
  disabled?: boolean;
  change: (checked: boolean) => void;
}) {
  return (
    <Switch
      className="at-toggle"
      focusRef={focusRef}
      label={label}
      showLabel
      checked={checked}
      disabled={disabled}
      onChange={change}
    />
  );
}
