"use client";

import { Alert, Empty, Feature, Hero, Install, Settings, Stats } from "@/components/morph/cells";
import { CSS, DONE, Fresh, globals, Stage, STEP, type Era, type Mode } from "@/components/morph/parts";
import { PoweredBy } from "@/components/morph/powered";
import { REDLINE_CSS, Redlines, type Pass, type RulerSpec } from "@/components/morph/redlines";
import { Faq, FaqHeight, HEADS, Nav, PageFooter, RulesCard, SectionHead, SystemCard, TasteNav } from "@/components/morph/sections";
import { clamp, createInk, HUES, rect, sp, spring } from "@/lib/ink";
import { INSTALL, REPO_URL } from "@/lib/install";
import { useDark } from "@/lib/theme";
import { Button } from "@ui-sdk/react/button";
import { Slider, SliderControl, SliderThumb, SliderTrack } from "@ui-sdk/react/slider";
import { IconBoxFillDuo18, IconEyeOpenFillDuo18, IconSparkle3FillDuo18 } from "nucleo-ui-essential-fill-duo-18";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type PointerEvent } from "react";

// The landing page is a board laid out in px, so every section can morph its boxes between
// the three looks. It has two layouts: the 1056px grid, and a 336px column for phones,
// where every card already fits. Anything narrower than the layout is scaled to fit.
const WIDE_W = 1120;
const FAQ_Y = 2094;
const NARROW_MQ = "(max-width: 899px)";

// The score, in ms from the release. The inspection scan crosses the page first, then
// every section changes together on each beat: type, colour, structure (on a heavier
// spring), content, meaning. Brackets and redlines let go at the end.
const SCAN = 1500;
const BEATS = [1750, 2200, 2650, 3500, 4200];
const OUTRO = 1300;
const DUR: Record<number, number> = { 1: 620, 2: 720, 3: 1100, 4: 860, 5: 600 };
const RIPPLE = 85;
const ROW = 40;

const X = [32, 392, 752];
const FAQ_NODE = <Faq />;
const FOOT_NODE = <PageFooter />;
const FAQ_NODE_N = <Faq />;

export type Cell = { node: React.ReactNode; x: number; y: number; w: number; h: number; col: number; row: number; mid?: string };
const CELLS_WIDE: Cell[] = [
  { node: <Nav />, x: X[0], y: 20, w: 1056, h: 48, col: 0, row: 0 },
  { node: <Hero />, x: X[0], y: 92, w: 1056, h: 420, col: 0, row: 1 },
  { node: <Stats />, x: X[0], y: 548, w: 1056, h: 148, col: 0, row: 2, mid: "cell-stats" },
  { node: <PoweredBy />, x: X[0], y: 760, w: 1056, h: 280, col: 0, row: 3 },
  { node: <SectionHead h={HEADS.features} id="changes" />, x: X[0], y: 1080, w: 1056, h: 120, col: 0, row: 3 },
  { node: <Feature />, x: X[0], y: 1212, w: 336, h: 316, col: 0, row: 4 },
  { node: <RulesCard />, x: X[1], y: 1212, w: 336, h: 316, col: 1, row: 4 },
  { node: <SystemCard />, x: X[2], y: 1212, w: 336, h: 316, col: 2, row: 4 },
  { node: <SectionHead h={HEADS.get} id="get" />, x: X[0], y: 1604, w: 1056, h: 110, col: 0, row: 5 },
  { node: <Settings />, x: X[0], y: 1726, w: 336, h: 200, col: 0, row: 6 },
  { node: <Empty />, x: X[1], y: 1726, w: 336, h: 200, col: 1, row: 6 },
  { node: <Alert />, x: X[2], y: 1726, w: 336, h: 200, col: 2, row: 6 },
  { node: <SectionHead h={HEADS.faq} id="faq" />, x: X[0], y: 1966, w: 1056, h: 110, col: 0, row: 7 },
  { node: FAQ_NODE, x: X[0], y: FAQ_Y, w: 1056, h: 320, col: 0, row: 8 },
  { node: FOOT_NODE, x: X[0], y: 2480, w: 1056, h: 150, col: 0, row: 9 },
];

