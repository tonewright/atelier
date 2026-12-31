// SPDX-License-Identifier: GPL-3.0-or-later
export interface Choice<Id extends string = string> {
  readonly id: Id
  readonly label: string
  readonly group: string
  readonly disabled?: boolean
}

/** Pass an object owned by the host. The binding writes both filters into it. */
export interface CollectionState {
  query?: string
  group?: string
}

export interface CollectionMessages {
  search: string
  filter: string
  all: string
  show: string
  reveal: string
  /** Supply the full status, including zero and plural forms. */
  count: (shown: number, total: number) => string
}

export interface CollectionOptions<Id extends string> {
  readonly items: readonly Choice<Id>[]
  name: string
  state: CollectionState
  messages?: CollectionMessages
  /** Create fresh, decorative, non-interactive content once per ID. */
  artwork?: (id: NoInfer<Id>, signal: AbortSignal) => HTMLElement
  layout?: "list" | "grid"
  /** Infer valid IDs from items alone. */
  read: () => NoInfer<Id>
  /** Update the selected ID synchronously, before the next read. */
  select: (id: NoInfer<Id>) => void
  /** Supply a new, labelled sibling button for each item. Its action is independent of selection. */
  action?: (id: NoInfer<Id>, signal: AbortSignal) => HTMLButtonElement
}

export interface CollectionBinding {
  /** Switch layout in place without clearing filters or moving focus. */
  setLayout(layout: "list" | "grid"): void
  /** Scroll only if the selection is already included by both filters. */
  keepVisible(): void
  /** Clear conflicting filters, scroll to the selection and optionally focus it. */
  showSelected(focus?: boolean): void
  /** Focus the search field. */
  focus(): void
  /** Release listeners and remove the children owned by this binding. */
  destroy(): void
}

/** Owns the root's children. Use a dedicated element with class="collection". */
export function bindCollection<Id extends string>(
  root: HTMLElement,
  options: CollectionOptions<Id>
): CollectionBinding
