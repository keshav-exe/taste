"use client";

import { cn } from "@/lib/utils";
import { createContext, useContext, type ComponentType, type CSSProperties, type ReactNode } from "react";

// The page has three looks: last year's generated UI, what a model builds today out of
// the box, and the same page with taste. `stage` counts how many fixes have landed (0 is
// slop, DONE is taste); `era` says which slop the page is wearing. Every part that
// survives a fix is one element whose box, radius, colour and shadow transition between
// its looks, so a left border really sweeps out into a ring. The easing is a critically
// damped spring baked into linear(): no overshoot, some weight at the start.

export type Era = "y24" | "y26";
export type Mode = Era | "taste";

const springEase = (w: number) => {
  const pts: string[] = [];
  for (let i = 0; i <= 48; i++) {
    const t = i / 48;
    pts.push(i === 48 ? "1" : (1 - (1 + w * t) * Math.exp(-w * t)).toFixed(4));
  }
  return `linear(${pts.join(", ")})`;
};
export const SPRING = springEase(8.5);
export const SNAPPY = springEase(10);

export const Stage = createContext<{ stage: number; era: Era; narrow: boolean }>({ stage: 99, era: "y26", narrow: false });
/** Whether the page is laid out for a phone: one 336px column instead of the 1056px grid. */
export const useNarrow = () => useContext(Stage).narrow;
export const useStep = (n: number) => useContext(Stage).stage >= n;
export const useEra = () => useContext(Stage).era;

export type Box = [x: number, y: number, w: number, h: number];
export const at = ([x, y, w, h]: Box): CSSProperties => ({ left: x, top: y, width: w, height: h });

/** One element, three looks. `a24`/`a26` are the slop styles (or `a` for both), `b` the taste style. */
export function M({
  step,
  mid,
  a,
  a24,
  a26,
  b,
  className,
  style,
  children,
}: {
  step: number;
  mid?: string;
  a?: CSSProperties;
  a24?: CSSProperties;
  a26?: CSSProperties;
  b: CSSProperties;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}) {
  const on = useStep(step);
  const era = useEra();
  const slop = (era === "y24" ? a24 : a26) ?? a ?? {};
  return (
    <div data-m={mid} className={cn("m absolute", className)} style={{ ...style, ...(on ? b : slop) }}>
      {children}
    </div>
  );
}

type SideProps = { step: number; className?: string; style?: CSSProperties; children?: ReactNode };
function Side({ visible, className, style, children }: { visible: boolean; className?: string; style?: CSSProperties; children?: ReactNode }) {
  return (
    <div className={cn("sw", className)} data-on={visible} inert={!visible} aria-hidden={!visible} style={style}>
      {children}
    </div>
  );
}
/** Content that exists only before fix `step`, in one era (or both when `era` is left out). */
export function Slop({ step, era, ...p }: SideProps & { era?: Era }) {
  const on = useStep(step);
  const now = useEra();
  return <Side visible={!on && (!era || era === now)} {...p} />;
}
/** Content that exists only once fix `step` has landed. */
export function Taste({ step, ...p }: SideProps) {
  return <Side visible={useStep(step)} {...p} />;
}

type Glyph = ComponentType<{ size?: number; width?: number; height?: number; className?: string; strokeWidth?: number }>;
/** A Lucide icon on the slop side that becomes its Nucleo duotone counterpart when the icon fix lands. */
export function Ic({ slop: S, taste: T, size, fill, className, tasteClass }: { slop: Glyph; taste: Glyph; size: number; fill?: boolean; className?: string; tasteClass?: string }) {
  const on = useStep(STEP.icons);
  return (
    <span className={cn("relative inline-grid shrink-0 place-items-center", fill && "fit size-full", className)} style={fill ? undefined : { width: size, height: size }}>
      <span className="ic [grid-area:1/1]" data-on={!on}>
        <S size={size} />
      </span>
      <span className={cn("ic duo [grid-area:1/1]", tasteClass)} data-on={on}>
        <T width={size} height={size} />
      </span>
    </span>
  );
}

/** Text that eases in whenever it changes. */
export const Fresh = ({ text, className }: { text: string; className?: string }) => (
  <span key={text} className={cn("fresh inline-block", className)}>
    {text}
  </span>
);

// Shadows keep the same count and order on every side so they interpolate shadow by shadow.
export const SH = {
  none: "0 0 0 0 transparent, 0 0 0 0 transparent, 0 0 0 0 transparent",
  slopXl: "0 0 0 1px var(--s-hair), 0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)",
  slopSm: "0 0 0 1px var(--s-border), 0 1px 2px rgb(0 0 0 / 0.05), 0 1px 3px rgb(0 0 0 / 0.06)",
  card: "0 0 0 1px var(--o-border), 0 1px 2px rgb(0 0 0 / 0.05), 0 0 0 0 transparent",
  float: "0 0 0 1px var(--hair), 0 1px 2px rgb(0 0 0 / 0.04), 0 12px 32px -16px rgb(0 0 0 / 0.22)",
  /** A tile's soft shell: a hairline ring and a breath of shadow. */
  tile: "0 0 0 1px var(--hair), 0 1px 2px rgb(0 0 0 / 0.04), 0 0 0 0 transparent",
};

