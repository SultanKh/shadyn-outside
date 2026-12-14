import { useRef } from "react";

import { clampShadow } from "../../lib/content";

const navy = "38, 52, 61";

// The shade sits on the bottom of the picture. `level` is how dark it is.
// `reach` is how far up it climbs, as a percentage of the picture.

export function NavyWash({
  level,
  reach,
  editing = false,
  onReach,
}: {
  level: number;
  reach: number;
  editing?: boolean;
  onReach?: (reach: number) => void;
}) {
  const frame = useRef<HTMLDivElement>(null);
  const amount = clampShadow(level);
  const height = clampShadow(reach);

  function reachFrom(clientY: number) {
    const node = frame.current;
    if (!node || !onReach) return;
    const rect = node.getBoundingClientRect();
    if (rect.height <= 0) return;
    const fromBottom = (rect.bottom - clientY) / rect.height;
    onReach(clampShadow(fromBottom * 100));
  }

  function onPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    event.preventDefault();
    event.stopPropagation();
    reachFrom(event.clientY);
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // The press still sets the height when the pointer cannot be captured.
    }
  }

  function onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    event.preventDefault();
    reachFrom(event.clientY);
  }

  return (
    <div ref={frame} className={`pointer-events-none absolute inset-0 ${editing ? "z-30" : ""}`}>
      {amount > 0 && height > 0 ? (
        <div
          className="absolute inset-x-0 bottom-0"
          style={{ height: `${height}%`, backgroundColor: `rgba(${navy}, ${amount / 100})` }}
          aria-hidden
        />
      ) : null}
      {editing && onReach ? (
        <div
          role="slider"
          aria-label="Shadow height"
          aria-orientation="vertical"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={height}
          aria-valuetext={height === 0 ? "None" : `${height}%`}
          tabIndex={0}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onKeyDown={(event) => {
            if (event.key === "ArrowUp") onReach(clampShadow(height + 5));
            if (event.key === "ArrowDown") onReach(clampShadow(height - 5));
            if (event.key === "Home") onReach(0);
            if (event.key === "End") onReach(100);
          }}
          style={{ bottom: `${height}%` }}
          className="pointer-events-auto absolute inset-x-0 z-30 h-4 translate-y-1/2 cursor-ns-resize touch-none"
        >
          <span className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-ivory" />
          <span className="face-mono absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-navy/80 px-2 py-0.5 text-[0.65rem] text-ivory">
            {height === 0 ? "Height" : `${height}`}
          </span>
        </div>
      ) : null}
    </div>
  );
}

export function ShadowDrag({ level, onChange }: { level: number; onChange: (level: number) => void }) {
  const track = useRef<HTMLDivElement>(null);

  function levelFrom(clientX: number) {
    const node = track.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    const ratio = rect.width <= 0 ? 0 : (clientX - rect.left) / rect.width;
    onChange(clampShadow(ratio * 100));
  }

  function onPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    levelFrom(event.clientX);
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // The press still sets the level when the pointer cannot be captured.
    }
  }

  function onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    levelFrom(event.clientX);
  }

  return (
    <div className="flex items-center gap-3">
      <span className="face-mono text-steel">Degree</span>
      <div
        ref={track}
        role="slider"
        aria-label="Shadow degree"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={level}
        aria-valuetext={level === 0 ? "None" : String(level)}
        tabIndex={0}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft" || event.key === "ArrowDown") onChange(clampShadow(level - 5));
          if (event.key === "ArrowRight" || event.key === "ArrowUp") onChange(clampShadow(level + 5));
          if (event.key === "Home") onChange(0);
          if (event.key === "End") onChange(100);
        }}
        className="relative h-8 w-36 cursor-ew-resize touch-none border border-mist/40 bg-navy"
      >
        <div className="absolute inset-y-0 left-0 bg-ivory/80" style={{ width: `${level}%` }} />
        <span className="face-mono pointer-events-none absolute inset-0 grid place-items-center text-[0.65rem] text-ivory mix-blend-difference">
          {level === 0 ? "None" : level}
        </span>
      </div>
    </div>
  );
}
