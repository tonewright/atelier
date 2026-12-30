// SPDX-License-Identifier: GPL-3.0-or-later
/** Values use the native input's display units, bounds and step. */
export interface PrecisionHost {
  preview: (value: number) => void
  /** Finish an entry or gesture. The host chooses the undo boundary. */
  commit: () => void
  cancel: () => void
}

/** Group previews from an existing widget into one commit or cancellation.
 * The widget owns input, focus and suppression of stale events after cancel. */
export function precisionGesture(host: PrecisionHost): {
  /** Start or update a gesture. Reject non-finite values. */
  preview(value: number): void
  /** Finish an active gesture once. Idle calls have no effect. */
  commit(): void
  cancel(): void
  active(): boolean
}

export interface RangeHost extends PrecisionHost {
  /** Read the value to restore after cancellation. */
  read: () => number
  /** Offer exact entry on Enter or F2. */
  edit?: () => void
}

export interface FieldHost extends PrecisionHost {
  invalid: () => void
}

export interface InlineFieldHost extends FieldHost {
  /** Restore the previous value when an invalid inline field loses focus. */
  discard: () => void
}

export interface RangeBinding {
  cancel(): void
  destroy(): void
}

export interface FieldBinding {
  /** Returns false for a field marked invalid. */
  commit(): boolean
  cancel(): void
  editing(): boolean
  step(direction: -1 | 1): void
  destroy(): void
}

/** Bind an input of type range. Destroy before removing the input. */
export function bindPrecisionRange(range: HTMLInputElement, host: RangeHost): RangeBinding

/** Bind a number input. Explicit mode leaves blur handling to the host. */
export function bindPrecisionField(
  field: HTMLInputElement,
  host: FieldHost,
  options: { explicit: true }
): FieldBinding
export function bindPrecisionField(
  field: HTMLInputElement,
  host: InlineFieldHost,
  options?: { explicit?: boolean }
): FieldBinding

export type PrecisionState = 'ready' | 'preview' | 'invalid' | 'rejected'

export interface NumberEntry {
  /** Format an editable number without its unit. */
  format: (value: number) => string
  /** Parse the entire draft in display units. Return null for incomplete or invalid input. */
  parse: (text: string) => number | null
}

export interface PrecisionRowHost {
  /** Opt into localized text entry with native bounds and steps. */
  entry?: NumberEntry
  /** Return an accepted, in-range reading on a native step. */
  read: () => number
  /** Display a draft or restore the original without writing history. */
  preview: (value: number) => void
  /** Update read() synchronously to accept. Leave it unchanged to reject. */
  commit: (value: number) => void
  /** Localized reading with unit for the slider. */
  format: (value: number) => string
  /** Complete localized status, including recovery guidance for errors. */
  describe: (state: PrecisionState, original: number) => string
}

export interface PrecisionRowBinding {
  /** End any draft and read the host's current value and messages. */
  refresh(): void
  /** Cancel any draft and release all listeners. */
  destroy(): void
}

export function bindPrecisionRow(root: HTMLElement, host: PrecisionRowHost): PrecisionRowBinding