// The phone column: one card per row, in reading order. A few sections are shorter once
// the page has taste (the hero loses its blob, the footer its link columns), so on a phone
// everything under them slides up with the structure beat instead of leaving a gap.
type Row = { node: React.ReactNode; h: number; tasteH?: number; mid?: string; head?: boolean };
const ROWS_NARROW: Row[] = [
  { node: <Nav />, h: 44 },
  { node: <Hero />, h: 640, tasteH: 566 },
  { node: <Stats />, h: 420, tasteH: 396, mid: "cell-stats" },
  { node: <PoweredBy />, h: 520, tasteH: 760, head: true },
  { node: <SectionHead h={HEADS.features} id="changes" />, h: 176, tasteH: 96, head: true },
  { node: <Feature />, h: 316 },
  { node: <RulesCard />, h: 316 },
  { node: <SystemCard />, h: 316 },
  { node: <SectionHead h={HEADS.get} id="get" />, h: 150, tasteH: 44, head: true },
  { node: <Settings />, h: 200 },
  { node: <Empty />, h: 200 },
  { node: <Alert />, h: 200 },
  { node: <SectionHead h={HEADS.faq} id="faq" />, h: 150, tasteH: 44, head: true },
  { node: FAQ_NODE_N, h: 470 },
  { node: <PageFooter />, h: 280, tasteH: 56, head: true },
];
// The FAQ's height is measured, since answers open; everything after it follows.
const layoutWide = (taste: boolean, faqH: number) => {
  const footY = FAQ_Y + faqH + 32;
  const cells = CELLS_WIDE.map((c) => (c.node === FAQ_NODE ? { ...c, h: faqH } : c.node === FOOT_NODE ? { ...c, y: footY } : c));
  return { cells, H: footY + (taste ? 56 : 150) + 16 };
};

const layoutNarrow = (taste: boolean, faqH: number) => {
  let y = 16;
  const cells: Cell[] = ROWS_NARROW.map((r, row) => {
    const h = r.node === FAQ_NODE_N ? faqH : taste ? (r.tasteH ?? r.h) : r.h;
    if (r.head) y += 24;
    const cell = { node: r.node, x: 16, y, w: 336, h, col: 0, row, mid: r.mid };
    y += h + 16;
    return cell;
  });
  return { cells, H: y };
};

export const rulersFor = (era: Era): RulerSpec[] => [
  { cell: "hero", kind: "text", a: "hero-title", from: era === "y24" ? "Jakarta 38" : "Geist 42", to: "Allo 46" },
  { cell: "hero", kind: "h", a: "hero-btn", good: 36 },
  { cell: "hero", kind: "gapX", a: "hero-btn", b: "hero-link", good: 8 },
  { cell: "stats", kind: "gapX", a: "stat-0", b: "stat-1", good: 0 },
  { cell: "stats", kind: "gapX", a: "stat-1", b: "stat-2", good: 0 },
  { cell: "feature", kind: "w", a: "feat-tile", good: 18 },
  { cell: "feature", kind: "padL", a: "cell-feature", b: "feat-tile", good: 20 },
  { cell: "settings", kind: "w", a: "set-track-0", good: 166 },
  { cell: "empty", kind: "w", a: "empty-icon", good: 16 },
  { cell: "empty", kind: "w", a: "empty-btn", good: 62, side: "bottom" },
  { cell: "alert", kind: "w", a: "alert-bar", good: 90, side: "bottom" },
];

type Step = { stage?: number; era?: Era };
export type Run = Pass & { seq: Step[] };

/**
 * The score: which look the page wears, how many fixes have landed, and the pass that's
 * playing between them. Shared by this page and the shop's compact demo.
 */
export function useScore() {
  // Opens on what a model builds today, so the first thing you do is give it taste.
  const [mode, setMode] = useState<Mode>("y26");
  const [stage, setStage] = useState(0);
  const [era, setEra] = useState<Era>("y26");
  const [pass, setPass] = useState<Run | null>(null);
  const [reduce, setReduce] = useState(false);

  useEffect(() => {
    const m = matchMedia("(prefers-reduced-motion: reduce)");
    const read = () => setReduce(m.matches);
    read();
    m.addEventListener("change", read);
    return () => m.removeEventListener("change", read);
  }, []);

  useEffect(() => {
    if (!pass) return;
    const timers = pass.seq.map((s, i) =>
      setTimeout(() => {
        if (s.era) setEra(s.era);
        if (s.stage !== undefined) setStage(s.stage);
      }, BEATS[i]),
    );
    timers.push(setTimeout(() => setPass(null), BEATS[pass.seq.length - 1] + OUTRO));
    return () => timers.forEach(clearTimeout);
  }, [pass]);

  const go = (next: Mode) => {
    if (next === mode) return;
    setMode(next);
    const seq: Step[] = [];
    let toTaste = true;
    if (next === "taste") {
      for (let s = stage + 1; s <= DONE; s++) seq.push({ stage: s });
    } else if (stage > 0) {
      // Leaving taste: the page puts on the chosen slop as the fixes come undone.
      setEra(next);
      toTaste = false;
      for (let s = stage - 1; s >= 0; s--) seq.push({ stage: s });
    } else {
      // Slop to slop: one restyle beat, on the structure spring.
      toTaste = next === "y26";
      seq.push({ era: next });
    }
    // Picks up from wherever the last pass got to, so reversing mid-way is seamless.
    if (seq.length) setPass({ id: Date.now(), toTaste, t0: performance.now(), seq });
  };

  const eraSwap = pass && pass.seq.length === 1 && pass.seq[0].era;
  const phase = pass ? (eraSwap ? 3 : pass.toTaste ? stage : stage + 1) : 0;
  const dur = reduce ? 1 : (DUR[phase] ?? 680);
  return { mode, stage, era, pass, go, dur };
}

