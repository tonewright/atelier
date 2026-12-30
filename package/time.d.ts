// SPDX-License-Identifier: GPL-3.0-or-later
export interface TimelineMessages {
  play: string
  pause: string
  previous: string
  next: string
  label: string
  frame: (frame: number, last: number) => string
  /** Optional spoken frame and sample value for the slider. */
  describe?: (frame: number, last: number) => string
  time: (seconds: number) => string
  rate: (framesPerSecond: number) => string
}

export interface TimelineOptions {
  /** One value from 0 (bottom) to 1 (top) per frame, starting at frame zero. */
  samples: readonly number[]
  rate: number
  messages: TimelineMessages
  read: () => number
  /** Update read synchronously. */
  seek: (frame: number) => void
  running?: (active: boolean) => void
  /** Milliseconds, using the same origin for now and callback timestamps. */
  clock?: {
    now(): number
    request(tick: (now: number) => void): number
    cancel(id: number): void
  }
}

export interface TimelineBinding {
  pause(): void
  move(frame: number): void
  refresh(): void
  setTrace(samples: readonly number[]): void
  translate(messages: TimelineMessages): void
  destroy(): void
}

export function bindTimeline(root: HTMLElement, options: TimelineOptions): TimelineBinding

export interface ComparisonOptions {
  scope: HTMLElement
  change: (reference: boolean) => void
}

export function bindComparison(button: HTMLButtonElement, options: ComparisonOptions): {
  restore(): void
  destroy(): void
}
