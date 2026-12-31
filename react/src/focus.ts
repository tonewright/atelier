import { useImperativeHandle, useRef, type Ref } from "react";

export interface FocusTarget {
  /** Return false when the control cannot receive focus. */
  focus(): boolean;
}

export type FocusProps = { focusRef?: Ref<FocusTarget> };

export function useControlFocus<T extends HTMLInputElement | HTMLButtonElement>(ref?: Ref<FocusTarget>) {
  const node = useRef<T>(null);
  useImperativeHandle(ref, () => ({
    focus() {
      const current = node.current;
      if (!current || current.disabled) return false;
      current.focus();
      return current.ownerDocument.activeElement === current;
    },
  }), []);
  return node;
}

// A filtered list can change order without remounting its rows. Let the caller
// supply the current order, rather than relying on when React attached each ref.
export function useFocusTargets<Key>() {
  const targets = useRef(new Map<Key, FocusTarget>());
  return {
    target: (key: Key) => (control: FocusTarget | null) => {
      if (control) targets.current.set(key, control);
      else targets.current.delete(key);
    },
    focus: (key: Key) => targets.current.get(key)?.focus() ?? false,
  };
}
