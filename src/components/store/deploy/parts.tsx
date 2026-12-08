"use client";

import { Check, ChevronDown } from "lucide-react";
import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/utils";

// Behaviour every skin shares, with no look of its own: a 0–100 slider, a menu, and a
// critically damped spring loop for the parts drawn in ink.

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export function Range({
  label,
  value,
  onChange,
  step = 5,
  className,
  track,
  fill,
  thumb,
  children,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  step?: number;
  className?: string;
  track: string;
  fill: string;
  thumb: string;
  children?: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  // A ratio of client px, so the scene's scale cancels out.
  const set = (x: number) => {
    const r = ref.current!.getBoundingClientRect();
    onChange(Math.round((clamp((x - r.left) / r.width, 0, 1) * 100) / step) * step);
  };
  return (
    <div
      ref={ref}
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
      className={cn("relative cursor-pointer touch-none outline-none select-none", className)}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        set(e.clientX);
      }}
      onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && set(e.clientX)}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowUp") onChange(Math.min(100, value + step));
        if (e.key === "ArrowLeft" || e.key === "ArrowDown") onChange(Math.max(0, value - step));
      }}
    >
      <div className={cn("absolute inset-x-0 top-1/2 -translate-y-1/2", track)} />
      <div className={cn("absolute top-1/2 left-0 -translate-y-1/2", fill)} style={{ width: `${value}%` }} />
      <div className={cn("absolute top-1/2 -translate-1/2", thumb)} style={{ left: `${value}%` }}>
        {children}
      </div>
    </div>
  );
}

export function Menu({
  label,
  value,
  options,
  onChange,
  trigger,
  panel,
  item,
  itemOn,
  icon = <ChevronDown size={15} strokeWidth={2} />,
}: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (v: string) => void;
  trigger: string;
  panel: string;
  item: string;
  itemOn: string;
  icon?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);
  const current = options.find((o) => o.value === value)?.label;
  return (
    <div ref={root} className="relative">
      <button type="button" aria-label={label} aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen(!open)} className={trigger}>
        <span className="truncate">{current}</span>
        {icon}
      </button>
      {open && (
        <ul role="listbox" aria-label={label} className={cn("absolute inset-x-0 top-full z-20", panel)}>
          {options.map((o) => (
            <li
              key={o.value}
              role="option"
              aria-selected={o.value === value}
              onClick={() => {
                onChange(o.value);
                setOpen(false);
              }}
              className={cn("flex cursor-pointer items-center justify-between", item, o.value === value && itemOn)}
            >
              {o.label}
              {o.value === value && <Check size={14} strokeWidth={2.2} />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/**
 * A smooth line through `values` fitted to w × h (Catmull-Rom as cubic Béziers), the same
 * line closed down to the baseline for an area fill, and the last point for a marker.
 */
export function spark(values: number[], w: number, h: number, pad = 3) {
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const pts = values.map((v, i) => [(i / (values.length - 1)) * w, pad + (1 - (v - lo) / (hi - lo || 1)) * (h - pad * 2)] as const);
  let line = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const [p0, p1, p2, p3] = [pts[i - 1] ?? pts[i], pts[i], pts[i + 1], pts[i + 2] ?? pts[i + 1]];
    line += ` C${p1[0] + (p2[0] - p0[0]) / 6},${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6},${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]},${p2[1]}`;
  }
  const last = pts[pts.length - 1];
  return { line, area: `${line} L${w},${h} L0,${h} Z`, last: { x: last[0], y: last[1] } };
}

const SW = 240;
const SH = 80;
const MORPH = "600ms cubic-bezier(0.32, 0.72, 0, 1)";

/**
 * An area chart that fills its box. The line keeps a constant stroke at any size, and when
 * the values change it morphs (CSS `d`), with the end marker gliding along.
 */
export function Spark({ values, className, stroke, fill, dot, width = 1.75 }: { values: number[]; className?: string; stroke: string; fill: [string, string]; dot?: ReactNode; width?: number }) {
  const id = "sp" + useId().replace(/[^a-z0-9]/gi, "");
  const s = spark(values, SW, SH, 6);
  return (
    <div className={cn("relative", className)}>
      <svg viewBox={`0 0 ${SW} ${SH}`} preserveAspectRatio="none" aria-hidden className="absolute inset-0 size-full overflow-visible">
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={fill[0]} />
            <stop offset="1" stopColor={fill[1]} />
          </linearGradient>
        </defs>
        <path d={s.area} fill={`url(#${id})`} style={{ d: `path("${s.area}")`, transition: `d ${MORPH}` } as CSSProperties} />
        <path d={s.line} fill="none" stroke={stroke} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" style={{ d: `path("${s.line}")`, transition: `d ${MORPH}` } as CSSProperties} />
      </svg>
      {dot && (
        <span className="absolute -translate-1/2" style={{ left: `${(s.last.x / SW) * 100}%`, top: `${(s.last.y / SH) * 100}%`, transition: `top ${MORPH}` }}>
          {dot}
        </span>
      )}
    </div>
  );
}

export type Spring = { x: number; v: number };

/**
 * Springs `targets` (critically damped, k = 300) and calls `draw` every frame until they
 * rest. When `redraw` changes it jumps to the targets and paints once. Reduced motion snaps. `draw` reads the current values; it's kept in a ref, so it
 * can close over fresh layout without restarting the loop.
 */
export function useSprings(targets: number[], draw: (x: number[]) => void, k = 300, redraw: unknown = 0) {
  const springs = useRef<Spring[] | null>(null);
  const paint = useRef(draw);
  useLayoutEffect(() => {
    paint.current = draw;
  });
  const lastRedraw = useRef<unknown>(undefined);
  const key = targets.join(",") + "|" + String(redraw);
  useEffect(() => {
    // A new size or theme isn't motion: jump to the targets instead of springing from stale values.
    if (!springs.current || springs.current.length !== targets.length || lastRedraw.current !== redraw) springs.current = targets.map((x) => ({ x, v: 0 }));
    lastRedraw.current = redraw;
    const s = springs.current;
    const snap = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const c = 2 * Math.sqrt(k);
    let raf = 0;
    let last = 0;
    const frame = (now: number) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;
      let moving = false;
      s.forEach((p, i) => {
        const to = targets[i];
        if (snap) {
          p.x = to;
          p.v = 0;
          return;
        }
        const n = Math.ceil(dt / (1 / 240));
        for (let j = 0; j < n; j++) {
          p.v += (k * (to - p.x) - c * p.v) * (dt / n);
          p.x += p.v * (dt / n);
        }
        if (Math.abs(p.v) < 0.4 && Math.abs(to - p.x) < 0.02) {
          p.x = to;
          p.v = 0;
        } else moving = true;
      });
      paint.current(s.map((p) => p.x));
      if (moving) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, k]);
}