/** The taste look of a tile: a soft shell whose detail sits in a white panel 6px inside it. */
export const TILE_B: CSSProperties = { borderRadius: 20, backgroundColor: "var(--shell)", boxShadow: SH.tile };

/** The white panel inside a taste tile, under its 50px label row. Corners nest: 20 outside, 14 inside. */
export function TilePanel({ className, children }: { className?: string; children?: ReactNode }) {
  return <div className={cn("panel absolute inset-x-1.5 top-[50px] bottom-1.5 rounded-[14px]", className)}>{children}</div>;
}

/**
 * The pass runs in phases, and every section takes part in each one: type, icons and
 * leading; colour and decoration; structure; content; colour by meaning.
 */
export const STEP = {
  type: 1,
  icons: 1,
  leading: 1,
  gradients: 2,
  ring: 2,
  eyebrow: 3,
  tile: 3,
  merge: 3,
  outcomes: 3,
  alert: 3,
  buttons: 4,
  blob: 4,
  copy: 4,
  number: 4,
  compare: 4,
  toggles: 4,
  good: 5,
} as const;
export const DONE = 5;

/** Page-wide properties that whole fixes flip at once, as CSS variables on the board. */
export const globals = (stage: number, era: Era): CSSProperties => {
  const typed = stage >= STEP.type;
  const y24 = era === "y24";
  return {
    "--s-font": typed ? "var(--t-font)" : y24 ? "var(--font-inter), ui-sans-serif, sans-serif" : "var(--font-geist), ui-sans-serif, sans-serif",
    "--s-head": typed ? "var(--t-font)" : y24 ? "var(--font-jakarta), var(--font-inter), sans-serif" : "var(--font-geist), ui-sans-serif, sans-serif",
    "--s-head-w": typed ? 620 : y24 ? 800 : 600,
    "--s-lead": stage >= STEP.leading ? 1.45 : y24 ? 1.75 : 1.625,
    "--s-track": stage >= STEP.leading ? "-0.02em" : y24 ? "-0.01em" : "-0.025em",
    "--s-gt": stage >= STEP.gradients || !y24 ? "var(--ink)" : "transparent",
    "--s-grad-o": stage >= STEP.gradients ? 0 : 1,
  } as CSSProperties;
};

