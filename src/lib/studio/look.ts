import { HOVER, RULES, scoped } from "./css";
import { ACCENTS, BASES, FONTS, RADII, shown, type Config, type PresetId } from "./config";

// A config, compiled to CSS on the data-slot and state attributes ui-sdk renders. The shared
// part rules come first; each preset then lays its material over them. Every pick (base,
// theme, chart, type, radius, menu) is a token, so every preset honours every pick the same
// way. The studio scopes this to the canvas; the install ships it on :root as theme.css.

const f = (n: number, d = 3) => +n.toFixed(d);
const ok = (l: number, c: number, h: number, a?: number) => `oklch(${f(Math.max(0, Math.min(1, l)))} ${f(Math.max(0, c))} ${f(h, 1)}${a === undefined ? "" : ` / ${a}`})`;
const ld = (light: string, dark: string) => `light-dark(${light}, ${dark})`;

/** Each preset's own geometry, before the radius pick scales it. */
const SHAPE: Record<PresetId, { card: number; ctl: number; control: number; pad: number; size: number; weight: number; tracking: number; round: number; dur: number; ease: string }> = {
  ink: { card: 14, ctl: 10, control: 36, pad: 20, size: 13.5, weight: 600, tracking: -0.015, round: 1, dur: 260, ease: "cubic-bezier(0.32, 0.72, 0, 1)" },
  dew: { card: 20, ctl: 12, control: 38, pad: 18, size: 14, weight: 600, tracking: -0.02, round: 2, dur: 220, ease: "cubic-bezier(0.32, 0.72, 0, 1)" },
  toplight: { card: 16, ctl: 10, control: 36, pad: 20, size: 13.5, weight: 600, tracking: -0.015, round: 1, dur: 150, ease: "cubic-bezier(0.2, 0, 0, 1)" },
  chamfer: { card: 12, ctl: 8, control: 38, pad: 18, size: 14, weight: 560, tracking: -0.015, round: 0.7, dur: 200, ease: "cubic-bezier(0.22, 0.9, 0.24, 1)" },
  mdxcn: { card: 0, ctl: 0, control: 34, pad: 18, size: 12.5, weight: 600, tracking: 0, round: 0, dur: 120, ease: "cubic-bezier(0.2, 0, 0, 1)" },
};

const SPECTRUM = [258, 150, 48, 292, 10];
const WARM = [32, 52, 78, 12, 350];
const COOL = [258, 222, 192, 290, 165];

const ch = (l: number, c: number, h: number) => `${f(Math.max(0, Math.min(1, l)))} ${f(Math.max(0, c))} ${f(h, 1)}`;

/** Every shade a look needs, computed here as plain oklch(), never with relative colour
 * syntax: that cuts off Safari before 18 and Firefox before 128. The accent also travels as
 * bare "L C H" channels, so a layer can write oklch(var(--t-acc-hi-ch) / 0.3). */
function palette(config: Config) {
  const c = shown(config);
  const b = BASES[c.base];
  const A = ACCENTS[c.accent];
  const mono = c.accent === "mono";
  const N = (l: number, k = 1, a?: number) => ok(l, b.c * k, b.h, a);
  const acc = mono
    ? { hi: ch(0.72, b.c * 2, b.h), mid: ch(0.46, b.c * 2, b.h), core: ch(0.28, b.c * 2, b.h), deep: ch(0.17, b.c * 2, b.h), up: ch(0.33, b.c * 2, b.h), down: ch(0.23, b.c * 2, b.h), dark: ch(0.3, b.c * 2, b.h), night: ch(0.13, b.c * 2, b.h) }
    : {
        hi: ch(Math.min(0.92, A.l + 0.22), A.c * 0.6, A.h),
        mid: ch(Math.min(0.85, A.l + 0.1), A.c * 0.9, A.h),
        core: ch(A.l, A.c, A.h),
        deep: ch(A.l - 0.2, A.c * 0.9, A.h),
        up: ch(A.l + 0.06, A.c, A.h),
        down: ch(A.l - 0.05, A.c, A.h),
        dark: ch(0.32, A.c * 0.8, A.h),
        night: ch(Math.max(0.12, A.l - 0.34), A.c * 0.7, A.h),
      };
  return { b, A, mono, N, acc };
}

/** The five chart colours, as [light, dark]. */
function chartColors(c: Config): [string, string][] {
  const { A, mono, N } = palette(c);
  const grey = (ls: number[]) => ls.map((l): [string, string] => [N(l, 2), N(1.08 - l, 2)]);
  if (c.chart === "mono") return grey([0.3, 0.45, 0.6, 0.72, 0.84]);
  if (c.chart === "accent") {
    if (mono) return grey([0.25, 0.42, 0.58, 0.72, 0.84]);
    return [-0.14, 0, 0.1, 0.19, 0.27].map((d, i): [string, string] => {
      const v = ok(A.l + d, A.c * (1 - i * 0.14), A.h);
      return [v, v];
    });
  }
  const hues = c.chart === "warm" ? WARM : c.chart === "cool" ? COOL : SPECTRUM;
  return hues.map((h): [string, string] => [ok(0.64, 0.18, h), ok(0.72, 0.17, h)]);
}

/** Concrete colours for the studio's pickers to preview a config with. */
export function swatch(c: Config) {
  const { b, mono, N, acc } = palette(c);
  return {
    base: ok(0.6, b.c * 6, b.h),
    accent: mono ? N(0.22, 2) : `oklch(${acc.core})`,
    chart: chartColors(c).map(([l]) => l),
  };
}

/** The values a config resolves to, as custom properties. */
export function vars(c: Config, preview: boolean): [string, string][] {
  const { A, mono, N, acc } = palette(c);
  const s = SHAPE[c.preset];
  // A bevel cut past about a third of a control's height turns it into a diamond, so chamfer
  // tops out where its corners still read as cut corners.
  const bevel = c.preset === "chamfer";
  const k = bevel ? Math.min(2, RADII[c.radius].k) : RADII[c.radius].k;

  const card = Math.min(28, s.card * k);
  const ctl = Math.min(s.control * (bevel ? 0.3 : 0.5), s.ctl * k);

  // The accent and the four shades glass and metal are built from.
  const accent = mono ? ld(N(0.22, 2), N(0.95)) : ld(ok(A.l, A.c, A.h), ok(Math.min(0.8, A.l + 0.06), A.c, A.h));
  const onAccent = mono ? ld("#fff", N(0.16, 2)) : A.l > 0.72 ? ok(0.22, 0.05, A.h) : "#fff";
  const accentInk = mono ? ld(N(0.2, 2), N(0.96)) : ld(ok(Math.min(A.l, 0.56) - 0.02, A.c, A.h), ok(Math.max(A.l, 0.74) + 0.04, A.c * 0.85, A.h));

  const chart = chartColors(c).map(([l, d]) => (l === d ? l : ld(l, d)));

  // "Yours" inherits the project's face on install; the studio previews the preset's.
  const type = preview ? shown(c) : c;
  const font = FONTS[type.font][preview ? "preview" : "stack"];
  const head = FONTS[type.heading][preview ? "preview" : "stack"];
  const translucent = c.menu === "translucent";
  const bold = c.menuAccent === "bold";

  return [
    ["--t-canvas", ld(N(0.972), N(0.145))],
    ["--t-surface", ld(N(1), N(0.198))],
    ["--t-well", ld(N(0.956), N(0.245))],
    ["--t-ink", ld(N(0.19, 2), N(0.97))],
    ["--t-muted", ld(N(0.52, 2), N(0.7, 2))],
    ["--t-line", ld(N(0.2, 2, 0.1), "rgb(255 255 255 / 0.09)")],
    ["--t-accent", accent],
    ["--t-on-accent", onAccent],
    ["--t-accent-ink", accentInk],
    ...(["hi", "mid", "core", "deep", "up", "down", "dark", "night"] as const).flatMap((n): [string, string][] => [
      [`--t-acc-${n}-ch`, acc[n]],
      [`--t-acc-${n}`, `oklch(${acc[n]})`],
    ]),
    ["--t-good", ld(ok(0.58, 0.15, 150), ok(0.74, 0.16, 150))],
    ["--t-bad", ld(ok(0.57, 0.21, 27), ok(0.7, 0.18, 22))],
    ...chart.map((v, i): [string, string] => [`--t-chart-${i + 1}`, v]),
    ["--t-font", font],
    ["--t-head-font", head],
    ["--t-size", `${s.size}px`],
    ["--t-head-weight", `${s.weight}`],
    ["--t-tracking", `${s.tracking}em`],
    ["--t-k", `${k}`],
    ["--t-radius", `${f(card, 1)}px`],
    ["--t-radius-inner", `${f(Math.max(card - 6, Math.min(card, 4)), 1)}px`],
    ["--t-round", `${f(Math.min(2, s.round * k))}`],
    ["--t-control", `${s.control}px`],
    ["--t-ctl-radius", `${f(ctl, 1)}px`],
    ["--t-pop-radius", `${f(Math.min(card, ctl + 4), 1)}px`],
    ["--t-item-radius", `${f(Math.max(0, Math.min(card, ctl + 4) - 4), 1)}px`],
    ["--t-pad", `${s.pad}px`],
    ["--t-edge", "0 0 0 1px var(--t-line)"],
    ["--t-field-edge", "inset 0 0 0 1px var(--t-line)"],
    ["--t-surface-bg", "var(--t-surface)"],
    ["--t-menu-a", translucent ? "74%" : "100%"],
    ["--t-popup-bg", "color-mix(in oklab, var(--t-surface) var(--t-menu-a), transparent)"],
    ["--t-blur", translucent ? "blur(20px) saturate(1.7)" : "none"],
    ["--t-surface-shadow", "0 0 0 1px var(--t-line), 0 1px 2px rgb(0 0 0 / 0.04)"],
    ["--t-popup-shadow", "0 0 0 1px var(--t-line), 0 12px 32px -12px rgb(0 0 0 / 0.28)"],
    ["--t-ctl-bg", "var(--t-surface)"],
    ["--t-ctl-shadow", "0 0 0 1px var(--t-line)"],
    ["--t-primary-shadow", "none"],
    ["--t-raised-shadow", "0 0 0 1px var(--t-line), 0 1px 3px rgb(0 0 0 / 0.1)"],
    ["--t-hl", bold ? "var(--t-accent)" : "var(--t-well)"],
    ["--t-hl-ink", bold ? "var(--t-on-accent)" : "var(--t-ink)"],
    ["--t-dur", `${s.dur}ms`],
    ["--t-dur-fast", `${Math.round(s.dur * 0.6)}ms`],
    ["--t-dur-slow", `${Math.round(s.dur * 1.4)}ms`],
    ["--t-ease", s.ease],
    ["--t-press-scale", "0.97"],
    ["--t-press-y", "0px"],
  ];
}

// ------------------------------------------------------------------ Shared additions

