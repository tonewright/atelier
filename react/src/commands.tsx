import type { ComponentPropsWithRef, ReactNode } from "react";
import type { LucideIcon, LucideProps } from "lucide-react";
import { Button as Trigger, Dialog, DialogTrigger, Popover as Overlay } from "react-aria-components";

export function glyph(Icon: LucideIcon) {
  return function Glyph({ size = 16, ...props }: LucideProps) {
    return <Icon size={size} strokeWidth={1.5} aria-hidden focusable="false" {...props} />;
  };
}

type Style = {
  icon?: boolean;
  size?: "sm" | "md";
  variant?: "plain" | "accent" | "quiet-accent";
  className?: string;
};

export function buttonClass({ icon, size, variant, className }: Style = {}) {
  return ["at-command", icon && "at-command--icon", size === "sm" && "at-command--sm",
    variant && "at-command--" + variant, className].filter(Boolean).join(" ");
}

type Props = Omit<ComponentPropsWithRef<"button">, "type"> & Style & {
  leading?: ReactNode;
  on?: boolean;
};

export function Button({ icon, size, variant, className, leading, on, children, ...props }: Props) {
  return <button type="button" aria-pressed={on} data-on={on || undefined}
    className={buttonClass({ icon, size, variant, className })} {...props}>
    {leading}{children}
  </button>;
}

export function BarButton({ label, small, pressed, title = label, ...props }:
  Omit<Props, keyof Style | "on"> & { label: string; small?: boolean; pressed?: boolean }) {
  return <Button icon className="at-barbtn" size={small ? "sm" : "md"} title={title}
    aria-label={label} on={pressed} {...props} />;
}

export function ToolBar({ label, variant, className, children, busy }: {
  label: string;
  variant?: "transport";
  className?: string;
  children: ReactNode;
  busy?: boolean;
}) {
  const classes = ["at-toolbar", variant && "at-transport", className].filter(Boolean).join(" ");
  return <div role="group" aria-label={label} aria-busy={busy} className={classes}>{children}</div>;
}

export function Popover({ label, ariaLabel, title, trigger, width, children }: {
  label: ReactNode;
  ariaLabel: string;
  title?: string;
  trigger?: string;
  width?: number;
  children: ReactNode | ((close: () => void) => ReactNode);
}) {
  return <DialogTrigger>
    <Trigger className={trigger ?? buttonClass()} aria-label={ariaLabel}>{title ? <span title={title}>{label}</span> : label}</Trigger>
    <Overlay className="at-flyout" placement="bottom start" offset={8} style={{ width }}>
      <Dialog aria-label={ariaLabel}>
        {({ close }) => typeof children === "function" ? children(close) : children}
      </Dialog>
    </Overlay>
  </DialogTrigger>;
}