export function Landing() {
  const { mode, stage, era, pass, go, dur } = useScore();
  const [copied, setCopied] = useState(false);
  // Every install button copies the same command. Where the clipboard is unavailable, the
  // button opens the repo instead so the click still goes somewhere.
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const copy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(INSTALL);
    } catch {
      window.open(REPO_URL, "_blank", "noopener,noreferrer");
      return;
    }
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1800);
  }, []);
  useEffect(() => () => clearTimeout(timer.current), []);

  const install = useMemo(() => ({ copy, copied }), [copy, copied]);

  const [faqWide, setFaqWide] = useState(320);
  const [faqNarrow, setFaqNarrow] = useState(560);
  const wide = useMemo(() => layoutWide(stage >= STEP.copy, faqWide), [stage, faqWide]);
  const phone = useMemo(() => layoutNarrow(stage >= STEP.blob, faqNarrow), [stage, faqNarrow]);

  // Both layouts render on the server, and CSS shows the right one before hydration. After
  // that only the one that fits stays mounted.
  const [narrow, setNarrow] = useState<boolean | null>(null);
  useEffect(() => {
    const m = matchMedia(NARROW_MQ);
    const read = () => setNarrow(m.matches);
    read();
    m.addEventListener("change", read);
    return () => m.removeEventListener("change", read);
  }, []);

  return (
    <Install.Provider value={install}>
      {narrow !== true && (
        <div className={narrow === null ? "max-[899px]:hidden" : undefined}>
          <FaqHeight.Provider value={setFaqWide}>
            <Board stage={stage} era={era} pass={pass} dur={dur} cells={wide.cells} size={{ W: WIDE_W, H: wide.H }} narrow={false} />
          </FaqHeight.Provider>
        </div>
      )}
      {narrow !== false && (
        <div className={narrow === null ? "min-[900px]:hidden" : undefined}>
          <FaqHeight.Provider value={setFaqNarrow}>
            <Board stage={stage} era={era} pass={pass} dur={dur} cells={phone.cells} size={{ W: 368, H: phone.H }} narrow />
          </FaqHeight.Provider>
        </div>
      )}
      <TasteNav visible={stage >= STEP.type} narrow={!!narrow} />
      <FooterBar mode={mode} onMode={go} copy={copy} copied={copied} narrow={!!narrow} />
    </Install.Provider>
  );
}

/* ------------------------------------------------------------------ The board */

export function Board({ stage, era, pass, dur, cells, size, narrow }: { stage: number; era: Era; pass: Run | null; dur: number; cells: Cell[]; size: { W: number; H: number }; narrow: boolean }) {
  const { W, H } = size;
  const root = useRef<HTMLDivElement>(null);
  const outer = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(1);
  const rulers = useMemo(() => rulersFor(era), [era]);

  useLayoutEffect(() => {
    const el = outer.current!;
    const ro = new ResizeObserver(() => setK(Math.min(1, el.clientWidth / W)));
    ro.observe(el);
    return () => ro.disconnect();
  }, [W]);

  return (
    <Stage.Provider value={{ stage, era, narrow }}>
      <div ref={outer} className="board w-full overflow-clip" style={{ height: H * k }}>
        <div
          ref={root}
          className="uns relative mx-auto origin-top-left antialiased"
          style={{ width: W, height: H, scale: k === 1 ? undefined : `${k}`, ...globals(stage, era), ["--dur" as string]: `${dur}ms` }}
        >
          <style>{CSS + REDLINE_CSS}</style>
          {cells.map((c, i) => {
            const across = (pass?.toTaste ?? true) ? c.col : 2 - c.col;
            const d = pass ? across * RIPPLE + Math.min(c.row, 6) * ROW : 0;
            return (
              <div key={i} data-m={c.mid} className="cell absolute" style={{ left: c.x, top: c.y, width: c.w, height: c.h, ["--d" as string]: `${d}ms` }}>
                {c.node}
              </div>
            );
          })}
          <Redlines root={root} pass={pass} scanMs={SCAN} width={W} rulers={rulers} typeOn={stage >= STEP.type} />
        </div>
      </div>
    </Stage.Provider>
  );
}