// Slots the gallery uses beyond the parts' own: headings, charts, lists and the menu accent.
const common = (S: string) => `
${S} { font-family: var(--t-font); }
${S} :where([data-slot="card-title"], [data-slot="figure"], :is([data-slot="dialog-title"], [data-slot="alert-dialog-title"], [data-slot="drawer-title"]), [data-slot="calendar-heading"], [data-slot="heading"]) { font-family: var(--t-head-font); }
${S} [data-slot="heading"] { margin: 0; font-size: calc(var(--t-size) * 1.6); line-height: 1.1; font-weight: var(--t-head-weight); letter-spacing: calc(var(--t-tracking) * 1.6); text-wrap: balance; }
${S} [data-slot="kicker"] { color: var(--t-muted); font-size: calc(var(--t-size) * 0.82); font-weight: 500; letter-spacing: 0.01em; }
${S} [data-slot="figure"][data-size="sm"] { font-size: calc(var(--t-size) * 1.6); }
${S} [data-slot="up"] { color: var(--t-good); }
${S} [data-slot="down"] { color: var(--t-bad); }
${S} [data-slot="accent-text"] { color: var(--t-accent-ink); }
${S} [data-series="1"] { --c: var(--t-chart-1); } ${S} [data-series="2"] { --c: var(--t-chart-2); } ${S} [data-series="3"] { --c: var(--t-chart-3); } ${S} [data-series="4"] { --c: var(--t-chart-4); } ${S} [data-series="5"] { --c: var(--t-chart-5); }
${S} [data-chart="bars"] { --bar-gap: 0px; --bar-r: calc(3px * var(--t-round)); position: relative; display: flex; align-items: stretch; gap: 3%; padding-top: 4px; }
${S} [data-chart="grid"] { position: absolute; inset: 0 0 0 0; pointer-events: none; background: linear-gradient(var(--t-line) 0 0) 0 25% / 100% 1px no-repeat, linear-gradient(var(--t-line) 0 0) 0 50% / 100% 1px no-repeat, linear-gradient(var(--t-line) 0 0) 0 75% / 100% 1px no-repeat, linear-gradient(var(--t-line) 0 0) 0 100% / 100% 1px no-repeat; mask: repeating-linear-gradient(90deg, #000 0 2px, transparent 2px 5px); opacity: 0.8; }
${S} [data-chart="col"] { position: relative; flex: 1; display: flex; align-items: flex-end; justify-content: center; gap: var(--bar-gap); transition: opacity var(--t-dur) var(--t-ease); }
${S} [data-chart="bars"][data-stacked] [data-chart="col"] { flex-direction: column-reverse; align-items: stretch; justify-content: flex-start; }
${S} [data-chart="bars"]:not([data-stacked]) [data-chart="bar"] { flex: 1; }
${S} [data-chart="bar"] { display: block; min-height: 2px; background: var(--c); transition: height var(--t-dur-slow) var(--t-ease); animation: t-rise calc(var(--t-dur-slow) * 1.6) var(--t-ease) both; animation-delay: calc(var(--i, 0) * 28ms); }
${S} [data-chart="bars"]:not([data-stacked]) [data-chart="bar"], ${S} [data-chart="bars"][data-stacked] [data-chart="bar"]:last-child { border-radius: var(--bar-r) var(--bar-r) 0 0; }
${S} [data-chart="bars"]:has([data-chart="col"]:hover) [data-chart="col"]:not(:hover) { opacity: 0.45; }
@keyframes t-rise { from { clip-path: inset(100% -8px 0 -8px); } to { clip-path: inset(-8px -8px 0 -8px); } }
${S} [data-chart="line"] [data-chart="stroke"] { fill: none; stroke: var(--c); stroke-width: 2; stroke-linejoin: round; stroke-linecap: round; }
${S} [data-chart="dot"] { position: absolute; width: 8px; height: 8px; translate: -50% -50%; border-radius: 50%; background: var(--c); box-shadow: 0 0 0 3px var(--t-surface); }
${S} [data-chart="donut"] circle { fill: none; stroke-width: 5; }
${S} [data-chart="track"] { stroke: var(--t-well); }
${S} [data-chart="ring"] { stroke: transparent; stroke-width: 0.4 !important; }
${S} [data-chart="arc"] { stroke: var(--c); transition: stroke-width var(--t-dur) var(--t-ease); }
${S} [data-chart="donut"]:has([data-chart="arc"]:hover) [data-chart="arc"]:not(:hover) { opacity: 0.5; }
${S} [data-chart="heatmap"] { gap: 3px; }
${S} [data-chart="cell"] { aspect-ratio: 1; border-radius: calc(2px * var(--t-round)); background: var(--t-well); }
${S} [data-chart="cell"][data-level="1"] { background: color-mix(in oklab, var(--t-chart-1) 30%, var(--t-well)); }
${S} [data-chart="cell"][data-level="2"] { background: color-mix(in oklab, var(--t-chart-1) 55%, var(--t-well)); }
${S} [data-chart="cell"][data-level="3"] { background: color-mix(in oklab, var(--t-chart-1) 80%, var(--t-well)); }
${S} [data-chart="cell"][data-level="4"] { background: var(--t-chart-1); }
@media (prefers-reduced-motion: reduce) { ${S} [data-chart="bar"] { animation: none; } }
${S} [data-dot] { display: inline-block; width: 8px; height: 8px; border-radius: calc(4px * var(--t-round)); flex: none; }
${S} [data-dot="1"] { background: var(--t-chart-1); } ${S} [data-dot="2"] { background: var(--t-chart-2); } ${S} [data-dot="3"] { background: var(--t-chart-3); } ${S} [data-dot="4"] { background: var(--t-chart-4); } ${S} [data-dot="5"] { background: var(--t-chart-5); }
${S} [data-slot="icon-tile"] { flex: none; display: inline-grid; place-items: center; width: calc(var(--t-control) * 0.95); height: calc(var(--t-control) * 0.95); border-radius: var(--t-ctl-radius); background: var(--t-well); color: var(--t-ink); }
${S} [data-slot="icon-tile"] svg { width: 17px; height: 17px; }
${S} [data-slot="icon-tile"][data-tone="accent"] { background: var(--t-accent); color: var(--t-on-accent); }
${S} [data-slot="nav-item"] { all: unset; box-sizing: border-box; display: flex; align-items: center; gap: 10px; width: 100%; height: calc(var(--t-control) * 0.9); padding: 0 10px; border-radius: var(--t-item-radius); color: var(--t-muted); font-weight: 500; cursor: pointer; transition: background-color var(--t-dur-fast) var(--t-ease), color var(--t-dur-fast) var(--t-ease); }
${S} [data-slot="nav-item"] svg { width: 16px; height: 16px; flex: none; }
${S} [data-slot="nav-item"]:hover { color: var(--t-ink); background: color-mix(in oklab, var(--t-well) 60%, transparent); }
${S} [data-slot="nav-item"][aria-current="page"] { background: var(--t-hl); color: var(--t-hl-ink); }
${S} [data-slot="nav-item"] [data-slot="badge"] { margin-left: auto; }
${S} [data-slot="list"] { display: grid; margin: 0; padding: 0; list-style: none; }
${S} [data-slot="list"] > li { display: flex; align-items: center; gap: 12px; min-height: calc(var(--t-control) * 1.25); }
${S} [data-slot="list"] > li + li { border-top: 1px solid var(--t-line); }
${S} [data-slot="accordion-item"] + [data-slot="accordion-item"] { border-top: 1px solid var(--t-line); }
${S} [data-slot="accordion-header"] { margin: 0; }
${S} [data-slot="accordion-trigger"] { all: unset; box-sizing: border-box; display: flex; width: 100%; align-items: center; justify-content: space-between; gap: 12px; min-height: calc(var(--t-control) * 1.2); font-weight: 500; cursor: pointer; }
${S} [data-slot="accordion-trigger"] svg { width: 16px; height: 16px; color: var(--t-muted); transition: rotate var(--t-dur) var(--t-ease); }
${S} [data-slot="accordion-trigger"]:is([data-open], [data-panel-open]) svg { rotate: 180deg; }
${S} [data-slot="accordion-panel"] { overflow: hidden; height: var(--accordion-panel-height); color: var(--t-muted); transition: height var(--t-dur) var(--t-ease); }
${S} [data-slot="accordion-panel"][data-starting-style], ${S} [data-slot="accordion-panel"][data-ending-style] { height: 0; }
${S} [data-slot="accordion-panel"] > p { margin: 0; padding-bottom: 14px; }
${S} [data-slot="otp-input"] { display: flex; gap: 8px; }
${S} [data-slot="otp-input-slot"] { all: unset; box-sizing: border-box; width: calc(var(--t-control) * 1.05); height: calc(var(--t-control) * 1.2); text-align: center; border-radius: var(--t-ctl-radius); background: var(--t-surface); box-shadow: var(--t-field-edge); font: inherit; font-size: calc(var(--t-size) * 1.2); font-weight: 600; font-variant-numeric: tabular-nums; }
${S} [data-slot="otp-input-slot"]:focus { box-shadow: inset 0 0 0 1px var(--t-accent), 0 0 0 3px color-mix(in oklab, var(--t-accent) 18%, transparent); }
${S} [data-slot="menu-item"][data-highlighted], ${S} [data-slot="menu-checkbox-item"][data-highlighted], ${S} [data-slot="menu-radio-item"][data-highlighted], ${S} [data-slot="select-item"][data-highlighted] { background: var(--t-hl); color: var(--t-hl-ink); }
${S} [data-slot="menu-item"][data-highlighted] svg, ${S} [data-slot="select-item"][data-highlighted] [data-slot="select-item-indicator"] { color: inherit; }
${S} [data-slot="menu-shortcut"] { margin-left: auto; color: var(--t-muted); font-size: calc(var(--t-size) * 0.85); }
${S} [data-slot="menu-item"][data-highlighted] [data-slot="menu-shortcut"] { color: inherit; opacity: 0.7; }
${S} [data-slot="menu-separator"] { height: 1px; margin: 4px 6px; background: var(--t-line); }
${S} [data-slot="menu-content"], ${S} [data-slot="select-content"], ${S} :is([data-slot="popover-content"], [data-slot="hover-card-content"]) { border-radius: var(--t-pop-radius); }
${S} [data-slot="menu-item"], ${S} [data-slot="select-item"], ${S} [data-slot="menu-checkbox-item"], ${S} [data-slot="menu-radio-item"] { border-radius: var(--t-item-radius); }
${S} [data-slot="rating"] { display: inline-flex; gap: 2px; }
${S} [data-slot="rating-item"] { all: unset; cursor: pointer; color: var(--t-line); display: inline-grid; }
${S} [data-slot="rating-item"] svg { width: 22px; height: 22px; }
${S} [data-slot="rating-item"][data-filled], ${S} [data-slot="rating-item"][data-highlighted] { color: var(--t-accent); }
${S} [data-slot="spinner"] { width: 16px; height: 16px; border-radius: 50%; border: 2px solid var(--t-line); border-top-color: var(--t-accent); animation: t-spin 0.8s linear infinite; }
${S} [data-slot="dial"] { position: relative; width: 176px; aspect-ratio: 1; margin: 0 auto; touch-action: none; cursor: grab; outline: none; border-radius: 50%; -webkit-tap-highlight-color: transparent; }
${S} [data-slot="dial"][data-dragging] { cursor: grabbing; }
${S} [data-slot="dial"]:focus-visible { outline: 2px solid color-mix(in oklab, var(--t-accent) 50%, transparent); outline-offset: 2px; }
${S} [data-slot="dial"] svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
${S} [data-dial="track"], ${S} [data-dial="fill"] { fill: none; stroke-width: 7; stroke-linecap: round; transform: rotate(135deg); transform-origin: 60px 60px; }
${S} [data-dial="track"] { stroke: var(--t-well); stroke-dasharray: 270 360; }
${S} [data-dial="fill"] { stroke: var(--t-accent); transition: stroke-dasharray var(--t-dur) var(--t-ease); }
${S} [data-dial="ticks"] line { stroke: var(--t-muted); stroke-width: 1; stroke-linecap: round; opacity: 0.35; transition: stroke var(--t-dur-fast) var(--t-ease), opacity var(--t-dur-fast) var(--t-ease); }
${S} [data-dial="ticks"] line[data-long] { opacity: 0.6; }
${S} [data-dial="ticks"] line[data-on] { stroke: var(--t-accent); opacity: 0.9; }
${S} [data-dial="knob"] { position: absolute; inset: 0; pointer-events: none; transition: rotate var(--t-dur) var(--t-ease); }
${S} [data-slot="dial"][data-dragging] :is([data-dial="knob"], [data-dial="fill"]) { transition-duration: 60ms; }
${S} [data-dial="knob"] i { position: absolute; left: 50%; top: 10%; width: 14px; height: 14px; margin: -7px 0 0 -7px; border-radius: 50%; background: var(--t-surface); box-shadow: 0 0 0 1px var(--t-line), 0 1px 3px rgb(0 0 0 / 0.25); }
${S} [data-dial="readout"] { position: absolute; inset: 0; display: grid; place-content: center; gap: 3px; text-align: center; pointer-events: none; }
${S} [data-dial="value"] { font-family: var(--t-head-font); font-weight: var(--t-head-weight); font-size: calc(var(--t-size) * 2.5); line-height: 1; letter-spacing: calc(var(--t-tracking) * 2); font-variant-numeric: tabular-nums; }
${S} [data-dial="value"] small { margin-left: 1px; font-size: 0.5em; vertical-align: top; color: var(--t-muted); }
${S} [data-dial="label"] { font-size: calc(var(--t-size) * 0.78); color: var(--t-muted); }
${S} [data-slot="cover"] { position: relative; flex: none; width: 64px; height: 64px; overflow: hidden; isolation: isolate; border-radius: var(--t-ctl-radius); }
${S} [data-cover="art"] { position: absolute; inset: 0; border-radius: inherit; background: radial-gradient(80% 80% at 20% 15%, var(--t-chart-3), transparent 70%), radial-gradient(90% 90% at 90% 90%, var(--t-chart-1), transparent 70%), var(--t-chart-2); }
${S} [data-cover="art"]::before, ${S} [data-cover="art"]::after { content: ""; position: absolute; pointer-events: none; }
${S} [data-cover="eq"] { position: absolute; left: 6px; bottom: 6px; z-index: 1; display: flex; align-items: flex-end; gap: 2px; height: 11px; padding: 3px 4px; border-radius: 4px; background: rgb(0 0 0 / 0.38); backdrop-filter: blur(6px); opacity: 0; transition: opacity var(--t-dur) var(--t-ease); }
${S} [data-cover="eq"] i { width: 2px; height: 100%; border-radius: 1px; background: #fff; transform-origin: bottom; scale: 1 0.3; }
${S} [data-slot="cover"][data-playing] [data-cover="eq"] { opacity: 1; }
${S} [data-slot="cover"][data-playing] [data-cover="eq"] i { animation: t-eq 0.9s ease-in-out infinite alternate; }
${S} [data-slot="cover"][data-playing] [data-cover="eq"] i:nth-child(2) { animation-duration: 0.62s; animation-delay: -0.3s; }
${S} [data-slot="cover"][data-playing] [data-cover="eq"] i:nth-child(3) { animation-duration: 0.8s; animation-delay: -0.5s; }
${S} [data-slot="cover"][data-playing] [data-cover="eq"] i:nth-child(4) { animation-duration: 0.7s; animation-delay: -0.15s; }
@keyframes t-eq { from { scale: 1 0.22; } to { scale: 1 1; } }
@media (prefers-reduced-motion: reduce) { ${S} [data-slot="cover"] * { animation: none !important; } ${S} [data-cover="eq"] i:nth-child(odd) { scale: 1 0.7; } }
${S} [data-slot="pay-card"] { --rx: 0deg; --ry: 0deg; --mx: 50%; --my: 30%; --chip: linear-gradient(135deg, #f5dd94, #c99f45 42%, #f2d58c 58%, #a47c2c); all: unset; box-sizing: border-box; position: relative; display: block; width: 100%; aspect-ratio: 1.586; perspective: 1100px; cursor: pointer; color: #fff; font-variant-numeric: tabular-nums; -webkit-tap-highlight-color: transparent; }
${S} [data-slot="pay-card"]:focus-visible { outline: 2px solid var(--t-accent-ink); outline-offset: 3px; border-radius: var(--t-radius-inner); }
${S} [data-slot="pay-card-inner"] { position: absolute; inset: 0; display: block; transform-style: preserve-3d; transform: rotateX(var(--rx)) rotateY(calc(var(--ry) + var(--flip, 0deg))); transition: transform 720ms cubic-bezier(0.2, 0.9, 0.25, 1), scale 160ms ease-out; }
${S} [data-slot="pay-card"][data-tracking] [data-slot="pay-card-inner"] { transition: transform 140ms ease-out, scale 160ms ease-out; }
${S} [data-slot="pay-card"][data-flipped] { --flip: 180deg; }
${S} [data-slot="pay-card"]:active [data-slot="pay-card-inner"] { scale: 0.985; }
${S} [data-face] { position: absolute; inset: 0; display: flex; flex-direction: column; justify-content: space-between; padding: 14px 16px 13px; border-radius: var(--t-radius-inner); overflow: hidden; backface-visibility: hidden; -webkit-backface-visibility: hidden; isolation: isolate; box-sizing: border-box; }
${S} [data-face="back"] { transform: rotateY(180deg); justify-content: flex-start; gap: 9px; padding: 0 0 12px; }
${S} [data-face]::after { content: ""; position: absolute; inset: 0; z-index: 5; pointer-events: none; background: radial-gradient(75% 95% at var(--mx) var(--my), rgb(255 255 255 / 0.3), transparent 55%); mix-blend-mode: overlay; opacity: 0; transition: opacity 300ms ease-out; }
${S} [data-face] [data-part="top"], ${S} [data-face] [data-part="middle"], ${S} [data-face] [data-part="bottom"] { position: relative; z-index: 2; display: flex; align-items: center; justify-content: space-between; gap: 12px; }
${S} [data-face] [data-part="bottom"] { align-items: flex-end; justify-content: flex-start; gap: 18px; }
${S} [data-part="bank"] { display: inline-flex; align-items: center; gap: 6px; font-size: 13px; font-weight: 650; letter-spacing: 0.01em; }
${S} [data-part="bank-mark"] { width: 12px; height: 12px; fill: currentColor; }
${S} [data-slot="pay-contactless"] { width: 20px; height: 20px; stroke: currentColor; opacity: 0.85; }
${S} [data-slot="pay-chip"] { position: relative; display: block; flex: none; width: 38px; height: 28px; border-radius: 5px; background: var(--chip); box-shadow: inset 0 0 0 0.5px rgb(0 0 0 / 0.35), inset 0 1px 0 rgb(255 255 255 / 0.5), 0 1px 1px rgb(0 0 0 / 0.25); }
${S} [data-slot="pay-chip"] svg { position: absolute; inset: 0; width: 100%; height: 100%; stroke: rgb(60 40 0 / 0.38); }
${S} [data-part="balance"] { display: grid; gap: 1px; text-align: right; }
${S} [data-face] [data-part="caption"] { font-size: 9px; font-weight: 500; letter-spacing: 0.1em; text-transform: uppercase; opacity: 0.66; }
${S} [data-part="amount"] { font-size: 19px; font-weight: 650; letter-spacing: -0.01em; }
${S} [data-part="number"] { position: relative; z-index: 2; display: flex; gap: 11px; font-family: ui-monospace, "SF Mono", Menlo, monospace; font-size: 14px; letter-spacing: 0.12em; text-shadow: 0 1px 0 rgb(0 0 0 / 0.35), 0 -0.5px 0 rgb(255 255 255 / 0.25); }
${S} [data-part="holder"] { display: grid; gap: 1px; font-size: 11px; font-weight: 550; letter-spacing: 0.05em; text-transform: uppercase; white-space: nowrap; }
${S} [data-face] [data-part="network"] { margin-left: auto; display: flex; align-items: center; }
${S} [data-network] { display: block; height: 22px; width: auto; }
${S} [data-network="visa"] { display: none; height: 17px; }
${S} [data-part="frost"] { position: absolute; inset: 0; z-index: 6; display: grid; place-content: center; justify-items: center; gap: 6px; font-size: 12px; font-weight: 650; letter-spacing: 0.08em; text-transform: uppercase; color: #fff; background: linear-gradient(135deg, rgb(255 255 255 / 0.28), rgb(210 230 255 / 0.1)); backdrop-filter: blur(5px) saturate(0.5); -webkit-backdrop-filter: blur(5px) saturate(0.5); text-shadow: 0 1px 2px rgb(0 0 0 / 0.3); animation: t-frost 420ms ease-out; }
${S} [data-part="frost"] svg { width: 26px; height: 26px; animation: t-flake 900ms cubic-bezier(0.2, 0.9, 0.25, 1); }
@keyframes t-frost { from { opacity: 0; } }
@keyframes t-flake { from { rotate: -90deg; scale: 0.6; } }
${S} [data-part="stripe"] { display: block; height: 21%; margin-top: 11%; flex: none; background: linear-gradient(180deg, #0c0c0e, #2b2b30 45%, #0a0a0b); }
${S} [data-part="signature"] { display: flex; align-items: center; height: 26px; margin: 0 16px; flex: none; border-radius: 3px; overflow: hidden; color: #2b2b2b; background: repeating-linear-gradient(-45deg, #f6f3ea 0 4px, #ebe6d8 4px 8px); }
${S} [data-part="scrawl"] { flex: 1; padding-left: 10px; font-family: "Snell Roundhand", "Segoe Script", "Brush Script MT", cursive; font-size: 15px; font-style: italic; }
${S} [data-part="cvv"] { display: grid; place-items: center; height: 100%; padding: 0 10px; background: #fff; font-family: ui-monospace, Menlo, monospace; font-size: 12px; font-style: italic; letter-spacing: 0.1em; }
${S} [data-part="fine"] { margin: 0 16px; font-size: 7.5px; line-height: 1.4; opacity: 0.6; }
${S} [data-part="back-row"] { display: flex; align-items: center; margin: auto 16px 0; }
${S} [data-part="hologram"] { width: 34px; height: 24px; border-radius: 4px; background: conic-gradient(from calc(var(--ry) * 10), #ff9ad9, #9af2ff, #cbff9a, #ffe79a, #ff9ad9); box-shadow: inset 0 0 0 0.5px rgb(255 255 255 / 0.6); opacity: 0.85; }
@media (prefers-reduced-motion: reduce) { ${S} [data-slot="pay-card-inner"] { transition: none; } ${S} [data-part="frost"], ${S} [data-part="frost"] svg { animation: none; } }
@keyframes t-spin { to { rotate: 360deg; } }
@media (prefers-reduced-motion: reduce) { ${S} [data-slot="spinner"] { animation-duration: 2.4s; } }
`;

