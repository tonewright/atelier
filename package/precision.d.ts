// SPDX-License-Identifier: GPL-3.0-or-later
/** Values use the native input's display units, bounds and step. */
export interface PrecisionHost {
  preview: (value: number) => void
  /** Finish an entry or gesture. The host chooses the undo boundary. */
  commit: () => void
  cancel: () => void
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
