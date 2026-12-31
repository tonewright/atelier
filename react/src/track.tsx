import type { CSSProperties } from "react";

export function FrameTrack({
  frame,
  last,
  label,
  text,
  level = 50,
  points,
  seek,
}: {
  frame: number;
  last: number;
  label: string;
  text: string;
  level?: number;
  points?: string;
  seek: (frame: number) => void;
}) {
  return (
    <div className="at-track" dir="ltr">
      <div
        className="at-plot"
        aria-hidden
        style={
          {
            "--at-progress": (100 * frame) / Math.max(1, last) + "%",
            "--at-level": level + "%",
          } as CSSProperties
        }
      >
        {points && (
          <svg viewBox="0 0 320 40" preserveAspectRatio="none">
            <polyline
              points={points}
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        )}
        <i />
      </div>
      <input
        type="range"
        min={0}
        max={last}
        value={frame}
        aria-label={label}
        aria-valuetext={text}
        onChange={(event) => seek(event.target.valueAsNumber)}
      />
    </div>
  );
}
