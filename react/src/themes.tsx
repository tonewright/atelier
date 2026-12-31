import { PictureChoices } from "./pictures.js";

export const themes = ["blue", "graphite", "umber", "onyx"] as const;
export type Theme = (typeof themes)[number];

/** Controlled palette selection. The host applies data-at-theme to its document. */
export function ThemeChoices({ label, names, active, change }: {
  label: string;
  names: Record<Theme, string>;
  active: Theme;
  change: (next: Theme) => void;
}) {
  return <PictureChoices className="at-themes" label={label} columns={2} choose={change}
    items={themes.map(id => ({
      id, label: names[id], selected: active === id,
      artwork: <span className="at-theme-preview" data-at-theme={id} />,
    }))} />;
}
