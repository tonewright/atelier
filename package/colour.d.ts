// SPDX-License-Identifier: GPL-3.0-or-later
import type { NumberEntry } from './precision.js'

export interface ColourMessages<Id extends string> {
  well: (id: Id) => string
  /** Name a normalized #RRGGBB colour, including values outside the palette. */
  name: (hex: string) => string
  /** The code is isolated left to right in a right-to-left context. */
  reading?: (name: string, code: string) => string
  degrees?: (value: number) => string
  palette: string
  hex: string
  hue: string
  saturation: string
  brightness: string
  invalidHex: string
  invalidPercent: string
  preview: (reading: string) => string
  rejected: (reading: string) => string
  apply: string
  cancel: string
}

export interface ColourOptions<Id extends string> {
  entry?: NumberEntry
  wells: readonly Id[]
  palette: readonly string[]
  messages: ColourMessages<NoInfer<Id>>
  read: (id: NoInfer<Id>) => string
  /** Preview a colour or restore the original without writing history. */
  preview: (id: NoInfer<Id>, hex: string) => void
  /** Update read synchronously to accept. Leave it unchanged to decline. */
  commit: (id: NoInfer<Id>, hex: string) => void
}

export interface ColourBinding<Id extends string> {
  cancel(): void
  translate(messages: ColourMessages<Id>): void
  destroy(): void
}

/** Owns the contents of a dedicated .at-colour element. */
export function bindColourPicker<Id extends string>(
  root: HTMLElement,
  options: ColourOptions<Id>
): ColourBinding<Id>
