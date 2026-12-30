// SPDX-License-Identifier: GPL-3.0-or-later
export interface TooltipBinding {
  /** Close the hint and cancel pending display. */
  hide(): void
  /** Release listeners and positioning before the host removes either element. */
  destroy(): void
}

/**
 * Bind a native trigger to an existing, noninteractive manual popover.
 * Supply a localized accessible name and reference the tooltip ID in
 * aria-describedby. Keep both elements in the same document.
 */
export function bindTooltip(trigger: HTMLElement, hint: HTMLElement): TooltipBinding
