"use client";

import { createContext, useContext, useId, type CSSProperties, type ReactNode } from "react";

// Layout slots the gallery adds next to ui-sdk's parts. None of them carries a colour, radius,
// shadow or duration: every pixel of the look comes from the config's stylesheet.

/** Popups render inside the canvas, so the canvas's stylesheet and colour scheme reach them. */
const Root = createContext<HTMLElement | null>(null);
export const RootProvider = Root.Provider;
export const useRoot = () => useContext(Root) ?? undefined;

export function Card({ children, className, style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <section data-slot="card" className={className} style={style}>
      {children}
    </section>
  );
}

export function Head({ title, text, aside }: { title: string; text?: ReactNode; aside?: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="grid min-w-0 gap-1">
        <h3 data-slot="card-title">{title}</h3>
        {text && <p data-slot="card-description">{text}</p>}
      </div>
      {aside}
    </div>
  );
}

export const Row = ({ children, className = "" }: { children: ReactNode; className?: string }) => <div className={`flex items-center gap-3 ${className}`}>{children}</div>;

/**
 * Up to five series, coloured by the chart pick. Bars are HTML, not SVG, so each preset can
 * give them its material: rims, bevels, beads, glass. Every bar sets --c to its series colour.
 */
export function Bars({ data, height = 96, stacked }: { data: number[][]; height?: number; stacked?: boolean }) {
  const n = data[0].length;
  const max = Math.max(...data[0].map((_, i) => (stacked ? data.reduce((s, d) => s + d[i], 0) : Math.max(...data.map((d) => d[i])))));
  return (
    <div data-chart="bars" data-stacked={stacked ? "" : undefined} style={{ height }} aria-hidden>
      <span data-chart="grid" />
      {Array.from({ length: n }, (_, i) => (
        <div key={i} data-chart="col" style={{ "--i": i } as CSSProperties}>
          {data.map((d, s) => (
            <span key={s} data-chart="bar" data-series={s + 1} style={{ height: `${(d[i] / max) * 100}%` }} />
          ))}
        </div>
      ))}
    </div>
  );
}

const coord = (data: number[], height: number) => {
  const min = Math.min(...data);
  const max = Math.max(...data);
  const x = (i: number) => (i / (data.length - 1)) * 100;
  const y = (v: number) => height - 3 - ((v - min) / (max - min || 1)) * (height - 6);
  return { x, y };
};

/** A trend, with a soft area under it and a dot where it ends. */
export function Line({ data, height = 40, series = 1, fill = true }: { data: number[]; height?: number; series?: number; fill?: boolean }) {
  const id = useId();
  const { x, y } = coord(data, height);
  const d = data.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(2)} ${y(v).toFixed(2)}`).join(" ");
  const last = data[data.length - 1];
  return (
    <div data-chart="line" data-series={series} className="relative" style={{ height }} aria-hidden>
      <svg viewBox={`0 0 100 ${height}`} preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
        <defs>
          <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" style={{ stopColor: "var(--c)", stopOpacity: "var(--t-area, 0.22)" }} />
            <stop offset="1" style={{ stopColor: "var(--c)", stopOpacity: 0 }} />
          </linearGradient>
        </defs>
        {fill && <path d={`${d} L100 ${height} L0 ${height} Z`} data-chart="area" fill={`url(#${id})`} />}
        <path d={d} data-chart="stroke" vectorEffect="non-scaling-stroke" />
      </svg>
      <span data-chart="dot" style={{ left: "100%", top: `${(y(last) / height) * 100}%` }} />
    </div>
  );
}

/** Parts of a whole, from 12 o'clock. */
export function Donut({ data, size = 132 }: { data: number[]; size?: number }) {
  const total = data.reduce((a, b) => a + b, 0);
  const r = 15.9155;
  // Each arc starts where the ones before it end, from 12 o'clock.
  const pcts = data.map((v) => (v / total) * 100);
  const starts = pcts.map((_, i) => 25 - pcts.slice(0, i).reduce((a, b) => a + b, 0));
  return (
    <svg data-chart="donut" viewBox="0 0 42 42" width={size} height={size} aria-hidden>
      <circle cx="21" cy="21" r={r} data-chart="track" />
      <circle cx="21" cy="21" r="11.4" data-chart="ring" />
      {pcts.map((pct, i) => {
        const len = Math.max(0, pct - 1.2);
        return <circle key={i} cx="21" cy="21" r={r} data-chart="arc" data-series={i + 1} strokeDasharray={`${len} ${100 - len}`} strokeDashoffset={starts[i]} />;
      })}
    </svg>
  );
}

/** Levels 0–4 for a year of days, from a fixed seed so the server and client agree. */
function levels(n: number, seed: number) {
  let s = seed;
  return Array.from({ length: n }, () => {
    s = (s * 9301 + 49297) % 233280;
    const v = s / 233280;
    return v < 0.3 ? 0 : v < 0.55 ? 1 : v < 0.75 ? 2 : v < 0.9 ? 3 : 4;
  });
}

/** A year of days, darker where there was more. */
export function Heatmap({ weeks = 22, seed = 7 }: { weeks?: number; seed?: number }) {
  return (
    <div data-chart="heatmap" className="grid grid-flow-col" style={{ gridTemplateRows: "repeat(7, minmax(0, 1fr))" }} aria-hidden>
      {levels(weeks * 7, seed).map((level, i) => (
        <span key={i} data-chart="cell" data-level={level} />
      ))}
    </div>
  );
}