/* ------------------------------------------------------------------ The footer bar */

const OPTIONS: { value: Mode; label: string; note: string; icon: typeof IconEyeOpenFillDuo18; on: string; off: string }[] = [
  { value: "y24", label: "Slop", note: "What generated UI looked like last year", icon: IconSparkle3FillDuo18, on: HUES.violet, off: "light-dark(oklch(0.58 0.22 298), oklch(0.68 0.22 298))" },
  { value: "y26", label: "Today", note: "One-shotted by Opus 5.5 on medium effort, no skills", icon: IconBoxFillDuo18, on: HUES.orange, off: "light-dark(oklch(0.68 0.19 52), oklch(0.76 0.19 52))" },
  { value: "taste", label: "Taste", note: "The same page, built with taste", icon: IconEyeOpenFillDuo18, on: HUES.blue, off: "light-dark(oklch(0.6 0.2 255), oklch(0.7 0.19 255))" },
];

function FooterBar({ mode, onMode, copy, copied, narrow }: { mode: Mode; onMode: (m: Mode) => void; copy: () => void; copied: boolean; narrow: boolean }) {
  const note = OPTIONS.find((o) => o.value === mode)!.note;
  // One row, 6px of bar around everything, every control 40px tall, so the radii nest
  // (18 outside, 12 inside) and both ends sit the same distance from the edge. The note
  // that says how each look was made rides above it, centred.
  return (
    <div className="pointer-events-none fixed inset-x-0 z-50 flex flex-col items-center gap-2 px-4" style={{ bottom: "calc(16px + env(safe-area-inset-bottom, 0px))" }}>
      <div className="ft pointer-events-auto flex h-7 max-w-full items-center rounded-full bg-(--card) px-3 text-[12px] text-(--ink3) shadow-[0_0_0_1px_var(--hair),0_4px_12px_-6px_rgb(0_0_0/0.2)]">
        <span className="truncate">
          <Fresh text={note} />
        </span>
      </div>
      <div className="ft pointer-events-auto flex items-center gap-1.5 rounded-[18px] bg-(--card) p-1.5 shadow-[0_0_0_1px_var(--hair),0_1px_2px_rgb(0_0_0/0.06),0_16px_40px_-16px_rgb(0_0_0/0.3)]">
        <StyleSlider key={narrow ? "n" : "w"} mode={mode} onMode={onMode} kw={narrow ? 80 : 104} />
        {!narrow && (
          <div className="flex h-10 flex-col justify-center px-3 leading-tight">
            <span className="text-[14px] font-semibold tracking-[-0.01em] text-(--ink)">Free</span>
            <a href={REPO_URL} target="_blank" rel="noreferrer" className="text-[11.5px] text-(--ink3) underline decoration-(--ink4) underline-offset-2 hover:text-(--ink2)">
              Open source on GitHub
            </a>
          </div>
        )}
        <Button onClick={copy} className="gbtn h-10 w-[116px] shrink-0 rounded-[12px] px-4 text-[14px] font-medium">
          {copied ? "Copied" : "Copy install"}
        </Button>
        <span role="status" className="sr-only">
          {copied ? "Install command copied" : ""}
        </span>
      </div>
    </div>
  );
}

// A stepped slider across the three looks. The graphite knob carries the word, follows
// the pointer while you drag, and on release settles into the nearest step on a heavy,
// critically damped spring, stretching as it goes: the leading edge runs ahead on a
// stiffer spring and the trailing edge catches up. The page only changes on release.
// ui-sdk's Slider owns the value, the keyboard (arrows step, Home and End) and the ARIA.

const TH = 40;
const IN = 4;
const PAD = 24;