// ------------------------------------------------------------------ Ink

const ink = (S: string, c: Config) => {
  const { N } = palette(c);
  return `
${S} {
  --ink-paper: ${N(0.995)};
  --ink-graphite: ${N(0.235)};
  --ink-body: light-dark(var(--ink-paper), var(--ink-graphite));
  --ink-body-hi: light-dark(color-mix(in oklab, var(--ink-paper), black 5%), color-mix(in oklab, var(--ink-graphite), white 7%));
  --ink-text: light-dark(var(--t-ink), #fff);
  --ink-shell: inset 0 1px 0 light-dark(#fff, rgb(255 255 255 / 0.09)), inset 0 0 0 1px light-dark(rgb(0 0 0 / 0.09), rgb(255 255 255 / 0.05)), inset 0 -7px 10px -7px light-dark(rgb(0 0 0 / 0.07), rgb(0 0 0 / 0.5));
  --ink-drop: 0 1px 2px light-dark(rgb(0 0 0 / 0.06), rgb(0 0 0 / 0.3)), 0 8px 20px -10px light-dark(rgb(0 0 0 / 0.2), rgb(0 0 0 / 0.65));
  --ink-1: light-dark(oklch(0.64 0.19 48), oklch(0.76 0.17 52));
  --ink-2: light-dark(oklch(0.6 0.21 355), oklch(0.74 0.17 355));
  --ink-3: light-dark(oklch(0.7 0.16 88), oklch(0.85 0.16 92));
  --ink-4: light-dark(oklch(0.58 0.21 27), oklch(0.72 0.18 25));
  --ink-5: light-dark(oklch(0.56 0.22 295), oklch(0.74 0.16 295));
  --ink-6: light-dark(oklch(0.58 0.19 258), oklch(0.74 0.15 255));
  --ink-7: light-dark(oklch(0.6 0.17 150), oklch(0.78 0.18 150));
  --ink-8: light-dark(oklch(0.62 0.12 210), oklch(0.8 0.12 205));
}
${S} [data-slot="card"] { background: var(--t-surface); box-shadow: 0 0 0 1px var(--t-line); }
${S} [data-slot="button"]:not([data-variant]), ${S} [data-slot="menu-trigger"], ${S} [data-slot="popover-trigger"], ${S} [data-slot="select-trigger"], ${S} [data-slot="toggle-group"], ${S} [data-slot="tabs-list"], ${S} [data-slot="segmented-control"] {
  background: var(--ink-body); color: var(--ink-text); box-shadow: var(--ink-shell), var(--ink-drop);
}
${S} [data-slot="select-trigger"] svg, ${S} [data-slot="select-trigger"][data-placeholder] { color: color-mix(in oklab, var(--ink-text) 60%, transparent); }
${S} [data-slot="tabs-list"], ${S} [data-slot="segmented-control"] { border-radius: calc(var(--t-ctl-radius) + 3px); }
${S} [data-slot="tabs-indicator"], ${S} [data-slot="segmented-control-indicator"] { background: var(--ink-body-hi); box-shadow: inset 0 1px 0 light-dark(#fff, rgb(255 255 255 / 0.08)), 0 0 0 1px light-dark(rgb(0 0 0 / 0.08), rgb(255 255 255 / 0.04)); }
${S} [data-slot="tabs-tab"], ${S} [data-slot="segmented-control-item"] { color: color-mix(in oklab, var(--ink-text) 65%, transparent); }
${S} [data-slot="tabs-tab"][data-selected], ${S} [data-slot="segmented-control-item"][data-checked], ${S} [data-slot="tabs-tab"]:hover, ${S} [data-slot="segmented-control-item"]:hover { color: var(--ink-text); }
${S} [data-slot="toggle"] { color: color-mix(in oklab, var(--ink-text) 72%, transparent); }
${S} [data-slot="toggle"][data-pressed] { background: var(--ink-body-hi); color: var(--ink-text); box-shadow: inset 0 1px 0 light-dark(#fff, rgb(255 255 255 / 0.08)); }
${S} [data-slot="toggle"]:nth-child(8n+1) svg { color: var(--ink-1); } ${S} [data-slot="toggle"]:nth-child(8n+2) svg { color: var(--ink-2); } ${S} [data-slot="toggle"]:nth-child(8n+3) svg { color: var(--ink-3); } ${S} [data-slot="toggle"]:nth-child(8n+4) svg { color: var(--ink-6); } ${S} [data-slot="toggle"]:nth-child(8n+5) svg { color: var(--ink-5); }
${S} [data-slot="menu-content"], ${S} [data-slot="select-content"], ${S} :is([data-slot="popover-content"], [data-slot="hover-card-content"]) {
  background: color-mix(in oklab, var(--ink-body) var(--t-menu-a), transparent); color: var(--ink-text);
  box-shadow: var(--ink-shell), var(--ink-drop);
  clip-path: inset(0 0 0 0 round var(--t-pop-radius));
  transition: clip-path calc(var(--t-dur) * 1.3) var(--t-ease), opacity var(--t-dur-fast) ease-out, translate calc(var(--t-dur) * 1.3) var(--t-ease);
}
${S} :is([data-slot="menu-content"], [data-slot="select-content"], :is([data-slot="popover-content"], [data-slot="hover-card-content"]))[data-starting-style] { opacity: 0; scale: 1; translate: 0 -6px; clip-path: inset(0 0 100% 0 round var(--t-pop-radius)); }
${S} :is([data-slot="menu-content"], [data-slot="select-content"], :is([data-slot="popover-content"], [data-slot="hover-card-content"]))[data-side="top"][data-starting-style] { translate: 0 6px; clip-path: inset(100% 0 0 0 round var(--t-pop-radius)); }
${S} :is([data-slot="menu-content"], [data-slot="select-content"], :is([data-slot="popover-content"], [data-slot="hover-card-content"]))[data-ending-style] { opacity: 0; scale: 1; clip-path: inset(0 0 100% 0 round var(--t-pop-radius)); }
${S} [data-slot="menu-item"]:nth-child(8n+1) svg { color: var(--ink-1); } ${S} [data-slot="menu-item"]:nth-child(8n+2) svg { color: var(--ink-2); } ${S} [data-slot="menu-item"]:nth-child(8n+3) svg { color: var(--ink-3); } ${S} [data-slot="menu-item"]:nth-child(8n+4) svg { color: var(--ink-6); } ${S} [data-slot="menu-item"]:nth-child(8n+5) svg { color: var(--ink-5); } ${S} [data-slot="menu-item"]:nth-child(8n+6) svg { color: var(--ink-7); }
${S} [data-slot="nav-item"]:nth-child(8n+1) svg { color: var(--ink-1); } ${S} [data-slot="nav-item"]:nth-child(8n+2) svg { color: var(--ink-6); } ${S} [data-slot="nav-item"]:nth-child(8n+3) svg { color: var(--ink-7); } ${S} [data-slot="nav-item"]:nth-child(8n+4) svg { color: var(--ink-2); } ${S} [data-slot="nav-item"]:nth-child(8n+5) svg { color: var(--ink-5); } ${S} [data-slot="nav-item"]:nth-child(8n+6) svg { color: var(--ink-3); }
${S} [data-slot="icon-tile"] { background: var(--ink-body); box-shadow: var(--ink-shell), var(--ink-drop); }
${S} [data-ink-tone="1"] { color: var(--ink-1); } ${S} [data-ink-tone="2"] { color: var(--ink-2); } ${S} [data-ink-tone="3"] { color: var(--ink-3); } ${S} [data-ink-tone="4"] { color: var(--ink-6); } ${S} [data-ink-tone="5"] { color: var(--ink-5); } ${S} [data-ink-tone="6"] { color: var(--ink-7); }
${c.menuAccent === "subtle" ? `${S} :is([data-slot="menu-item"], [data-slot="select-item"], [data-slot="nav-item"][aria-current="page"])[data-highlighted], ${S} [data-slot="nav-item"][aria-current="page"] { background: var(--ink-body-hi); color: var(--ink-text); }` : ""}
${S} [data-slot="tooltip-content"] { background: var(--ink-body); color: var(--ink-text); box-shadow: var(--ink-shell), var(--ink-drop); }
${S} [data-slot="switch"] { background: var(--ink-body); box-shadow: var(--ink-shell); }
${S} [data-slot="switch"][data-checked] { background: var(--t-accent); box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.12), inset 0 -6px 10px -6px rgb(0 0 0 / 0.3); }
${S} [data-slot="slider-track"], ${S} [data-slot="progress-track"], ${S} [data-slot="meter-track"] { box-shadow: inset 0 1px 2px rgb(0 0 0 / 0.08); }
${S} [data-slot="slider-thumb"] { background: var(--ink-body); box-shadow: var(--ink-shell), var(--ink-drop); }
${S} [data-chart="bars"] { --bar-r: calc(7px * var(--t-round)); }
${S} [data-chart="grid"] { background: none; }
${S} [data-chart="bars"]::after { content: ""; position: absolute; inset: auto 0 -3px 0; height: 3px; border-radius: 3px; background: var(--ink-body); box-shadow: var(--ink-shell); }
${S} [data-chart="bar"] { background: linear-gradient(180deg, color-mix(in oklab, var(--c), white 14%), var(--c) 45%); box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.28); }
${S} [data-chart="bars"][data-stacked] [data-chart="bar"]:first-child, ${S} [data-chart="bars"]:not([data-stacked]) [data-chart="bar"] { position: relative; }
${S} [data-chart="bars"][data-stacked] [data-chart="bar"]:first-child::before, ${S} [data-chart="bars"][data-stacked] [data-chart="bar"]:first-child::after, ${S} [data-chart="bars"]:not([data-stacked]) [data-chart="bar"]::before, ${S} [data-chart="bars"]:not([data-stacked]) [data-chart="bar"]::after { content: ""; position: absolute; bottom: 0; width: 5px; height: 5px; background: radial-gradient(circle at var(--fx) 0, transparent 4.6px, var(--c) 5px); }
${S} [data-chart="bar"]::before { --fx: 0; right: 100%; }
${S} [data-chart="bar"]::after { --fx: 100%; left: 100%; }
${S} [data-chart="line"] [data-chart="stroke"] { stroke-width: 2.75; }
${S} [data-chart="dot"] { width: 10px; height: 10px; background: var(--c); box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.35), 0 0 0 3px var(--t-surface), 0 2px 6px -1px color-mix(in oklab, var(--c) 60%, transparent); }
${S} [data-chart="donut"] circle[data-chart="arc"] { stroke-width: 6.5; }
${S} [data-chart="track"] { stroke-width: 6.5 !important; }
${S} [data-chart="donut"] { filter: drop-shadow(0 1px 0 light-dark(rgb(255 255 255 / 0.9), rgb(255 255 255 / 0.06))) drop-shadow(0 6px 10px light-dark(rgb(0 0 0 / 0.1), rgb(0 0 0 / 0.45))); }
${S} [data-chart="cell"] { border-radius: calc(3px * var(--t-round)); box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.18); }
${S} [data-slot="progress-indicator"], ${S} [data-slot="meter-indicator"] { background: linear-gradient(180deg, color-mix(in oklab, var(--t-accent), white 16%), var(--t-accent)); box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.3); }
${S} [data-slot="progress-track"], ${S} [data-slot="meter-track"] { height: 8px; background: var(--ink-body); box-shadow: var(--ink-shell); }
${S} [data-slot="pay-card"] { color: var(--ink-text); }
${S} [data-face] { background: var(--ink-body); box-shadow: var(--ink-shell), var(--ink-drop); }
${S} [data-face="front"] { isolation: isolate; }
${S} [data-face="front"]::before { content: ""; position: absolute; z-index: -1; inset: 0; border-radius: inherit; pointer-events: none; background:
    radial-gradient(circle at 63% 76%, light-dark(rgb(255 255 255 / 0.9), rgb(255 255 255 / 0.16)) 0 1.2px, transparent 1.8px),
    radial-gradient(circle at 64% 78%, var(--ink-body-hi) 0 6px, transparent 6.6px),
    radial-gradient(circle at 104% 112%, transparent 0 47%, light-dark(rgb(255 255 255 / 0.95), rgb(255 255 255 / 0.13)) 47.4%, transparent 48.4%),
    radial-gradient(circle at 104% 112%, var(--ink-body-hi) 0 47.6%, transparent 48%),
    radial-gradient(circle at 104% 112%, light-dark(rgb(0 0 0 / 0.05), rgb(0 0 0 / 0.28)) 0 49%, transparent 54%); }
${S} [data-face="front"] [data-part="number"] { text-shadow: none; }
${S} [data-face="back"] { color: var(--ink-text); }
${S} [data-dial="track"] { stroke: var(--ink-body); stroke-width: 15; filter: drop-shadow(0 1px 0 light-dark(rgb(0 0 0 / 0.1), rgb(255 255 255 / 0.07))); }
${S} [data-dial="fill"] { stroke: var(--ink-text); stroke-width: 15; }
${S} [data-dial="ticks"] { display: none; }
${S} [data-dial="knob"] i { width: 7px; height: 7px; margin: -3.5px 0 0 -3.5px; background: var(--ink-body); box-shadow: inset 0 1px 1px rgb(0 0 0 / 0.25); }
${S} [data-dial="readout"] { inset: 23%; border-radius: 50%; background: var(--ink-body); box-shadow: var(--ink-shell), var(--ink-drop); color: var(--ink-text); }
${S} [data-dial="label"] { color: color-mix(in oklab, var(--ink-text) 55%, transparent); }
${S} [data-cover="art"] { background: var(--ink-body); box-shadow: var(--ink-shell); }
${S} [data-cover="art"]::before { inset: 0 0 auto; height: 34%; background: var(--ink-text); border-radius: 0 0 10px 10px; }
${S} [data-cover="art"]::after { top: 20%; left: 56%; width: 13px; height: 56%; background: linear-gradient(var(--ink-text), var(--ink-text)) 50% 0 / 7px calc(100% - 9px) no-repeat, radial-gradient(circle at 50% calc(100% - 6.5px), var(--ink-text) 6px, transparent 6.6px); transform-origin: top; transition: scale 1.2s cubic-bezier(0.32, 0.72, 0, 1); }
${S} [data-slot="cover"][data-playing] [data-cover="art"]::after { animation: ink-drip 2.6s cubic-bezier(0.45, 0, 0.3, 1) infinite alternate; }
@keyframes ink-drip { from { scale: 1 0.86; } to { scale: 1 1.08; } }
${S} [data-cover="eq"] { left: 7px; background: none; backdrop-filter: none; padding: 0; }
${S} [data-cover="eq"] i { background: var(--ink-text); width: 2.5px; }
${S} [data-slot="spinner"] { border: 0; background: var(--t-ink); animation: ink-blob 1.4s ease-in-out infinite; }
@keyframes ink-blob { 0%, 100% { scale: 0.55; border-radius: 50%; } 35% { scale: 1; border-radius: 42% 58% 55% 45% / 52% 44% 56% 48%; } 70% { scale: 0.85; border-radius: 58% 42% 46% 54% / 44% 56% 44% 56%; rotate: 120deg; } }
${S} [data-slot="list"] > li [data-slot="avatar"] { background: var(--ink-body); box-shadow: var(--ink-shell), var(--ink-drop); font-weight: 600; }
${S} [data-slot="list"] > li:nth-child(4n+1) [data-slot="avatar"] { color: var(--ink-1); }
${S} [data-slot="list"] > li:nth-child(4n+2) [data-slot="avatar"] { color: var(--ink-6); }
${S} [data-slot="list"] > li:nth-child(4n+3) [data-slot="avatar"] { color: var(--ink-7); }
${S} [data-slot="list"] > li:nth-child(4n+4) [data-slot="avatar"] { color: var(--ink-5); }
${S} [data-slot="kbd"] { background: var(--ink-body); color: var(--ink-text); box-shadow: var(--ink-shell); }
@media (hover: hover) and (pointer: fine) {
  ${S} [data-slot="button"]:not([data-variant]):hover:not([data-disabled]), ${S} [data-slot="menu-trigger"]:hover, ${S} [data-slot="select-trigger"]:hover { background: var(--ink-body-hi); }
}
`;
};

