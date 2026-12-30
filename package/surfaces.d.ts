// SPDX-License-Identifier: GPL-3.0-or-later
export interface ToolbarBinding {
  destroy(): void
}

export interface SurfaceBinding {
  /** Close the surface and any open child dialog. */
  close(): void
  /** Close, release listeners and detach the popover target. */
  destroy(): void
}

/** One horizontal toolbar with a fixed set of direct button children. */
export function bindToolbar(root: HTMLElement): ToolbarBinding
/** Connect a dedicated button to an auto popover or a modal dialog. */
export function bindSurface(trigger: HTMLButtonElement, panel: HTMLElement): SurfaceBinding