export function StyleSlider({ mode, onMode, kw: KW }: { mode: Mode; onMode: (m: Mode) => void; kw: number }) {
  const TW = KW * 3 + IN * 2;
  const canvas = useRef<HTMLCanvasElement>(null);
  const well = useRef<HTMLDivElement>(null);
  const sel = OPTIONS.findIndex((o) => o.value === mode);
  const [value, setValue] = useState(sel);
  const [drag, setDrag] = useState<number | null>(null);
  const [hover, setHover] = useState<number | null>(null);
  const target = useRef(IN + sel * KW);
  const kick = useRef<() => void>(() => { });

  const stopX = (i: number) => IN + i * KW;
  const knobX = drag !== null ? clamp(drag - KW / 2, IN, stopX(2)) : stopX(value);
  const near = drag !== null ? Math.round((knobX - IN) / KW) : value;

  const dark = useDark();
  useEffect(() => {
    const ink = createInk(canvas.current!, "graphite");
    if (!ink) return;
    ink.resize(TW + PAD * 2, TH + PAD * 2);
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const L = sp(target.current);
    const R = sp(target.current + KW);
    let raf = 0;
    let last = 0;
    const draw = () => ink.draw({ ink: [rect(PAD + L.x, PAD + IN, R.x - L.x, TH - IN * 2, 9)] });
    const frame = (now: number) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;
      const l = target.current;
      const right = l > L.x + 0.5;
      const leftward = l < L.x - 0.5;
      const kl = leftward ? 420 : right ? 170 : 300;
      const kr = right ? 420 : leftward ? 170 : 300;
      let moving = spring(L, l, kl, 2 * Math.sqrt(kl), dt, reduce);
      moving = spring(R, l + KW, kr, 2 * Math.sqrt(kr), dt, reduce) || moving;
      draw();
      if (moving) raf = requestAnimationFrame(frame);
      else {
        raf = 0;
        last = 0;
      }
    };
    kick.current = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, [KW, TW, dark]);

  useEffect(() => {
    target.current = knobX;
    kick.current();
  }, [knobX]);

  const pointerX = (e: PointerEvent) => {
    const r = well.current!.getBoundingClientRect();
    return ((e.clientX - r.left) / r.width) * TW;
  };

  return (
    <div
      ref={well}
      className="relative touch-none select-none"
      style={{ width: TW, height: TH }}
      onPointerDown={(e) => setDrag(pointerX(e))}
      onPointerMove={(e) => {
        if (drag !== null) setDrag(pointerX(e));
        // Only a mouse hovers; on touch a lift would stick after the finger lifts.
        if (e.pointerType !== "mouse") return;
        const i = Math.floor((pointerX(e) - IN) / KW);
        setHover(i >= 0 && i < 3 ? i : null);
      }}
      onPointerUp={() => setDrag(null)}
      onPointerCancel={() => setDrag(null)}
      onPointerLeave={() => setHover(null)}
    >
      <div className="absolute inset-0 rounded-[12px] bg-(--well) shadow-[inset_0_0_0_1px_var(--hair),inset_0_1px_2px_rgb(0_0_0/0.05)]" />
      {/* Step marks: where the knob can come to rest */}
      {OPTIONS.map((o, i) => (
        <span key={o.value} className="absolute bottom-[5px] h-[3px] w-[3px] -translate-x-1/2 rounded-full bg-(--ink4)" style={{ left: stopX(i) + KW / 2, opacity: near === i ? 0 : 0.5, transition: "opacity 160ms ease" }} />
      ))}
      <canvas ref={canvas} className="pointer-events-none absolute" style={{ left: -PAD, top: -PAD, width: TW + PAD * 2, height: TH + PAD * 2 }} />
      <div className="pointer-events-none absolute flex" style={{ left: IN, top: IN, width: TW - IN * 2, height: TH - IN * 2 }}>
        {OPTIONS.map((o, i) => {
          const on = near === i;
          const lift = !on && hover === i;
          return (
            <span key={o.value} className="flex flex-1 items-center justify-center gap-1.5 text-[13.5px] font-medium tracking-[-0.01em] whitespace-nowrap" style={{ color: on ? "#fff" : lift ? "var(--ink2)" : "var(--ink3)", transition: `color ${on ? 220 : 160}ms ease` }}>
              <span className="duo" style={{ color: on ? o.on : o.off, opacity: on || lift ? 1 : 0.7, transition: "color 220ms ease, opacity 160ms ease" }}>
                <o.icon width={15} height={15} />
              </span>
              {o.label}
            </span>
          );
        })}
      </div>
      <Slider
        value={value}
        min={0}
        max={2}
        step={1}
        format={(v) => OPTIONS[v]?.label ?? ""}
        onValueChange={(v) => setValue(v as number)}
        onValueCommit={(v) => onMode(OPTIONS[v as number].value)}
        className="absolute inset-0"
      >
        <SliderControl className="absolute inset-0 cursor-grab data-dragging:cursor-grabbing">
          <SliderTrack className="h-full" style={{ marginInline: IN + KW / 2 }}>
            <SliderThumb aria-label="How this page is designed" className="rounded-[9px] has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-(--accent-ring)" style={{ width: KW, height: TH - IN * 2 }} />
          </SliderTrack>
        </SliderControl>
      </Slider>
    </div>
  );
}