// ------------------------------------------------------------------ Dew

/** Dew on a card: highlights and rims of a few beads of water, as radial layers. */
const DROPS = `radial-gradient(circle at calc(60% - 2px) calc(20% - 2.4px), rgb(255 255 255 / 0.85) 0 1.2px, transparent 2.4px),
    radial-gradient(circle at 60% 20%, rgb(255 255 255 / 0.1) 0 4.2px, oklch(var(--t-acc-deep-ch) / 0.35) 6px, transparent 7px),
    radial-gradient(circle at calc(66% - 1px) calc(12% - 1.2px), rgb(255 255 255 / 0.85) 0 0.7px, transparent 1.4px),
    radial-gradient(circle at 66% 12%, rgb(255 255 255 / 0.1) 0 2.2px, oklch(var(--t-acc-deep-ch) / 0.35) 3.2px, transparent 4px)`;

const dew = (S: string, c: Config) => {
  const { N } = palette(c);
  return `
${S} {
  --dv-drop: light-dark(oklch(var(--t-acc-core-ch) / 0.42), rgb(0 0 0 / 0.55));
  --dv-bead:
    radial-gradient(120% 70% at 50% -12%, rgb(255 255 255 / calc(0.4 + var(--dv-hv) * 0.2)), transparent 58%),
    radial-gradient(90% 62% at 50% 118%, oklch(var(--t-acc-hi-ch) / 0.8), transparent 70%),
    linear-gradient(180deg, var(--t-acc-up), var(--t-acc-core) 55%, var(--t-acc-down));
  --dv-bead-shadow: inset 0 0 0 0.75px var(--t-acc-deep), inset 0 1px 0 rgb(255 255 255 / 0.5), inset 0 -2px 4px oklch(var(--t-acc-hi-ch) / 0.55), inset 0 calc(var(--dv-pr) * 3px) calc(var(--dv-pr) * 6px) rgb(0 0 0 / calc(var(--dv-pr) * 0.25)), 0 calc(3px - var(--dv-pr) * 2px) calc(8px - var(--dv-pr) * 5px) -2px var(--dv-drop);
  --dv-white:
    radial-gradient(120% 70% at 50% -12%, rgb(255 255 255 / calc(0.75 + var(--dv-hv) * 0.25)), transparent 60%),
    linear-gradient(180deg, light-dark(#fff, ${N(0.33)}), light-dark(${N(0.955)}, ${N(0.26)}));
  --dv-white-shadow: inset 0 0 0 0.75px light-dark(rgb(0 0 0 / 0.09), rgb(255 255 255 / 0.08)), inset 0 1px 0 light-dark(#fff, rgb(255 255 255 / 0.16)), inset 0 calc(var(--dv-pr) * 3px) calc(var(--dv-pr) * 6px) rgb(0 0 0 / calc(var(--dv-pr) * 0.12)), 0 1px 2px rgb(0 0 0 / 0.08), 0 calc(4px - var(--dv-pr) * 2px) calc(10px - var(--dv-pr) * 6px) -4px light-dark(rgb(0 0 0 / 0.2), rgb(0 0 0 / 0.6));
  --dv-well: inset 0 1px 2px light-dark(rgb(0 0 0 / 0.08), rgb(0 0 0 / 0.45)), inset 0 0 0 1px light-dark(rgb(0 0 0 / 0.04), rgb(255 255 255 / 0.04));
}
${S} [data-slot="card"] { box-shadow: 0 0 0 1px light-dark(rgb(0 0 0 / 0.05), rgb(255 255 255 / 0.06)), 0 1px 2px rgb(0 0 0 / 0.04), 0 14px 34px -14px light-dark(rgb(0 0 0 / 0.14), rgb(0 0 0 / 0.6)); }
${S} :is([data-slot="button"], [data-slot="menu-trigger"], [data-slot="popover-trigger"], [data-slot="toggle"], [data-slot="checkbox"], [data-slot="radio"], [data-slot="switch"], [data-slot="slider-thumb"]) {
  --dv-hv: 0; --dv-pr: 0;
  transition: --dv-hv 160ms ease-out, --dv-pr 120ms ease-out, scale var(--t-dur-fast) var(--t-ease), background-color var(--t-dur-fast), color var(--t-dur-fast);
}
${S} [data-slot="button"]:not([data-variant]), ${S} [data-slot="menu-trigger"], ${S} [data-slot="popover-trigger"] { background: var(--dv-white); box-shadow: var(--dv-white-shadow); }
${S} [data-slot="button"][data-variant="primary"], ${S} [data-slot="badge"][data-tone="accent"], ${S} [data-slot="icon-tile"][data-tone="accent"] {
  background: var(--dv-bead); box-shadow: var(--dv-bead-shadow); color: #fff; text-shadow: 0 1px 1px oklch(var(--t-acc-deep-ch) / 0.7);
}
${S} [data-slot="button"][data-variant="primary"] svg, ${S} [data-slot="badge"][data-tone="accent"] svg { filter: drop-shadow(0 1px 1px oklch(var(--t-acc-deep-ch) / 0.6)); }
${S} [data-slot="button"][data-variant="ghost"] { background: transparent; box-shadow: none; }
${S} [data-slot="button"][data-size="icon"], ${S} [data-slot="avatar"], ${S} [data-slot="slider-thumb"], ${S} [data-slot="switch-thumb"], ${S} [data-slot="radio"] { border-radius: calc(999px * min(1, var(--t-round))); }
${S} [data-slot="button"]:active:not([data-disabled]), ${S} [data-slot="menu-trigger"]:active, ${S} [data-slot="toggle"]:active { --dv-pr: 1; }
${S} [data-slot="badge"] { background: var(--dv-white); box-shadow: var(--dv-white-shadow); }
${S} [data-slot="badge"][data-tone="good"] { background: color-mix(in oklab, var(--t-good) 14%, transparent); box-shadow: inset 0 0 0 0.75px color-mix(in oklab, var(--t-good) 30%, transparent); }
${S} [data-slot="badge"][data-tone="bad"] { background: color-mix(in oklab, var(--t-bad) 14%, transparent); box-shadow: inset 0 0 0 0.75px color-mix(in oklab, var(--t-bad) 30%, transparent); }
${S} [data-slot="avatar"] { background: var(--dv-white); box-shadow: var(--dv-white-shadow); }
${S} [data-slot="input"], ${S} [data-slot="textarea"], ${S} [data-slot="select-trigger"], ${S} [data-slot="otp-input-slot"] { background: var(--t-well); box-shadow: var(--dv-well); }
${S} [data-slot="select-trigger"] { background: var(--dv-white); box-shadow: var(--dv-white-shadow); }
${S} [data-slot="checkbox"], ${S} [data-slot="radio"] { background: var(--dv-white); box-shadow: var(--dv-white-shadow); }
${S} [data-slot="checkbox"][data-checked], ${S} [data-slot="checkbox"][data-indeterminate], ${S} [data-slot="radio"][data-checked] { background: var(--dv-bead); box-shadow: var(--dv-bead-shadow); color: #fff; }
${S} [data-slot="switch"] { background: var(--t-well); box-shadow: var(--dv-well); }
${S} [data-slot="switch"][data-checked] { background: var(--dv-bead); box-shadow: var(--dv-bead-shadow); }
${S} [data-slot="switch-thumb"], ${S} [data-slot="switch-thumb"][data-checked], ${S} [data-slot="slider-thumb"] { --dv-hv: 0; --dv-pr: 0; background: var(--dv-white); box-shadow: var(--dv-white-shadow); }
${S} [data-slot="slider-track"], ${S} [data-slot="progress-track"], ${S} [data-slot="meter-track"] { height: 8px; border-radius: calc(4px * var(--t-round)); background: var(--t-well); box-shadow: var(--dv-well); }
${S} [data-slot="slider-indicator"], ${S} [data-slot="progress-indicator"], ${S} [data-slot="meter-indicator"] { --dv-hv: 0; --dv-pr: 0; background: var(--dv-bead); box-shadow: inset 0 0 0 0.75px var(--t-acc-deep), inset 0 1px 0 rgb(255 255 255 / 0.45); }
${S} [data-slot="tabs-list"], ${S} [data-slot="segmented-control"] { background: var(--t-well); box-shadow: var(--dv-well); border-radius: calc(var(--t-ctl-radius) + 3px); }
${S} [data-slot="tabs-indicator"], ${S} [data-slot="segmented-control-indicator"] { --dv-hv: 0; --dv-pr: 0; background: var(--dv-white); box-shadow: var(--dv-white-shadow); }
${S} [data-slot="toggle-group"] { background: var(--t-well); box-shadow: var(--dv-well); }
${S} [data-slot="toggle"][data-pressed] { background: var(--dv-bead); box-shadow: var(--dv-bead-shadow); color: #fff; }
${S} [data-slot="toggle"][data-pressed] svg { filter: drop-shadow(0 1px 1px oklch(var(--t-acc-deep-ch) / 0.6)); }
${S} [data-slot="menu-content"], ${S} [data-slot="select-content"], ${S} :is([data-slot="popover-content"], [data-slot="hover-card-content"]) { box-shadow: 0 0 0 0.75px light-dark(rgb(0 0 0 / 0.08), rgb(255 255 255 / 0.08)), inset 0 1px 0 light-dark(rgb(255 255 255 / 0.9), rgb(255 255 255 / 0.08)), 0 18px 40px -14px light-dark(rgb(0 0 0 / 0.24), rgb(0 0 0 / 0.7)); }
${S} :is([data-slot="menu-item"], [data-slot="select-item"])[data-highlighted] { --dv-hv: 0; --dv-pr: 0; }
${c.menuAccent === "bold" ? `${S} :is([data-slot="menu-item"], [data-slot="select-item"])[data-highlighted] { background: var(--dv-bead); box-shadow: var(--dv-bead-shadow); color: #fff; text-shadow: 0 1px 1px oklch(var(--t-acc-deep-ch) / 0.6); }` : ""}
${S} [data-slot="nav-item"][aria-current="page"] { --dv-hv: 0; --dv-pr: 0; background: ${c.menuAccent === "bold" ? "var(--dv-bead)" : "var(--dv-white)"}; box-shadow: ${c.menuAccent === "bold" ? "var(--dv-bead-shadow)" : "var(--dv-white-shadow)"}; color: ${c.menuAccent === "bold" ? "#fff" : "var(--t-ink)"}; }
${S} [data-slot="tooltip-content"] { border-radius: calc(999px * min(1, var(--t-round))); padding: 5px 10px; background: var(--dv-white); color: var(--t-ink); box-shadow: var(--dv-white-shadow); --dv-hv: 0; --dv-pr: 0; }
${S} [data-slot="calendar-day"][data-selected]:not([data-range-middle]) { --dv-hv: 0; --dv-pr: 0; background: var(--dv-bead); box-shadow: var(--dv-bead-shadow); color: #fff; }
${S} [data-slot="icon-tile"] { --dv-hv: 0; --dv-pr: 0; background: var(--dv-white); box-shadow: var(--dv-white-shadow); border-radius: calc(999px * min(1, var(--t-round))); }
${S} [data-chart="bars"] { --bar-gap: 2px; --bar-r: calc(999px * min(1, var(--t-round))); gap: 4%; }
${S} [data-chart="grid"] { background: none; }
${S} [data-chart="col"] { padding: 2px; border-radius: calc(999px * min(1, var(--t-round))); background: var(--t-well); box-shadow: var(--dv-well); }
${S} [data-chart="bar"], ${S} [data-chart="bars"] [data-chart="bar"] { border-radius: calc(999px * min(1, var(--t-round))) !important; min-height: 6px;
  background: radial-gradient(130% 40% at 50% 0%, rgb(255 255 255 / 0.5), transparent 70%), linear-gradient(180deg, color-mix(in oklab, var(--c), white 22%), var(--c) 55%, color-mix(in oklab, var(--c), black 12%));
  box-shadow: inset 0 0 0 0.75px color-mix(in oklab, var(--c), black 32%), inset 0 1px 0 rgb(255 255 255 / 0.55), inset 0 -2px 3px color-mix(in oklab, var(--c), white 30%), 0 2px 5px -2px color-mix(in oklab, var(--c) 70%, transparent); }
${S} [data-chart="line"] [data-chart="stroke"] { stroke-width: 2.5; }
${S} [data-chart="line"] svg { filter: drop-shadow(0 3px 4px color-mix(in oklab, var(--c) 40%, transparent)); }
${S} [data-chart="dot"] { width: 12px; height: 12px; background: radial-gradient(120% 70% at 50% -10%, rgb(255 255 255 / 0.65), transparent 60%), linear-gradient(180deg, color-mix(in oklab, var(--c), white 20%), color-mix(in oklab, var(--c), black 10%)); box-shadow: inset 0 0 0 0.75px color-mix(in oklab, var(--c), black 30%), 0 2px 5px -1px color-mix(in oklab, var(--c) 70%, transparent); }
${S} [data-chart="donut"] [data-chart="arc"] { stroke-linecap: round; }
${S} [data-chart="donut"] { filter: drop-shadow(0 3px 5px light-dark(rgb(0 0 0 / 0.12), rgb(0 0 0 / 0.5))); }
${S} [data-chart="cell"] { border-radius: 50%; }
${S} [data-chart="cell"]:not([data-level="0"]) { box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.45), inset 0 0 0 0.5px rgb(0 0 0 / 0.12); }
${S} [data-slot="pay-card"] { --dv-hv: 0; --dv-pr: 0; }
${S} [data-face] { background: ${DROPS}, var(--dv-bead); box-shadow: inset 0 0 0 0.75px var(--t-acc-deep), inset 0 1px 0 rgb(255 255 255 / 0.55), inset 0 -10px 24px oklch(var(--t-acc-hi-ch) / 0.45), 0 12px 26px -12px var(--dv-drop); text-shadow: 0 1px 1px oklch(var(--t-acc-deep-ch) / 0.6); }
${S} [data-slot="pay-chip"] { --chip: radial-gradient(120% 70% at 50% -10%, rgb(255 255 255 / 0.7), transparent 60%), linear-gradient(135deg, #f7e2a2, #cfa54c 45%, #f4dc98 60%, #b08734); border-radius: calc(7px * min(1, var(--t-round))); }
${S} [data-network="mastercard"] { display: none; } ${S} [data-network="visa"] { display: block; filter: drop-shadow(0 1px 1px oklch(var(--t-acc-deep-ch) / 0.6)); }
${S} [data-dial="track"] { stroke: color-mix(in oklab, var(--t-ink) 7%, transparent); stroke-width: 13; }
${S} [data-dial="fill"] { stroke: var(--t-accent); stroke-width: 13; filter: drop-shadow(0 3px 5px color-mix(in oklab, var(--t-accent) 45%, transparent)); }
${S} [data-dial="ticks"] line { stroke-dasharray: 0 20; stroke-width: 2.6; }
${S} [data-dial="ticks"] line:not([data-long]) { display: none; }
${S} [data-dial="knob"] i { width: 26px; height: 26px; margin: -13px 0 0 -13px; background: var(--dv-bead); box-shadow: var(--dv-bead-shadow); }
${S} [data-dial="knob"] i::after { content: ""; position: absolute; left: 22%; top: 16%; width: 38%; height: 26%; border-radius: 50%; background: rgb(255 255 255 / 0.85); rotate: -24deg; filter: blur(0.4px); }
${S} [data-slot="dial"][data-dragging] [data-dial="knob"] i { scale: 1.08 0.94; transition: scale var(--t-dur-fast) var(--t-ease); }
${S} [data-dial="readout"] { inset: 26%; border-radius: 50%; background: var(--dv-white); box-shadow: var(--dv-white-shadow); }
${S} [data-cover="art"] { background: ${DROPS}, var(--dv-white); box-shadow: var(--dv-white-shadow); }
${S} [data-cover="art"]::before { inset: 15px 13px 13px 15px; border-radius: 50%; background: var(--dv-bead); box-shadow: var(--dv-bead-shadow); }
${S} [data-cover="art"]::after { left: 22px; top: 20px; width: 13px; height: 8px; border-radius: 50%; background: rgb(255 255 255 / 0.85); rotate: -24deg; }
${S} [data-slot="cover"][data-playing] [data-cover="art"]::before { animation: dv-breathe 2.4s ease-in-out infinite alternate; }
@keyframes dv-breathe { to { scale: 1.07 0.95; } }
${S} [data-cover="eq"] { left: auto; right: 5px; bottom: 5px; background: none; backdrop-filter: none; padding: 0; }
${S} [data-cover="eq"] i { width: 3px; border-radius: 2px; background: var(--t-accent); }
${S} [data-slot="spinner"] { position: relative; width: 18px; height: 18px; border: 0; background: radial-gradient(circle, transparent 5.4px, color-mix(in oklab, var(--t-ink) 9%, transparent) 5.8px 8.2px, transparent 8.6px); animation: t-spin 1.1s cubic-bezier(0.5, 0.15, 0.5, 0.85) infinite; }
${S} [data-slot="spinner"]::after { content: ""; position: absolute; left: 50%; top: 0; width: 7px; height: 7px; margin-left: -3.5px; border-radius: 50%; background: var(--dv-bead); box-shadow: var(--dv-bead-shadow); }
${S} [data-slot="kbd"] { background: var(--dv-white); box-shadow: var(--dv-white-shadow); border-radius: 7px; }
@media (hover: hover) and (pointer: fine) {
  ${S} [data-slot="button"]:not([data-variant]):hover:not([data-disabled]), ${S} [data-slot="menu-trigger"]:hover, ${S} [data-slot="popover-trigger"]:hover { --dv-hv: 1; background: var(--dv-white); }
  ${S} [data-slot="button"][data-variant="primary"]:hover:not([data-disabled]) { --dv-hv: 1; background: var(--dv-bead); }
}
`;
};

// ------------------------------------------------------------------ Toplight

const toplight = (S: string, c: Config) => {
  const { N } = palette(c);
  return `
${S} {
  --tl-paper: light-dark(${N(1)}, ${N(0.273)});
  --tl-paper-hi: light-dark(${N(0.978)}, ${N(0.305)});
  --tl-well: light-dark(${N(0.96)}, ${N(0.125)});
  --tl-rim: linear-gradient(180deg, light-dark(rgb(0 0 0 / 0.05), rgb(255 255 255 / 0.16)), light-dark(rgb(0 0 0 / 0.13), rgb(255 255 255 / 0)) 62%);
  --tl-shade: inset 0 -8px 12px -8px light-dark(rgb(0 0 0 / 0.05), rgb(0 0 0 / 0.35));
  --tl-drop-sm: 0 1px 2px -0.5px light-dark(rgb(0 0 0 / 0.1), rgb(0 0 0 / 0.4)), 0 6px 14px -8px light-dark(rgb(0 0 0 / 0.16), rgb(0 0 0 / 0.6));
  --tl-drop: 0 2px 4px -1px light-dark(rgb(0 0 0 / 0.06), rgb(0 0 0 / 0.35)), 0 12px 28px -10px light-dark(rgb(0 0 0 / 0.16), rgb(0 0 0 / 0.65));
  --tl-graphite: light-dark(${N(0.25, 2)}, ${N(0.94)});
  --tl-graphite-hi: light-dark(${N(0.31, 2)}, ${N(0.89)});
  --tl-on-graphite: light-dark(#fff, ${N(0.2, 2)});
}
${S} [data-slot="card"], ${S} [data-slot="menu-content"], ${S} [data-slot="select-content"], ${S} :is([data-slot="popover-content"], [data-slot="hover-card-content"]), ${S} :is([data-slot="dialog-content"], [data-slot="alert-dialog-content"], [data-slot="drawer-content"]), ${S} [data-slot="toggle-group"] {
  border: 1px solid transparent;
  background: linear-gradient(color-mix(in oklab, var(--tl-paper) var(--t-menu-a, 100%), transparent), color-mix(in oklab, var(--tl-paper) var(--t-menu-a, 100%), transparent)) padding-box, var(--tl-rim) border-box;
  box-shadow: var(--tl-shade), var(--tl-drop);
}
${S} [data-slot="card"], ${S} :is([data-slot="dialog-content"], [data-slot="alert-dialog-content"], [data-slot="drawer-content"]), ${S} [data-slot="toggle-group"] { --t-menu-a: 100%; }
${S} [data-slot="button"]:not([data-variant]), ${S} [data-slot="menu-trigger"], ${S} [data-slot="popover-trigger"], ${S} [data-slot="select-trigger"] {
  border: 1px solid transparent;
  background: linear-gradient(var(--tl-paper), var(--tl-paper)) padding-box, var(--tl-rim) border-box;
  box-shadow: var(--tl-shade), var(--tl-drop-sm);
}
${S} [data-slot="button"][data-variant="primary"] { background: var(--tl-graphite); color: var(--tl-on-graphite); box-shadow: inset 0 1px 0 light-dark(rgb(255 255 255 / 0.18), rgb(255 255 255 / 0.7)), inset 0 -8px 12px -8px rgb(0 0 0 / 0.3), var(--tl-drop-sm); }
${S} [data-slot="button"][data-variant="ghost"] { background: transparent; box-shadow: none; border: 0; }
${S} [data-slot="button"]:active:not([data-disabled]), ${S} [data-slot="menu-trigger"]:active, ${S} [data-slot="toggle"]:active:not([data-disabled]) { scale: 0.97; translate: none; transition-duration: 150ms; transition-timing-function: ease-out; }
${S} [data-slot="toggle"][data-pressed], ${S} [data-slot="segmented-control-indicator"], ${S} [data-slot="tabs-indicator"], ${S} [data-slot="icon-tile"][data-tone="accent"] {
  background: var(--t-accent); color: var(--t-on-accent); box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.3), 0 1px 2px rgb(0 0 0 / 0.18);
}
${S} [data-slot="segmented-control-item"][data-checked], ${S} [data-slot="tabs-tab"][data-selected] { color: var(--t-on-accent); }
${S} [data-slot="tabs-list"], ${S} [data-slot="segmented-control"], ${S} [data-slot="switch"], ${S} [data-slot="slider-track"], ${S} [data-slot="progress-track"], ${S} [data-slot="meter-track"], ${S} [data-slot="input"], ${S} [data-slot="textarea"], ${S} [data-slot="otp-input-slot"] {
  background: var(--tl-well); box-shadow: inset 0 1px 2px light-dark(rgb(0 0 0 / 0.07), rgb(0 0 0 / 0.5)), inset 0 0 0 1px light-dark(rgb(0 0 0 / 0.06), rgb(255 255 255 / 0.05));
}
${S} [data-slot="switch"][data-checked], ${S} [data-slot="checkbox"][data-checked], ${S} [data-slot="radio"][data-checked] { background: var(--t-accent); box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.3), 0 1px 2px rgb(0 0 0 / 0.15); }
${S} [data-slot="switch-thumb"], ${S} [data-slot="slider-thumb"] { border: 1px solid transparent; background: linear-gradient(var(--tl-paper), var(--tl-paper)) padding-box, var(--tl-rim) border-box; box-shadow: var(--tl-drop-sm); box-sizing: border-box; }
${S} [data-slot="switch-thumb"][data-checked] { background: linear-gradient(#fff, #fff) padding-box, linear-gradient(rgb(255 255 255 / 0.5), rgb(0 0 0 / 0.1)) border-box; }
${S} [data-slot="separator"] { background: repeating-linear-gradient(90deg, var(--t-line) 0 3px, transparent 3px 6px); background-color: transparent; }
${S} [data-slot="separator"][data-orientation="vertical"], ${S} [data-slot="menu-separator"] { background: repeating-linear-gradient(180deg, var(--t-line) 0 3px, transparent 3px 6px); }
${S} [data-slot="menu-separator"] { background: repeating-linear-gradient(90deg, var(--t-line) 0 3px, transparent 3px 6px); }
${S} [data-slot="list"] > li + li { border-top: 1px dashed var(--t-line); }
${S} [data-slot="tooltip-content"] { background: var(--tl-graphite); color: var(--tl-on-graphite); box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.16), var(--tl-drop-sm); }
${S} [data-slot="badge"] { box-shadow: inset 0 1px 0 light-dark(rgb(255 255 255 / 0.8), rgb(255 255 255 / 0.06)), inset 0 0 0 1px var(--t-line); }
${S} [data-slot="icon-tile"] { border: 1px solid transparent; background: linear-gradient(var(--tl-paper), var(--tl-paper)) padding-box, var(--tl-rim) border-box; box-shadow: var(--tl-shade), var(--tl-drop-sm); }
${S} [data-chart="bars"] { --bar-gap: 1px; --bar-r: calc(2.5px * var(--t-round)); }
${S} [data-chart="bar"] { background: linear-gradient(180deg, color-mix(in oklab, var(--c), white 26%), var(--c) 38%, color-mix(in oklab, var(--c), black 16%)); box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.6), inset 0 -8px 10px -8px rgb(0 0 0 / 0.3); }
${S} [data-chart="bars"][data-stacked] [data-chart="bar"]:not(:last-child) { box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.25), inset 0 -8px 10px -8px rgb(0 0 0 / 0.3); }
${S} [data-chart="col"]::before { content: ""; position: absolute; inset: -8px 10% auto; height: 18px; background: radial-gradient(50% 100% at 50% 0%, light-dark(rgb(255 255 255 / 0), rgb(255 255 255 / 0.12)), transparent); opacity: 0; transition: opacity var(--t-dur) var(--t-ease); pointer-events: none; }
${S} [data-chart="col"]:hover::before { opacity: 1; }
${S} [data-chart="line"] svg { filter: drop-shadow(0 -1px 0 light-dark(rgb(255 255 255 / 0.8), rgb(255 255 255 / 0.35))) drop-shadow(0 6px 6px color-mix(in oklab, var(--c) 35%, transparent)); }
${S} [data-chart="dot"] { background: linear-gradient(180deg, color-mix(in oklab, var(--c), white 35%), var(--c)); box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.7), 0 0 0 3px var(--tl-paper), 0 0 0 4px var(--t-line), 0 3px 6px -2px rgb(0 0 0 / 0.35); }
${S} [data-chart="donut"] { filter: drop-shadow(0 -0.6px 0 light-dark(rgb(255 255 255 / 0.95), rgb(255 255 255 / 0.4))) drop-shadow(0 5px 8px light-dark(rgb(0 0 0 / 0.14), rgb(0 0 0 / 0.55))); }
${S} [data-chart="track"] { stroke: var(--tl-well); }
${S} [data-chart="ring"] { stroke: var(--t-line); stroke-dasharray: 0.6 0.9; }
${S} [data-chart="cell"]:not([data-level="0"]) { box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.4); }
${S} [data-slot="progress-indicator"], ${S} [data-slot="meter-indicator"] { background: linear-gradient(180deg, color-mix(in oklab, var(--t-accent), white 24%), var(--t-accent) 45%, color-mix(in oklab, var(--t-accent), black 12%)); box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.55), 0 0 10px -3px var(--t-accent); }
${S} [data-slot="pay-card"] { color: var(--tl-on-graphite); }
${S} [data-face] { border: 1px solid transparent; background: repeating-linear-gradient(90deg, light-dark(rgb(255 255 255 / 0.035), rgb(0 0 0 / 0.025)) 0 1px, transparent 1px 3px) padding-box, linear-gradient(180deg, var(--tl-graphite-hi), var(--tl-graphite)) padding-box, linear-gradient(180deg, rgb(255 255 255 / 0.5), rgb(255 255 255 / 0) 40%) border-box; box-shadow: inset 0 -10px 16px -10px rgb(0 0 0 / 0.35), var(--tl-drop); }
${S} [data-face="front"]::before { content: ""; position: absolute; z-index: 1; top: -1px; left: 50%; width: 56px; height: 2px; translate: -50% 0; border-radius: 0 0 2px 2px; background: var(--t-accent); box-shadow: 0 0 6px color-mix(in oklab, var(--t-accent) 70%, transparent); }
${S} [data-face="front"] [data-part="number"] { padding-top: 9px; border-top: 1px dashed light-dark(rgb(255 255 255 / 0.16), rgb(0 0 0 / 0.14)); text-shadow: none; }
${S} [data-dial="track"] { stroke: var(--tl-well); stroke-width: 5; }
${S} [data-dial="fill"] { stroke: var(--t-accent); stroke-width: 5; filter: drop-shadow(0 0 5px color-mix(in oklab, var(--t-accent) 65%, transparent)); }
${S} [data-dial="ticks"] line[data-on] { filter: drop-shadow(0 0 2px var(--t-accent)); }
${S} [data-dial="knob"] i { width: 4px; height: 16px; margin: -8px 0 0 -2px; border-radius: 2px; background: #fff; box-shadow: 0 0 0 1px color-mix(in oklab, var(--t-accent) 70%, transparent), 0 0 10px var(--t-accent); }
${S} [data-dial="readout"] { inset: 25%; border-radius: 50%; background: radial-gradient(120% 60% at 50% -10%, light-dark(#fff, rgb(255 255 255 / 0.12)), transparent 60%), linear-gradient(var(--tl-paper-hi), var(--tl-paper)); box-shadow: inset 0 1px 0 light-dark(#fff, rgb(255 255 255 / 0.14)), var(--tl-drop); }
${S} [data-cover="art"] { background: linear-gradient(180deg, #2c2d32, #0f1013); }
${S} [data-cover="art"]::before { inset: 4px; border-radius: 50%; background: radial-gradient(circle, #fff 0 1.2px, transparent 1.6px) 50% calc(50% - 5px) / 100% 100% no-repeat, radial-gradient(circle, var(--t-accent) 0 9px, #0b0b0d 9.5px 10.5px, transparent 11px), repeating-radial-gradient(circle, #141518 0 1px, #1d1e22 1px 2px); box-shadow: 0 0 0 1px rgb(255 255 255 / 0.06), 0 2px 6px rgb(0 0 0 / 0.5); }
${S} [data-slot="cover"][data-playing] [data-cover="art"]::before { animation: t-spin 3.2s linear infinite; }
${S} [data-cover="art"]::after { inset: 4px; border-radius: 50%; background: conic-gradient(from 20deg, transparent, rgb(255 255 255 / 0.14) 8%, transparent 18% 50%, rgb(255 255 255 / 0.1) 58%, transparent 68%), linear-gradient(to bottom, rgb(255 255 255 / 0.12), transparent 40%); }
${S} [data-cover="eq"] i { background: var(--t-accent); box-shadow: 0 0 4px var(--t-accent); }
${S} [data-slot="spinner"] { border: 0; background: conic-gradient(from 0deg, transparent 0 25%, var(--t-accent)); mask: radial-gradient(circle, transparent 5.5px, #000 6px); filter: drop-shadow(0 0 3px color-mix(in oklab, var(--t-accent) 70%, transparent)); animation: t-spin 0.85s linear infinite; }
${S} [data-slot="list"] > li [data-slot="avatar"] { background: radial-gradient(120% 60% at 50% -10%, light-dark(#fff, rgb(255 255 255 / 0.14)), transparent 60%), linear-gradient(var(--tl-paper-hi), var(--tl-paper)); box-shadow: inset 0 1px 0 light-dark(#fff, rgb(255 255 255 / 0.16)), var(--tl-drop-sm); }
${S} [data-slot="kbd"] { background: var(--tl-graphite); color: var(--tl-on-graphite); box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.2), 0 1px 0 rgb(0 0 0 / 0.3); }
@media (hover: hover) and (pointer: fine) {
  ${S} [data-slot="button"]:not([data-variant]):hover:not([data-disabled]), ${S} [data-slot="menu-trigger"]:hover, ${S} [data-slot="popover-trigger"]:hover { background: linear-gradient(var(--tl-paper-hi), var(--tl-paper-hi)) padding-box, var(--tl-rim) border-box; }
  ${S} [data-slot="button"][data-variant="primary"]:hover:not([data-disabled]) { background: var(--tl-graphite-hi); }
}
`;
};

// ------------------------------------------------------------------ Chamfer

// Every surface is a chamfer: corners cut flat at 45° with corner-shape: bevel. The cuts are
// facets under a light from above, metal is grain over a brushed rim, and the accent lives in
// "volt": the theme colour as a lit glass bar, brighter where the light lands.
const GRAIN = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="140" height="140"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.95" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0.55 0"/></filter><rect width="140" height="140" filter="url(#n)"/></svg>`,
)}")`;
const FACETS = `radial-gradient(circle at 0 0, rgb(255 255 255 / calc(0.55 + var(--cf-hv) * 0.45 - var(--cf-pr) * 0.4)), transparent calc(var(--cut) * 1.7)) border-box,
    radial-gradient(circle at 100% 0, rgb(255 255 255 / calc(0.55 + var(--cf-hv) * 0.45 - var(--cf-pr) * 0.4)), transparent calc(var(--cut) * 1.7)) border-box,
    radial-gradient(circle at 0 100%, var(--cf-facet-low), transparent calc(var(--cut) * 1.7)) border-box,
    radial-gradient(circle at 100% 100%, var(--cf-facet-low), transparent calc(var(--cut) * 1.7)) border-box`;
const RIM = `${FACETS},
    conic-gradient(from var(--cf-sheen), var(--cf-r-hi), var(--cf-r-mid) 14%, var(--cf-r-lo) 32%, var(--cf-r-mid) 50%, var(--cf-r-lo) 68%, var(--cf-r-mid) 86%, var(--cf-r-hi)) border-box`;
const hue = (v: "hi" | "mid" | "core" | "deep", a: string) => `oklch(var(--t-acc-${v}-ch) / ${a})`;
const VOLT = `${GRAIN} padding-box,
    radial-gradient(130% 70% at 50% -25%, rgb(255 255 255 / calc(0.26 + var(--cf-hv) * 0.12 - var(--cf-pr) * 0.14)), transparent 70%) padding-box,
    radial-gradient(70% 55% at 50% 125%, ${hue("hi", "calc(0.32 + var(--cf-hv) * 0.18 + var(--cf-pr) * 0.1)")}, transparent 75%) padding-box,
    linear-gradient(180deg, ${hue("mid", "1")}, ${hue("core", "1")} 52%, ${hue("deep", "1")}) padding-box,
    ${FACETS},
    conic-gradient(from var(--cf-sheen), rgb(255 255 255 / 0.8), ${hue("hi", "0.3")} 14%, rgb(255 255 255 / 0.08) 32%, ${hue("mid", "0.55")} 50%, rgb(255 255 255 / 0.08) 68%, ${hue("hi", "0.3")} 86%, rgb(255 255 255 / 0.8)) border-box`;
const METAL = `${GRAIN} padding-box,
    radial-gradient(130% 95% at 18% -12%, var(--cf-m-light), transparent 62%) padding-box,
    linear-gradient(180deg, var(--cf-m-top), var(--cf-m-bot)) padding-box,
    ${RIM}`;
const METAL_BTN = `${GRAIN} padding-box,
    radial-gradient(130% 95% at 18% -12%, var(--cf-m-light), transparent 62%) padding-box,
    linear-gradient(180deg, var(--cf-m-top), var(--cf-m-bot)) padding-box,
    radial-gradient(55% 45% at 50% 104%, ${hue("mid", "calc(var(--cf-hv) * 0.75 + var(--cf-pr) * 0.2)")}, transparent 100%) border-box,
    ${RIM}`;
const SHEET = `${GRAIN} padding-box,
    radial-gradient(130% 55% at 15% -10%, var(--cf-m-light), transparent 60%) padding-box,
    linear-gradient(180deg, color-mix(in oklab, var(--cf-m-top) var(--cf-sheet-a, 100%), transparent), color-mix(in oklab, var(--cf-m-sheet) var(--cf-sheet-a, 100%), transparent)) padding-box,
    ${RIM}`;
const BLEND = `background-blend-mode: soft-light${", normal".repeat(14)};`;
const DROP = `0 0 0 0.5px var(--cf-edge), 0 1px 1px var(--cf-drop-near), 0 calc(7px - var(--cf-pr) * 5px) calc(14px - var(--cf-pr) * 9px) -7px var(--cf-drop), inset 0 calc(var(--cf-pr) * 2px) calc(var(--cf-pr) * 5px) rgb(0 0 0 / calc(var(--cf-pr) * 0.2))`;
const WELL = `background: ${GRAIN} padding-box, linear-gradient(180deg, var(--cf-well), var(--cf-well-2)) padding-box; ${BLEND} border: 1px solid var(--cf-well-edge); box-shadow: inset 0 1px 2.5px var(--cf-well-shade), 0 1px 0 var(--cf-well-lip);`;
const CF_EASE = "cubic-bezier(0.22, 0.9, 0.24, 1)";
const KNOB = `--cf-m-top: light-dark(#fff, #f1f2f4); --cf-m-bot: light-dark(#eef0f3, #c9ccd2); --cf-r-hi: #fff; --cf-r-mid: light-dark(#d0d3d9, #b7bbc2); --cf-r-lo: light-dark(#a6abb3, #8c9098);`;

const chamfer = (S: string, c: Config) => {
  const { N } = palette(c);
  return `
${S} {
  --cf-hv: 0; --cf-pr: 0;
  --cf-m-top: light-dark(${N(1)}, ${N(0.305)});
  --cf-m-bot: light-dark(${N(0.94)}, ${N(0.215)});
  --cf-m-sheet: light-dark(${N(0.97)}, ${N(0.2)});
  --cf-m-light: light-dark(rgb(255 255 255 / 0.95), rgb(255 255 255 / 0.1));
  --cf-r-hi: light-dark(#fff, rgb(255 255 255 / 0.78));
  --cf-r-mid: light-dark(${N(0.86)}, rgb(255 255 255 / 0.2));
  --cf-r-lo: light-dark(${N(0.73)}, rgb(255 255 255 / 0.06));
  --cf-edge: light-dark(rgb(16 18 24 / 0.12), rgb(0 0 0 / 0.7));
  --cf-drop-near: light-dark(rgb(16 18 24 / 0.08), rgb(0 0 0 / 0.5));
  --cf-drop: light-dark(rgb(16 18 24 / 0.2), rgb(0 0 0 / 0.75));
  --cf-well: light-dark(${N(0.935)}, ${N(0.155)});
  --cf-well-2: light-dark(${N(0.962)}, ${N(0.18)});
  --cf-well-edge: light-dark(rgb(0 0 0 / 0.07), rgb(255 255 255 / 0.05));
  --cf-well-shade: light-dark(rgb(0 0 0 / 0.12), rgb(0 0 0 / 0.65));
  --cf-well-lip: light-dark(#fff, rgb(255 255 255 / 0.05));
  --cf-facet-low: light-dark(rgb(16 18 24 / 0.3), rgb(0 0 0 / 0.7));
  --cf-h-hi: var(--t-acc-hi); --cf-h-mid: var(--t-acc-mid); --cf-h-core: var(--t-acc-core); --cf-h-deep: var(--t-acc-deep);
  --cf-hl: light-dark(rgb(16 18 24 / 0.05), rgb(255 255 255 / 0.065));
  --cf-hl-press: light-dark(rgb(16 18 24 / 0.09), rgb(255 255 255 / 0.11));
  --cf-hair: light-dark(rgb(0 0 0 / 0.07), rgb(255 255 255 / 0.07));
  --cf-sheet-a: var(--t-menu-a);
  --cf-glow: light-dark(color-mix(in oklab, var(--t-chart-1) 12%, transparent), color-mix(in oklab, var(--t-chart-1) 34%, transparent));
}
${S} :where([data-slot]) { corner-shape: bevel; }
${S} :where([data-slot="card"], [data-slot="button"], [data-slot="menu-trigger"], [data-slot="popover-trigger"], [data-slot="toggle-group"], [data-slot="toggle"], [data-slot="menu-content"], [data-slot="select-content"], :is([data-slot="popover-content"], [data-slot="hover-card-content"]), :is([data-slot="dialog-content"], [data-slot="alert-dialog-content"], [data-slot="drawer-content"]), [data-slot="switch-thumb"], [data-slot="slider-thumb"], [data-slot="segmented-control-indicator"], [data-slot="tabs-indicator"], [data-slot="avatar"], [data-slot="icon-tile"], [data-slot="badge"], [data-slot="checkbox"], [data-slot="radio"], [data-slot="calendar-day"]) { --cf-sheen: 0deg; }
${S} [data-slot="card"], ${S} :is([data-slot="dialog-content"], [data-slot="alert-dialog-content"], [data-slot="drawer-content"]) { --cut: var(--t-radius); --cf-sheet-a: 100%; border: 1px solid transparent; background: ${SHEET}; ${BLEND} box-shadow: 0 0 0 0.5px var(--cf-edge), 0 1px 1px var(--cf-drop-near), 0 14px 30px -14px var(--cf-drop); }
${S} [data-slot="button"], ${S} [data-slot="menu-trigger"], ${S} [data-slot="popover-trigger"] {
  --cut: var(--t-ctl-radius); --cf-sheen: -16deg;
  border: 1px solid transparent; background: ${METAL_BTN}; ${BLEND} color: var(--t-ink); box-shadow: ${DROP};
  scale: calc(1 - var(--cf-pr) * 0.035); translate: none;
  transition: --cf-hv 180ms ease-out, --cf-pr 120ms ease-out, --cf-sheen 650ms ${CF_EASE}, scale 160ms ${CF_EASE}, color 160ms ease-out;
}
${S} [data-slot="button"] > svg:first-child { color: var(--t-accent-ink); }
${S} [data-slot="button"][data-variant="primary"], ${S} [data-slot="badge"][data-tone="accent"], ${S} [data-slot="icon-tile"][data-tone="accent"] {
  background: ${VOLT}; ${BLEND} color: #fff; text-shadow: 0 1px 1px rgb(0 0 0 / 0.45); --cf-edge: light-dark(rgb(0 2 12 / 0.4), rgb(0 0 0 / 0.75));
}
${S} [data-slot="button"][data-variant="primary"] > svg { color: inherit; filter: drop-shadow(0 1px 1px rgb(0 0 0 / 0.4)); }
${S} [data-slot="button"][data-variant="ghost"] { background: transparent; box-shadow: none; border-color: transparent; }
${S} [data-slot="button"]:active:not([data-disabled]), ${S} [data-slot="menu-trigger"]:active, ${S} [data-slot="menu-trigger"][data-popup-open], ${S} [data-slot="button"][data-popup-open] { --cf-pr: 1; scale: calc(1 - var(--cf-pr) * 0.035); translate: none; }
${S} [data-slot="input"], ${S} [data-slot="textarea"], ${S} [data-slot="select-trigger"], ${S} [data-slot="otp-input-slot"] { --cut: var(--t-ctl-radius); ${WELL} }
${S} :is([data-slot="input"], [data-slot="textarea"], [data-slot="otp-input-slot"]):focus, ${S} [data-slot="select-trigger"]:focus-visible, ${S} [data-slot="select-trigger"][data-open] { outline: 1.5px solid var(--t-accent-ink); outline-offset: 2px; box-shadow: inset 0 1px 2.5px var(--cf-well-shade), 0 1px 0 var(--cf-well-lip); }
${S} [data-slot="select-trigger"] { --cf-sheen: -16deg; border: 1px solid transparent; background: ${METAL_BTN}; ${BLEND} box-shadow: ${DROP}; }
${S} [data-slot="checkbox"], ${S} [data-slot="radio"] { --cut: 4px; border-radius: 4px; ${WELL} }
${S} [data-slot="radio"] { --cut: 6px; border-radius: 6px; }
${S} [data-slot="checkbox"][data-checked], ${S} [data-slot="checkbox"][data-indeterminate], ${S} [data-slot="radio"][data-checked] { border-color: transparent; border: 0.75px solid transparent; background: ${VOLT}; ${BLEND} color: #fff; box-shadow: 0 0 0 0.5px rgb(0 2 12 / 0.4), 0 1px 2px rgb(0 0 0 / 0.18); }
${S} [data-slot="radio-indicator"] { border-radius: 1.5px; corner-shape: bevel; }
${S} [data-slot="switch"] { --cut: min(calc(6px * var(--t-k)), 8px); border-radius: var(--cut); position: relative; isolation: isolate; ${WELL} padding: 2px; }
${S} [data-slot="switch"][data-checked] { border-color: transparent; background: ${VOLT}; ${BLEND} box-shadow: inset 0 1.5px 3px rgb(0 0 0 / 0.5), 0 0 0 0.5px rgb(0 2 12 / 0.4); }
${S} [data-slot="switch-thumb"], ${S} [data-slot="slider-thumb"] { --cut: min(calc(4px * var(--t-k)), 5px); border-radius: var(--cut); box-sizing: border-box; border: 1px solid transparent; ${KNOB} background: ${METAL}; ${BLEND} box-shadow: 0 0 0 0.5px rgb(0 0 0 / 0.16), 0 1px 1px rgb(0 0 0 / 0.14), 0 3px 5px -2px rgb(0 0 0 / 0.25); transition: translate 300ms ${CF_EASE}, --cf-sheen 500ms ${CF_EASE}; }
${S} [data-slot="switch-thumb"][data-checked] { --cf-sheen: 30deg; background: ${METAL}; ${BLEND} }
${S} [data-slot="slider-track"], ${S} [data-slot="progress-track"], ${S} [data-slot="meter-track"] { --cut: 3px; height: 8px; border-radius: 3px; ${WELL} }
${S} [data-slot="slider-indicator"], ${S} [data-slot="progress-indicator"], ${S} [data-slot="meter-indicator"] { border-radius: 3px; background: ${GRAIN}, linear-gradient(180deg, ${hue("hi", "0.35")}, transparent 60%), linear-gradient(90deg, #0a0c13, var(--t-acc-dark) 55%, var(--t-acc-core)); ${BLEND} box-shadow: inset 0 1px 1.5px rgb(0 0 0 / 0.35); }
${S} [data-slot="slider-thumb"] { --cut: 5px; border-radius: 5px; width: 18px; height: 24px; overflow: visible; }
${S} [data-slot="slider-thumb"]::after { content: ""; position: absolute; left: 50%; top: 50%; width: 2px; height: 8px; translate: -50% -50%; background: var(--cf-h-core); border-radius: 1px; box-shadow: inset 0 1px 0 ${hue("hi", "0.6")}; }
${S} [data-slot="slider-thumb"][data-dragging] { scale: 0.94; }
${S} [data-slot="tabs-list"], ${S} [data-slot="segmented-control"] { --cut: calc(var(--t-ctl-radius) + 2px); border-radius: var(--cut); ${WELL} }
${S} [data-slot="tabs-indicator"], ${S} [data-slot="segmented-control-indicator"] { --cut: var(--t-ctl-radius); border: 1px solid transparent; box-sizing: border-box; background: ${METAL}; ${BLEND} box-shadow: 0 0 0 0.5px var(--cf-edge), 0 1px 1px var(--cf-drop-near), 0 3px 6px -3px var(--cf-drop); transition: left 320ms ${CF_EASE}, width 320ms ${CF_EASE}; }
${S} [data-slot="tabs-indicator"]::after, ${S} [data-slot="segmented-control-indicator"]::after { content: ""; position: absolute; left: 50%; bottom: 3px; width: 12px; height: 2px; translate: -50% 0; background: linear-gradient(90deg, var(--cf-h-deep), var(--cf-h-mid)); border-radius: 1px; }
${S} [data-slot="toggle-group"] { --cut: calc(var(--t-ctl-radius) + 2px); --cf-sheen: -16deg; border: 1px solid transparent; background: ${METAL}; ${BLEND} box-shadow: ${DROP}; }
${S} [data-slot="toggle"] { --cut: calc(var(--t-ctl-radius) - 1px); border-radius: var(--cut); color: var(--t-muted); }
${S} [data-slot="toggle"]:hover { background-color: var(--cf-hl); color: var(--t-ink); }
${S} [data-slot="toggle"][data-pressed] { background: ${VOLT}; ${BLEND} color: #fff; box-shadow: inset 0 1.5px 3px rgb(0 0 0 / 0.55), inset 0 -1px 0 ${hue("hi", "0.35")}, 0 0 0 0.5px rgb(0 2 12 / 0.5); }
${S} [data-slot="toggle"][data-pressed] svg { filter: drop-shadow(0 1px 1px rgb(0 0 0 / 0.45)); }
${S} [data-slot="menu-content"], ${S} [data-slot="select-content"], ${S} :is([data-slot="popover-content"], [data-slot="hover-card-content"]) { --cut: var(--t-pop-radius); border: 1px solid transparent; background: ${SHEET}; ${BLEND} box-shadow: 0 0 0 0.5px var(--cf-edge), 0 2px 4px var(--cf-drop-near), 0 18px 36px -12px var(--cf-drop); transition: opacity 150ms ease-out, scale 200ms ${CF_EASE}, translate 200ms ${CF_EASE}; }
${S} :is([data-slot="menu-content"], [data-slot="select-content"], :is([data-slot="popover-content"], [data-slot="hover-card-content"]))[data-starting-style] { opacity: 0; scale: 0.96; translate: 0 -4px; }
${S} :is([data-slot="menu-item"], [data-slot="select-item"])[data-highlighted] { background: var(--cf-hl); color: var(--t-ink); }
${c.menuAccent === "bold" ? `${S} :is([data-slot="menu-item"], [data-slot="select-item"], [data-slot="nav-item"][aria-current="page"])[data-highlighted], ${S} [data-slot="nav-item"][aria-current="page"] { --cut: var(--t-item-radius); --cf-sheen: 0deg; background: ${VOLT}; ${BLEND} color: #fff; text-shadow: 0 1px 1px rgb(0 0 0 / 0.45); box-shadow: none; } ${S} :is([data-slot="menu-item"], [data-slot="nav-item"])[data-highlighted] svg, ${S} [data-slot="nav-item"][aria-current="page"] svg { color: #fff; }` : ""}
${S} [data-slot="menu-item"] svg { color: var(--t-muted); }
${S} [data-slot="menu-item"][data-highlighted] svg { color: var(--t-accent-ink); }
${S} [data-slot="tooltip-content"] { --cut: 6px; border-radius: 6px; border: 1px solid transparent; color: #f4f4f5; background: ${GRAIN} padding-box, radial-gradient(120% 120% at 15% -20%, rgb(255 255 255 / 0.1), transparent 60%) padding-box, linear-gradient(180deg, light-dark(#2b2c31, #393a40), light-dark(#17181b, #26272b)) padding-box, conic-gradient(from 0deg, rgb(255 255 255 / 0.42), rgb(255 255 255 / 0.1) 18%, rgb(255 255 255 / 0.04) 35%, rgb(255 255 255 / 0.12) 50%, rgb(255 255 255 / 0.04) 65%, rgb(255 255 255 / 0.1) 82%, rgb(255 255 255 / 0.42)) border-box; ${BLEND} box-shadow: 0 0 0 0.5px rgb(0 0 0 / 0.5), 0 6px 14px -6px rgb(0 0 0 / 0.45); }
${S} [data-slot="badge"] { --cut: 4px; border-radius: 4px; background: var(--cf-hl); box-shadow: inset 0 0 0 0.5px var(--cf-hair), inset 0 -1px 0 var(--cf-hair); }
${S} [data-slot="badge"][data-tone="accent"] { border: 0.75px solid transparent; box-shadow: 0 0 0 0.5px rgb(0 2 12 / 0.4); }
${S} [data-slot="avatar"], ${S} [data-slot="icon-tile"] { --cut: calc(var(--t-ctl-radius) * 0.9); border-radius: var(--cut); border: 1px solid transparent; background: ${METAL}; ${BLEND} box-shadow: 0 0 0 0.5px var(--cf-edge), 0 1px 2px var(--cf-drop-near); }
${S} [data-slot="icon-tile"] svg { color: var(--t-accent-ink); }
${S} [data-slot="icon-tile"][data-tone="accent"] svg { color: #fff; filter: drop-shadow(0 1px 1px rgb(0 0 0 / 0.45)); }
${S} [data-slot="calendar-day"][data-selected]:not([data-range-middle]) { --cut: var(--t-ctl-radius); border: 1px solid transparent; background: ${VOLT}; ${BLEND} color: #fff; }
${S} [data-slot="calendar-day"][data-range-middle] { background: ${hue("mid", "0.16")}; }
${S} [data-slot="separator"] { background: repeating-linear-gradient(90deg, var(--cf-hair) 0 3px, transparent 3px 6px); background-color: transparent; }
${S} [data-slot="menu-separator"] { background: var(--cf-hair); margin: 5px 9px; }
${S} [data-slot="list"] > li + li { border-top-color: var(--cf-hair); }
${S} [data-slot="kbd"] { --cut: 3px; border-radius: 3px; }
${c.menuAccent === "subtle" ? `${S} [data-slot="nav-item"][aria-current="page"] { background: var(--cf-hl-press); color: var(--t-ink); }` : ""}
${S} [data-chart="bars"] { --bar-gap: 2px; gap: 3.5%; }
${S} [data-chart="grid"] { background: linear-gradient(var(--cf-hair) 0 0) 0 25% / 100% 1px no-repeat, linear-gradient(var(--cf-hair) 0 0) 0 50% / 100% 1px no-repeat, linear-gradient(var(--cf-hair) 0 0) 0 75% / 100% 1px no-repeat; opacity: 1; }
${S} [data-chart="bars"]::after { content: ""; position: absolute; inset: auto 0 -6px; height: 4px; background: repeating-linear-gradient(90deg, var(--t-line) 0 1px, transparent 1px 8px); }
${S} [data-chart="bar"] { corner-shape: bevel; --bar-r: 4px;
  background: ${GRAIN}, radial-gradient(120% 50% at 30% 0%, color-mix(in oklab, var(--c), white 45%), transparent 70%), linear-gradient(180deg, var(--c), color-mix(in oklab, var(--c), #05060a 62%)); ${BLEND}
  box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.55), inset 0 0 0 0.5px rgb(255 255 255 / 0.14), inset 0 -6px 8px -6px rgb(0 0 0 / 0.5); }
${S} [data-chart="bars"][data-stacked] [data-chart="bar"]:last-child, ${S} [data-chart="bars"]:not([data-stacked]) [data-chart="bar"] { border-radius: 4px 4px 0 0; }
${S} [data-chart="col"] { filter: drop-shadow(0 0 7px var(--cf-glow)); }
${S} [data-chart="line"] [data-chart="stroke"] { stroke-width: 1.75; }
${S} [data-chart="line"] svg { filter: drop-shadow(0 0 5px color-mix(in oklab, var(--c) 55%, transparent)); }
${S} [data-chart="dot"] { width: 9px; height: 9px; border-radius: 2px; corner-shape: bevel; rotate: 45deg; background: linear-gradient(180deg, color-mix(in oklab, var(--c), white 40%), var(--c)); box-shadow: 0 0 0 2px var(--t-surface), 0 0 10px 1px color-mix(in oklab, var(--c) 70%, transparent); }
${S} [data-chart="donut"] { filter: drop-shadow(0 0 6px var(--cf-glow)); }
${S} [data-chart="donut"] [data-chart="arc"] { stroke-width: 4.2; }
${S} [data-chart="track"] { stroke: var(--cf-well); stroke-width: 5.6 !important; }
${S} [data-chart="ring"] { stroke: var(--cf-hair); stroke-dasharray: 0.4 1.6; stroke-width: 1.6 !important; }
${S} [data-chart="cell"] { border-radius: 1.5px; corner-shape: bevel; }
${S} [data-chart="cell"]:not([data-level="0"]) { box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.35); }
${S} [data-face] { --cut: calc(var(--t-radius-inner) * 0.8); --cf-sheen: calc(var(--ry) * 8); corner-shape: bevel; border: 1px solid transparent; background: ${VOLT}; ${BLEND} box-shadow: 0 0 0 0.5px rgb(0 2 12 / 0.5), 0 14px 30px -14px var(--cf-drop); }
${S} [data-slot="pay-card"]:hover [data-face] { --cf-hv: 1; }
${S} [data-slot="pay-card"]:hover [data-face]::after { opacity: 1; }
${S} [data-face="front"]::before { content: ""; position: absolute; z-index: 1; inset: auto 16px 44% auto; width: 46%; height: 1px; background: linear-gradient(90deg, transparent, oklch(var(--t-acc-hi-ch) / 0.6)); box-shadow: 0 0 8px oklch(var(--t-acc-hi-ch) / 0.7); }
${S} [data-slot="pay-chip"] { --chip: linear-gradient(135deg, #f6f7f9, #a7abb3 42%, #e7e9ed 58%, #868a93); border-radius: 4px; corner-shape: bevel; }
${S} [data-slot="pay-chip"] svg { stroke: rgb(20 24 32 / 0.4); }
${S} [data-network="mastercard"] { display: none; } ${S} [data-network="visa"] { display: block; }
${S} [data-part="hologram"] { border-radius: 3px; corner-shape: bevel; }
${S} [data-part="signature"], ${S} [data-part="stripe"] { corner-shape: bevel; }
${S} [data-dial="track"] { stroke: var(--cf-hair, var(--t-line)); stroke-width: 1.2; stroke-linecap: butt; }
${S} [data-dial="fill"] { display: none; }
${S} [data-dial="ticks"] line { stroke: var(--t-ink); stroke-width: 1.6; stroke-linecap: butt; opacity: 0.22; }
${S} [data-dial="ticks"] line[data-long] { opacity: 0.45; }
${S} [data-dial="ticks"] line[data-on] { stroke: ${hue("hi", "1")}; opacity: 1; filter: drop-shadow(0 0 2.5px var(--cf-glow)); }
${S} [data-dial="knob"] i { --cut: 2px; width: 12px; height: 12px; margin: -6px 0 0 -6px; border-radius: 0; rotate: 45deg; border: 1px solid transparent; background: ${VOLT}; ${BLEND} box-shadow: 0 0 12px var(--cf-glow); }
${S} [data-dial="readout"] { --cut: 16px; inset: 27%; border-radius: var(--cut); corner-shape: bevel; border: 1px solid transparent; background: ${METAL}; ${BLEND} box-shadow: ${DROP}; }
${S} [data-dial="value"] { font-size: calc(var(--t-size) * 2.2); }
${S} [data-dial="label"] { text-transform: uppercase; letter-spacing: 0.12em; font-size: calc(var(--t-size) * 0.66); }
${S} [data-slot="cover"] { --cut: 12px; border-radius: var(--cut); corner-shape: bevel; }
${S} [data-cover="art"] { border: 1px solid transparent; background: ${VOLT}; ${BLEND} }
${S} [data-cover="art"]::before { inset: 0; background: repeating-linear-gradient(135deg, rgb(255 255 255 / 0.16) 0 1px, transparent 1px 5px); mask: linear-gradient(135deg, transparent 52%, #000 52.5%); }
${S} [data-cover="art"]::after { left: 9px; top: 9px; width: 14px; height: 14px; border: 1.5px solid rgb(255 255 255 / 0.8); corner-shape: bevel; border-radius: 4px; }
${S} [data-cover="eq"] { --cut: 3px; corner-shape: bevel; border-radius: 3px; left: auto; right: 6px; }
${S} [data-cover="eq"] i { border-radius: 0; background: ${hue("hi", "1")}; box-shadow: 0 0 4px var(--cf-glow); }
${S} [data-slot="spinner"] { border: 0; background: conic-gradient(${hue("hi", "1")} 0 45deg, color-mix(in oklab, var(--t-ink) 16%, transparent) 45deg); mask: radial-gradient(circle, transparent 4px, #000 4.5px), repeating-conic-gradient(from -2deg, #000 0 41deg, transparent 41deg 45deg); mask-composite: intersect; clip-path: polygon(30% 0, 70% 0, 100% 30%, 100% 70%, 70% 100%, 30% 100%, 0 70%, 0 30%); border-radius: 0; filter: drop-shadow(0 0 2px var(--cf-glow)); animation: t-spin 0.9s steps(8) infinite; }
@media (hover: hover) and (pointer: fine) {
  ${S} [data-slot="button"]:hover:not([data-disabled]), ${S} [data-slot="menu-trigger"]:hover, ${S} [data-slot="popover-trigger"]:hover, ${S} [data-slot="select-trigger"]:hover { --cf-hv: 1; --cf-sheen: 34deg; background: ${METAL_BTN}; ${BLEND} }
  ${S} [data-slot="button"][data-variant="primary"]:hover:not([data-disabled]) { background: ${VOLT}; ${BLEND} }
  ${S} [data-slot="button"][data-variant="ghost"]:hover:not([data-disabled]) { background: var(--cf-hl); }
}
@media (prefers-reduced-motion: reduce) { ${S} [data-slot="switch-thumb"], ${S} [data-slot="segmented-control-indicator"], ${S} [data-slot="tabs-indicator"] { transition-duration: 0ms; } }
`;
};

// mdxcn: the interface drawn in text. Square corners, mono type, dashed frames with a cross
// at each corner and a [ TITLE ] in the accent. Fills are blocks, not gradients; a selection
// inverts, the way a terminal shows it; shadows are hard offsets, never blurred.

const CROSS = (v: string) =>
  [
    `linear-gradient(${v}, ${v}) 0 4px / 9px 1px`,
    `linear-gradient(${v}, ${v}) 4px 0 / 1px 9px`,
    `linear-gradient(${v}, ${v}) 100% 4px / 9px 1px`,
    `linear-gradient(${v}, ${v}) calc(100% - 4px) 0 / 1px 9px`,
    `linear-gradient(${v}, ${v}) 0 calc(100% - 4px) / 9px 1px`,
    `linear-gradient(${v}, ${v}) 4px 100% / 1px 9px`,
    `linear-gradient(${v}, ${v}) 100% calc(100% - 4px) / 9px 1px`,
    `linear-gradient(${v}, ${v}) calc(100% - 4px) 100% / 1px 9px`,
  ]
    .map((l) => `${l} no-repeat`)
    .join(", ");
/** A "+" centred on each outer corner of a 1px frame, for a ::before at inset -6px. */
const CORNERS = (v: string) =>
  [
    ["0", "5px", "11px", "1px"],
    ["5px", "0", "1px", "11px"],
    ["100%", "5px", "11px", "1px"],
    ["calc(100% - 5px)", "0", "1px", "11px"],
    ["0", "calc(100% - 5px)", "11px", "1px"],
    ["5px", "100%", "1px", "11px"],
    ["100%", "calc(100% - 5px)", "11px", "1px"],
    ["calc(100% - 5px)", "100%", "1px", "11px"],
  ]
    .map(([x, y, w, h]) => `linear-gradient(${v}, ${v}) ${x} ${y} / ${w} ${h} no-repeat`)
    .join(", ");
const BLOCKS = (v: string, on = 6, gap = 2) => `repeating-linear-gradient(90deg, ${v} 0 ${on}px, transparent ${on}px ${on + gap}px)`;

const mdxcn = (S: string) => `
${S} {
  --mx-line: color-mix(in oklab, var(--t-ink) 24%, transparent);
  --mx-faint: color-mix(in oklab, var(--t-ink) 9%, transparent);
  --mx-cross: color-mix(in oklab, var(--t-ink) 55%, transparent);
  --mx-hard: 4px 4px 0 color-mix(in oklab, var(--t-ink) 12%, transparent);
}
${S} [data-slot="card"] { position: relative; border: 1px dashed var(--mx-line); border-radius: 0; background: var(--t-surface); box-shadow: none; }
${S} :is([data-slot="dialog-content"], [data-slot="alert-dialog-content"]) { overflow: visible; }
${S} :is([data-slot="card"], [data-slot="dialog-content"], [data-slot="alert-dialog-content"])::before { content: ""; position: absolute; inset: -6px; pointer-events: none; background: ${CORNERS("var(--mx-cross)")}; }
${S} [data-slot="card-title"], ${S} :is([data-slot="dialog-title"], [data-slot="alert-dialog-title"], [data-slot="drawer-title"]) { font-size: calc(var(--t-size) * 0.92); font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: var(--t-accent); }
${S} [data-slot="card-title"]::before, ${S} :is([data-slot="dialog-title"], [data-slot="alert-dialog-title"], [data-slot="drawer-title"])::before { content: "[ "; }
${S} [data-slot="card-title"]::after, ${S} :is([data-slot="dialog-title"], [data-slot="alert-dialog-title"], [data-slot="drawer-title"])::after { content: " ]"; }
${S} [data-slot="heading"], ${S} [data-slot="figure"] { letter-spacing: -0.02em; }
${S} :is([data-slot="button"], [data-slot="menu-trigger"], [data-slot="popover-trigger"], [data-slot="select-trigger"], [data-slot="toggle-group"], [data-slot="tabs-list"], [data-slot="segmented-control"]) { border-radius: 0; box-shadow: none; }
${S} [data-slot="button"]:not([data-variant]), ${S} [data-slot="menu-trigger"], ${S} [data-slot="popover-trigger"], ${S} [data-slot="select-trigger"] { background: transparent; border: 1px solid var(--mx-line); color: var(--t-ink); }
${S} [data-slot="button"][data-variant="primary"] { background: var(--t-ink); color: var(--t-surface); border: 1px solid var(--t-ink); }
${S} [data-slot="button"][data-variant="primary"]:not([data-size="icon"])::before { content: "[ "; white-space: pre; opacity: 0.6; }
${S} [data-slot="button"][data-variant="primary"]:not([data-size="icon"])::after { content: " ]"; white-space: pre; opacity: 0.6; }
${S} [data-slot="button"][data-variant="ghost"] { background: transparent; box-shadow: none; }
${S} [data-slot="button"][data-variant="danger"] { background: transparent; border: 1px dashed var(--t-bad); color: var(--t-bad); box-shadow: none; }
${S} :is([data-slot="input"], [data-slot="textarea"], [data-slot="otp-input-slot"]) { border-radius: 0; background: transparent; box-shadow: none; border: 0; border-bottom: 1px dashed var(--mx-line); caret-shape: block; }
${S} :is([data-slot="input"], [data-slot="textarea"], [data-slot="otp-input-slot"]):focus-visible { outline: none; border-bottom: 1px solid var(--t-accent); }
${S} [data-slot="input"]::placeholder, ${S} [data-slot="textarea"]::placeholder { color: color-mix(in oklab, var(--t-ink) 35%, transparent); }
${S} [data-slot="switch"] { border-radius: 0; background: transparent; box-shadow: inset 0 0 0 1px var(--mx-line); }
${S} [data-slot="switch"][data-checked] { background: ${BLOCKS("var(--t-accent)", 3, 1)}; box-shadow: inset 0 0 0 1px var(--t-accent); }
${S} [data-slot="switch-thumb"] { border-radius: 0; background: var(--t-ink); box-shadow: none; }
${S} [data-slot="switch-thumb"][data-checked] { background: var(--t-surface); }
${S} :is([data-slot="checkbox"], [data-slot="radio"]) { border-radius: 0; background: transparent; box-shadow: inset 0 0 0 1px var(--mx-line); }
${S} :is([data-slot="checkbox"], [data-slot="radio"])[data-checked] { background: var(--t-ink); color: var(--t-surface); box-shadow: none; }
${S} [data-slot="radio-indicator"] { border-radius: 0; }
${S} [data-slot="slider-track"] { height: 6px; border-radius: 0; background: ${BLOCKS("var(--mx-faint)", 2, 2)}; box-shadow: none; }
${S} [data-slot="slider-indicator"] { border-radius: 0; background: ${BLOCKS("var(--t-accent)", 2, 2)}; box-shadow: none; }
${S} [data-slot="slider-thumb"] { width: 7px; height: 16px; border-radius: 0; background: var(--t-ink); box-shadow: 0 0 0 2px var(--t-surface); }
${S} :is([data-slot="progress-track"], [data-slot="meter-track"]) { height: 8px; border-radius: 0; background: ${BLOCKS("var(--mx-faint)")}; box-shadow: none; }
${S} :is([data-slot="progress-indicator"], [data-slot="meter-indicator"]) { border-radius: 0; background: ${BLOCKS("var(--t-accent)")}; box-shadow: none; }
${S} [data-slot="badge"] { border-radius: 0; background: transparent; box-shadow: none; padding-inline: 0; text-transform: lowercase; font-weight: 500; }
${S} [data-slot="badge"]::before { content: "["; margin-right: 2px; opacity: 0.55; }
${S} [data-slot="badge"]::after { content: "]"; margin-left: 2px; opacity: 0.55; }
${S} [data-slot="badge"][data-tone] { background: transparent; box-shadow: none; }
${S} [data-slot="badge"][data-tone="accent"] { color: var(--t-accent); }
${S} :is([data-slot="tabs-indicator"], [data-slot="segmented-control-indicator"]) { border-radius: 0; background: var(--t-ink); box-shadow: none; }
${S} :is([data-slot="tabs-list"], [data-slot="segmented-control"]) { background: transparent; border: 1px solid var(--mx-line); }
${S} :is([data-slot="tabs-tab"][data-selected], [data-slot="segmented-control-item"][data-checked]) { color: var(--t-surface); }
${S} [data-slot="toggle-group"] { background: transparent; border: 1px solid var(--mx-line); }
${S} [data-slot="toggle"] { border-radius: 0; }
${S} [data-slot="toggle"][data-pressed] { background: var(--t-ink); color: var(--t-surface); box-shadow: none; }
${S} :is([data-slot="menu-content"], [data-slot="select-content"], :is([data-slot="popover-content"], [data-slot="hover-card-content"]), :is([data-slot="dialog-content"], [data-slot="alert-dialog-content"], [data-slot="drawer-content"])) { border-radius: 0; background: var(--t-surface); border: 1px solid var(--mx-line); box-shadow: var(--mx-hard); backdrop-filter: none; }
${S} :is([data-slot="menu-item"], [data-slot="select-item"], [data-slot="menu-checkbox-item"], [data-slot="menu-radio-item"]) { border-radius: 0; }
${S} :is([data-slot="menu-item"], [data-slot="select-item"], [data-slot="menu-checkbox-item"], [data-slot="menu-radio-item"])[data-highlighted] { background: var(--t-ink); color: var(--t-surface); }
${S} [data-slot="tooltip-content"] { border-radius: 0; background: var(--t-ink); color: var(--t-surface); box-shadow: var(--mx-hard); }
${S} :is([data-slot="avatar"], [data-slot="icon-tile"]) { border-radius: 0; background: transparent; box-shadow: inset 0 0 0 1px var(--mx-line); }
${S} [data-slot="separator"] { height: 0; background: none; border-top: 1px dashed var(--mx-line); }
${S} [data-slot="kbd"] { border-radius: 0; background: transparent; box-shadow: inset 0 0 0 1px var(--mx-line); }
${S} [data-slot="nav-item"] { border-radius: 0; }
${S} [data-slot="nav-item"][data-active]::before { content: "▸"; margin-right: 4px; color: var(--t-accent); }
${S} [data-slot="calendar-day"] { border-radius: 0; }
${S} [data-chart="bars"] { --bar-r: 0px; }
${S} [data-chart="bar"] { background: repeating-linear-gradient(0deg, var(--c) 0 3px, transparent 3px 4px); }
${S} [data-chart="dot"] { border-radius: 0; }
${S} [data-chart="arc"], ${S} [data-chart="ring"] { stroke-linecap: butt; }
${S} [data-chart="cell"] { border-radius: 0; }
${S} [data-dial="track"], ${S} [data-dial="fill"] { display: none; }
${S} [data-dial="ticks"] line { stroke: var(--t-ink); stroke-width: 1.4; stroke-linecap: butt; opacity: 0.25; }
${S} [data-dial="ticks"] line[data-on] { stroke: var(--t-accent); opacity: 1; }
${S} [data-dial="knob"] i { width: 8px; height: 8px; margin: -4px 0 0 -4px; border-radius: 0; background: var(--t-ink); box-shadow: none; }
${S} [data-dial="readout"] { inset: 28%; border: 1px dashed var(--mx-line); }
${S} [data-dial="label"]::before { content: "["; } ${S} [data-dial="label"]::after { content: "]"; }
${S} [data-slot="cover"] { border-radius: 0; }
${S} [data-cover="art"] { border: 1px dashed var(--mx-line); background: repeating-linear-gradient(0deg, var(--mx-faint) 0 1px, transparent 1px 3px), var(--t-surface); }
${S} [data-cover="art"]::before { content: "▓▓▒▒░░"; inset: auto 6px 7px auto; font-size: 9px; letter-spacing: -1px; color: var(--t-accent); }
${S} [data-cover="art"]::after { content: "♪"; inset: 8px auto auto 9px; font-size: 20px; line-height: 1; color: var(--t-ink); }
${S} [data-cover="eq"] { border-radius: 0; background: none; backdrop-filter: none; padding: 0; left: 9px; bottom: 7px; }
${S} [data-cover="eq"] i { border-radius: 0; width: 3px; background: var(--t-accent); }
${S} [data-slot="spinner"] { display: inline-grid; place-items: center; border: 0; border-radius: 0; animation: none; color: var(--t-accent); font-size: 14px; line-height: 1; }
${S} [data-slot="spinner"]::after { content: "⠋"; animation: mx-braille 0.8s steps(1) infinite; }
@keyframes mx-braille { 0% { content: "⠋"; } 10% { content: "⠙"; } 20% { content: "⠹"; } 30% { content: "⠸"; } 40% { content: "⠼"; } 50% { content: "⠴"; } 60% { content: "⠦"; } 70% { content: "⠧"; } 80% { content: "⠇"; } 90% { content: "⠏"; } }
${S} [data-slot="pay-card"] { color: var(--t-ink); }
${S} [data-slot="pay-card"] [data-face] { border-radius: 0; border: 1px dashed var(--mx-line); background: ${CROSS("var(--mx-cross)")}, repeating-linear-gradient(0deg, var(--mx-faint) 0 1px, transparent 1px 4px), var(--t-surface); background-origin: border-box; box-shadow: var(--mx-hard); }
${S} [data-slot="pay-chip"] { border-radius: 0; }
@media (hover: hover) and (pointer: fine) {
  ${S} [data-slot="button"]:not([data-variant]):hover:not([data-disabled]), ${S} [data-slot="menu-trigger"]:hover, ${S} [data-slot="select-trigger"]:hover { background: var(--mx-faint); }
  ${S} [data-slot="button"][data-variant="primary"]:hover:not([data-disabled]) { background: var(--t-accent); border-color: var(--t-accent); color: var(--t-on-accent); }
}
`;

const LAYERS: Record<PresetId, (S: string, c: Config) => string> = { ink, dew, toplight, chamfer, mdxcn };

/** Registered once, at the top level: @property can't sit under a selector. */
export const PROPERTIES = `@property --cf-hv { syntax: "<number>"; inherits: true; initial-value: 0; }
@property --cf-pr { syntax: "<number>"; inherits: true; initial-value: 0; }
@property --cf-sheen { syntax: "<angle>"; inherits: false; initial-value: 0deg; }
@property --dv-hv { syntax: "<number>"; inherits: false; initial-value: 0; }
@property --dv-pr { syntax: "<number>"; inherits: false; initial-value: 0; }
`;

export type LookOptions = {
  /** The element the look applies to: ":root" for an app, a selector for the studio canvas. */
  scope?: string;
  /** Use the faces this site loads instead of naming the families. */
  preview?: boolean;
};

/** The whole stylesheet for a config. */
export function lookCss(c: Config, { scope = ":root", preview = false }: LookOptions = {}): string {
  const S = scope;
  const root = scope === ":root";
  const decl = vars(c, preview)
    .map(([k, v]) => `  ${k}: ${v};`)
    .join("\n");
  const head = `${S} {\n${root ? "  color-scheme: light dark;\n" : ""}${decl}\n  color: var(--t-ink);\n}\n${root ? "body" : S} { background: var(--t-canvas); }\n`;
  const reduce = `@media (prefers-reduced-motion: reduce) {\n  ${S} { --t-dur: 0ms; --t-dur-fast: 0ms; --t-dur-slow: 0ms; --t-press-scale: 1; }\n}\n`;
  const parts = `${scoped(RULES, S)}\n\n@media (hover: hover) and (pointer: fine) {\n${scoped(HOVER, S)}\n}\n`;
  return [PROPERTIES, head, reduce, parts, common(S), LAYERS[c.preset](S, c)].join("\n");
}