export const CSS = `
.uns {
  --t-font: "Allo", ui-sans-serif, system-ui, sans-serif;
  --ink: light-dark(#0b0b0d, #f4f4f5);
  --ink2: light-dark(#3f3f46, #c4c4ca);
  --ink3: light-dark(#71717a, #8f9099);
  --ink4: light-dark(#a1a1aa, #5d5e66);
  --hair: light-dark(rgb(9 9 11 / 0.08), rgb(255 255 255 / 0.08));
  --card: light-dark(#ffffff, #18191c);
  --well: light-dark(#f4f4f5, #232428);
  --well-hover: light-dark(#ebebed, #2b2c31);
  --code: light-dark(#fafafa, #131416);
  --bar: light-dark(#e4e4e7, #2c2d33);
  --bar-strong: light-dark(#52525b, #8b8c94);
  --accent: light-dark(oklch(0.53 0.2 260), oklch(0.74 0.15 255));
  --accent-ring: light-dark(oklch(0.53 0.2 260 / 0.28), oklch(0.74 0.15 255 / 0.36));
  --accent-soft: light-dark(oklch(0.53 0.2 260 / 0.08), oklch(0.74 0.15 255 / 0.13));
  --amber: light-dark(oklch(0.56 0.14 62), oklch(0.83 0.14 78));
  --amber-soft: light-dark(oklch(0.78 0.15 75 / 0.22), oklch(0.8 0.14 75 / 0.14));
  --good: light-dark(oklch(0.52 0.14 152), oklch(0.8 0.16 152));
  --good-soft: light-dark(oklch(0.62 0.15 152 / 0.12), oklch(0.8 0.16 152 / 0.13));
  --bad: light-dark(oklch(0.55 0.2 27), oklch(0.74 0.17 25));

  --s-indigo: light-dark(#4f46e5, #818cf8);
  --s-indigo-50: light-dark(#f5f6ff, #15151f);
  --s-indigo-100: light-dark(#e0e7ff, #262547);
  --s-indigo-200: light-dark(#c7d2fe, #3a3970);
  --s-yellow-50: light-dark(#fefce8, #262213);
  --s-yellow-400: #facc15;
  --s-yellow-600: light-dark(#ca8a04, #facc15);
  --s-yellow-700: light-dark(#a16207, #fde68a);
  --s-yellow-800: light-dark(#854d0e, #fef08a);
  --s-green: light-dark(#16a34a, #4ade80);
  --s-green-100: light-dark(#dcfce7, #133222);
  --s-red: light-dark(#dc2626, #f87171);
  --s-gray: light-dark(#6b7280, #9ca3af);
  --s-border: light-dark(#e5e7eb, #2a2b30);
  --s-hair: light-dark(#f3f4f6, #222327);
  --s-grad: linear-gradient(135deg, #6366f1, #a855f7);

  --o-fg: light-dark(#09090b, #fafafa);
  --o-muted-fg: light-dark(#71717a, #a1a1aa);
  --o-muted: light-dark(#f4f4f5, #27272a);
  --o-border: light-dark(#e4e4e7, #27272a);
  --o-card: light-dark(#ffffff, #111113);
  --o-primary: light-dark(#18181b, #fafafa);
  --o-primary-fg: light-dark(#fafafa, #18181b);
  --o-emerald: light-dark(#059669, #34d399);
  --o-emerald-bg: light-dark(#ecfdf5, #062e20);
  --o-blue: light-dark(#2563eb, #60a5fa);
  --o-amber-bg: light-dark(#fffbeb, #1d1505);
  --o-amber-border: light-dark(#fde68a, #4a3510);
  --o-amber-fg: light-dark(#92400e, #fcd34d);
  --o-amber-icon: light-dark(#d97706, #fbbf24);
  --dur: 680ms;
}
.uns .ft { font-family: var(--t-font); }
.uns > .cell { transition: top var(--dur) ${SPRING} var(--d, 0ms), height var(--dur) ${SPRING} var(--d, 0ms); }
.board { transition: height 1100ms ${SPRING}; }
.uns .sf { font-family: var(--s-font); }
.uns .sh { font-family: var(--s-head); font-weight: var(--s-head-w); letter-spacing: var(--s-track); transition: font-weight var(--dur) ${SPRING} var(--d, 0ms), letter-spacing var(--dur) ${SPRING} var(--d, 0ms); }
.uns .sl { line-height: var(--s-lead); transition: line-height var(--dur) ${SPRING} var(--d, 0ms); }
.uns .grad-text { background: linear-gradient(90deg, #6366f1, #a855f7 55%, #ec4899); -webkit-background-clip: text; background-clip: text; color: var(--s-gt); transition: color var(--dur) ${SPRING} var(--d, 0ms); }
.uns .grad { opacity: var(--s-grad-o); transition: opacity 520ms ease var(--d, 0ms); }
.uns .m {
  transition-property: left, top, width, height, opacity, background-color, border-color, border-width, border-radius, box-shadow, color, padding;
  transition-duration: var(--dur);
  transition-timing-function: ${SPRING};
  transition-delay: var(--d, 0ms);
}
.uns .sw { position: absolute; inset: 0; transition: opacity 200ms ease var(--d, 0ms), filter 200ms ease var(--d, 0ms), translate 200ms ease var(--d, 0ms); }
.uns .sw[data-on="true"] { transition: opacity 520ms ${SPRING} calc(var(--d, 0ms) + 110ms), filter 520ms ${SPRING} calc(var(--d, 0ms) + 110ms), translate 640ms ${SPRING} calc(var(--d, 0ms) + 110ms); }
.uns .sw[data-on="false"] { opacity: 0; filter: blur(5px); translate: 0 6px; pointer-events: none; }
.uns .ic { transition: opacity 340ms ${SPRING} var(--d, 0ms), scale 460ms ${SPRING} var(--d, 0ms), filter 340ms ease var(--d, 0ms); }
.uns .ic[data-on="false"] { opacity: 0; scale: 0.6; filter: blur(2px); }
.uns .fit > span, .uns .fit svg { width: 100%; height: 100%; }
.uns .fresh { animation: uns-fresh 420ms ${SNAPPY} both; }
@keyframes uns-fresh { from { opacity: 0; filter: blur(3px); translate: 0 3px; } }
.uns :focus-visible { outline: 2px solid var(--accent-ring); outline-offset: 2px; }
.uns .rise { transform-box: fill-box; transform-origin: 50% 100%; animation: uns-rise 760ms ${SPRING} both; }
@keyframes uns-rise { from { scale: 1 0; } }
.uns .draw { stroke-dasharray: 1; animation: uns-draw 1100ms cubic-bezier(0.3, 0, 0.1, 1) both; }
@keyframes uns-draw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
.uns .bloom { animation: uns-bloom 900ms ease both; }
@keyframes uns-bloom { from { opacity: 0; } }
@media (prefers-reduced-motion: reduce) {
  .uns { --dur: 1ms; }
  .uns .sw, .uns .sw[data-on="true"] { transition-duration: 120ms; transition-delay: 0ms; filter: none; translate: none; }
  .uns .ic, .uns .sl, .uns .sh, .uns .grad, .uns .grad-text { transition-duration: 1ms; }
  .uns .fresh, .uns .rise, .uns .draw, .uns .bloom { animation: none; }
}
`;
