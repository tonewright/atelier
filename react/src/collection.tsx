import { useId, type ReactNode } from "react";
import { PanelLeft } from "lucide-react";
import { Action } from "./actions.js";

// Keep the list mounted so collapsing preserves the search and scroll position.
export function CollectionPanel({
  title,
  count,
  children,
  open,
  label,
  onOpenChange,
}: {
  title: string;
  count?: string;
  children: ReactNode;
  open: boolean;
  label: string;
  onOpenChange: (open: boolean) => void;
}) {
  const id = useId();
  return (
    <section className="collectionPanel" aria-label={title} data-folded={!open || undefined}>
      <div className="panelHeading">
        <strong>
          {title}
          {count !== undefined && <small>{count}</small>}
        </strong>
        <Action label={label} disclosure={{ expanded: open, controls: id }} click={() => onOpenChange(!open)}>
          <PanelLeft size={17} aria-hidden />
        </Action>
      </div>
      <div className="panelContent" id={id} hidden={!open}>
        {children}
      </div>
    </section>
  );
}
