"use client";

import { useRef, type KeyboardEvent, type PointerEvent } from "react";

// Pieces each style draws its own way. The markup is plain and labelled by data-dial and
// data-cover; look.ts decides whether the dial is an ink stroke ending in a drop, a bead on
// a glass track, a lit machined ring or a cut ruler, and whether the cover is a pour, a
// bead, a spinning record or a volt plate.

const SWEEP = 270;
const TICKS = 41;

/** A round control: drag it, scroll it or use the arrow keys. */
export function Dial({ value, min, max, step = 0.5, label, onChange }: { value: number; min: number; max: number; step?: number; label: string; onChange: (v: number) => void }) {
  const el = useRef<HTMLDivElement>(null);
  const p = (value - min) / (max - min);
  const angle = -SWEEP / 2 + p * SWEEP;
  const snap = (v: number) => Math.min(max, Math.max(min, Math.round(v / step) * step));

  const fromPointer = (e: PointerEvent) => {
    const r = el.current!.getBoundingClientRect();
    const a = (Math.atan2(e.clientX - (r.left + r.width / 2), -(e.clientY - (r.top + r.height / 2))) * 180) / Math.PI;
    const t = Math.min(1, Math.max(0, (a + SWEEP / 2) / SWEEP));
    onChange(snap(min + t * (max - min)));
  };
  const key = (e: KeyboardEvent) => {
    const d = { ArrowUp: step, ArrowRight: step, ArrowDown: -step, ArrowLeft: -step, PageUp: step * 4, PageDown: -step * 4 }[e.key];
    if (d === undefined) return;
    e.preventDefault();
    onChange(snap(value + d));
  };

  return (
    <div
      ref={el}
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-valuetext={`${value.toFixed(1)} degrees`}
      data-slot="dial"
      style={{ ["--p" as string]: p }}
      onKeyDown={key}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        e.currentTarget.setAttribute("data-dragging", "");
        fromPointer(e);
      }}
      onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && fromPointer(e)}
      onPointerUp={(e) => e.currentTarget.removeAttribute("data-dragging")}
      onPointerCancel={(e) => e.currentTarget.removeAttribute("data-dragging")}
    >
      <svg viewBox="0 0 120 120" aria-hidden>
        <circle data-dial="track" cx="60" cy="60" r="48" pathLength={360} />
        <circle data-dial="fill" cx="60" cy="60" r="48" pathLength={360} style={{ strokeDasharray: `${p * SWEEP} 360` }} />
        <g data-dial="ticks">
          {Array.from({ length: TICKS }, (_, i) => {
            const a = ((-SWEEP / 2 + (i / (TICKS - 1)) * SWEEP) * Math.PI) / 180;
            const long = i % 5 === 0;
            const r1 = long ? 34 : 36.5;
            return (
              <line
                key={i}
                data-on={i / (TICKS - 1) <= p + 1e-6 || undefined}
                data-long={long || undefined}
                x1={(60 + Math.sin(a) * r1).toFixed(2)}
                y1={(60 - Math.cos(a) * r1).toFixed(2)}
                x2={(60 + Math.sin(a) * 39.5).toFixed(2)}
                y2={(60 - Math.cos(a) * 39.5).toFixed(2)}
              />
            );
          })}
        </g>
      </svg>
      <span data-dial="knob" style={{ rotate: `${angle}deg` }}>
        <i />
      </span>
      <span data-dial="readout">
        <span data-dial="value">
          {value.toFixed(1)}
          <small>°</small>
        </span>
        <span data-dial="label">Target</span>
      </span>
    </div>
  );
}

/** Album art in the style's own material, with a little equaliser while it plays. */
export function Cover({ playing }: { playing: boolean }) {
  return (
    <span data-slot="cover" data-playing={playing || undefined} aria-hidden>
      <span data-cover="art" />
      <span data-cover="eq">
        <i />
        <i />
        <i />
        <i />
      </span>
    </span>
  );
}
