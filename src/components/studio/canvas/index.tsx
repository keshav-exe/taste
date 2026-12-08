"use client";

import { bindDrag, dragThreshold } from "@ui-sdk/core";
import { createVelocityTracker, projectDistance } from "@ui-sdk/core/gesture";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ComponentType } from "react";
import { shown, type Config } from "@/lib/studio/config";
import { lookCss } from "@/lib/studio/look";
import { IconProvider } from "../icons";
import { Alerts, Averaging, Balance, CardBalance, ConnectBank, Contributions, Holdings, Payout, Savings, Spending, Transactions, Transfer, Upcoming } from "./finance";
import { Devices, Energy, Faq, Kitchen, LivingRoom, NowPlaying, Scenes, Syncing, Thermostat } from "./home";
import { RootProvider } from "./kit";
import { Activity, DangerZone, Feedback, Invite, Plan, Sidebar, SignIn, Team, Tools, Usage } from "./product";

// The preview is one endless sheet of product cards you can wander in any direction, the way
// the portfolio's sandbox moves: the wheel sets a target the sheet eases toward, a drag
// follows the pointer and flings on release, arrow keys step.
//
// Each column is its own endless stack, a different order of every card, so neighbours never
// match. Heights come from one hidden copy of every card, measured once and again when the
// look changes, so a card's place is known before it exists. Only cards near the screen
// exist; each arrives as a skeleton in the card's own surface and becomes the real card a
// frame or two later, at most two a frame, and never while the sheet is flying.
//
// At the edges the sheet bends away, like the face of a lens: cards shrink, tilt and fade
// toward the rim, so the canvas reads as going on rather than cut off.

const CARDS: ComponentType[] = [
  Contributions, Transactions, Payout, CardBalance, Savings, Spending, Transfer, Holdings, ConnectBank, Upcoming, Balance, Alerts, Averaging,
  LivingRoom, Thermostat, Devices, NowPlaying, Kitchen, Energy, Scenes, Faq, Syncing,
  Sidebar, Team, SignIn, Tools, Activity, Plan, Usage, Invite, Feedback, DangerZone,
];
const N = CARDS.length;
const COL = 300;
const GAP = 18;
const PX = COL + GAP;
const MARGIN = 360;

const mod = (a: number, n: number) => ((a % n) + n) % n;

/** A fixed shuffle per seed, so the server, the client and every visit agree. */
function shuffled(seed: number) {
  const a = Array.from({ length: N }, (_, i) => i);
  let s = seed * 7919 + 17;
  for (let i = N - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const ORDERS = [0, 1, 2, 3, 4].map(shuffled);
/** Which card sits at position j of column c. */
const order = (c: number) => {
  const p = ORDERS[mod(c, ORDERS.length)];
  const r = mod(c * 11, N);
  return (j: number) => p[(j + r) % N];
};
/** Odd columns start lower, so tops never line up into rows. */
const lift = (c: number) => (mod(c, 2) ? 120 : 0) + mod(c * 37, 3) * 24;

type Slot = { key: string; card: number; left: number; top: number; h: number };

function layout(heights: number[], x: number, y: number, w: number, hgt: number): Slot[] {
  const out: Slot[] = [];
  const c0 = Math.floor((-x - MARGIN) / PX);
  const c1 = Math.floor((-x + w + MARGIN) / PX);
  for (let c = c0; c <= c1; c++) {
    const at = order(c);
    const tops: number[] = [];
    let period = 0;
    for (let j = 0; j < N; j++) {
      tops.push(period);
      period += heights[at(j)] + GAP;
    }
    const lo = -y - MARGIN - lift(c);
    const hi = -y + hgt + MARGIN - lift(c);
    for (let k = Math.floor(lo / period); k <= Math.floor(hi / period); k++) {
      for (let j = 0; j < N; j++) {
        const card = at(j);
        const top = k * period + tops[j];
        const h = heights[card];
        if (top + h > lo && top < hi) out.push({ key: `${c}:${k}:${j}`, card, left: c * PX, top: top + lift(c), h });
      }
    }
  }
  return out;
}

// ------------------------------------------------------------------ Mounting

/** Cards waiting to swap their skeleton for the real thing, drained a couple per frame. */
const waiting = new Map<string, () => void>();
const seen = new Set<string>();
let draining = 0;
let flying = false;
function drain() {
  draining = 0;
  if (!flying) {
    let n = 2;
    for (const [key, go] of waiting) {
      waiting.delete(key);
      go();
      if (--n === 0) break;
    }
  }
  if (waiting.size) draining = requestAnimationFrame(drain);
}
function enqueue(key: string, go: () => void) {
  waiting.set(key, go);
  if (!draining) draining = requestAnimationFrame(drain);
}

function Skeleton({ h }: { h: number }) {
  const rows = Math.max(1, Math.floor((h - 150) / 46));
  return (
    <div data-slot="card" data-skeleton="" style={{ height: h }} aria-hidden>
      <span data-sk style={{ width: "48%", height: 13 }} />
      <span data-sk style={{ width: "72%" }} />
      <span data-sk data-block style={{ height: Math.min(96, Math.max(24, h * 0.22)) }} />
      {Array.from({ length: rows }, (_, i) => (
        <span key={i} data-sk style={{ width: `${[86, 64, 78, 58][i % 4]}%` }} />
      ))}
    </div>
  );
}

function Tile({ slot, register }: { slot: Slot; register: (key: string, el: HTMLDivElement | null) => void }) {
  const [ready, setReady] = useState(() => seen.has(slot.key));
  useEffect(() => {
    if (ready) return;
    enqueue(slot.key, () => {
      seen.add(slot.key);
      if (seen.size > 400) seen.delete(seen.values().next().value!);
      setReady(true);
    });
    return () => void waiting.delete(slot.key);
  }, [ready, slot.key]);
  const C = CARDS[slot.card];
  return (
    <div ref={(el) => register(slot.key, el)} data-tile className="absolute" style={{ left: slot.left, top: slot.top, width: COL, minHeight: slot.h }}>
      {ready ? (
        <div data-arrive>
          <C />
        </div>
      ) : (
        <Skeleton h={slot.h} />
      )}
    </div>
  );
}

// ------------------------------------------------------------------ The sheet

/** Rim blur layers: radius in px, then where its mask starts and is full, in % of the radius. */
const RIM: [number, number, number][] = [
  [1.5, 52, 68],
  [4, 62, 82],
  [10, 74, 98],
];

const smooth = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Things inside a card the sheet must leave alone: pressing them is using them. */
const OWN = 'button, a, input, textarea, select, label, [role="slider"], [role="switch"], [role="option"], [role="menuitem"], [contenteditable], [data-slot$="-content"], [data-slot$="-thumb"], [data-slot="slider"]';
const POPUP = '[data-slot$="-content"], [role="dialog"], [role="listbox"], [role="menu"]';

const CANVAS_CSS = `
[data-canvas] [data-slot="card"] { backdrop-filter: none; -webkit-backdrop-filter: none; }
[data-canvas] [data-skeleton] { overflow: hidden; }
[data-canvas] [data-sk] { display: block; flex: none; height: 9px; border-radius: calc(4px * var(--t-round)); background: var(--t-well); animation: t-sk 1.6s ease-in-out infinite; }
[data-canvas] [data-sk][data-block] { width: 100%; border-radius: calc(var(--t-radius) * 0.5); margin-block: 4px; }
[data-canvas] [data-arrive] { animation: t-arrive 420ms cubic-bezier(0.22, 1, 0.36, 1) both; }
@keyframes t-sk { 50% { opacity: 0.5; } }
@keyframes t-arrive { from { opacity: 0; translate: 0 6px; } }
@media (prefers-reduced-motion: reduce) { [data-canvas] [data-sk] { animation: none; } [data-canvas] [data-arrive] { animation-duration: 1ms; } }
`;

/** The sheet has no ground of its own: it sits on the page, in the page's light or dark, and fades into it at the rim. */
export function Canvas({ config }: { config: Config }) {
  const css = useMemo(() => lookCss(config, { scope: "[data-canvas]", preview: true }), [config]);
  const [root, setRoot] = useState<HTMLDivElement | null>(null);
  const sheet = useRef<HTMLDivElement | null>(null);
  const world = useRef<HTMLDivElement>(null);
  const measurer = useRef<HTMLDivElement>(null);
  const pos = useRef({ x: 0, y: 0 });
  const target = useRef({ x: 0, y: 0 });
  const frame = useRef(0);
  const [heights, setHeights] = useState<number[] | null>(null);
  const heightsRef = useRef<number[] | null>(null);
  const [slots, setSlots] = useState<Slot[]>([]);
  const slotsKey = useRef("");
  const tiles = useRef(new Map<string, HTMLDivElement>());
  const slotsRef = useRef<Slot[]>([]);
  const [moved, setMoved] = useState(false);

  const register = (key: string, el: HTMLDivElement | null) => {
    if (el) tiles.current.set(key, el);
    else tiles.current.delete(key);
  };

  /** Bend the sheet at its rim: each card is placed from its known spot, never measured. */
  const warp = () => {
    const root = sheet.current;
    if (!root) return;
    const w = root.clientWidth;
    const h = root.clientHeight;
    const { x, y } = pos.current;
    for (const s of slotsRef.current) {
      const el = tiles.current.get(s.key);
      if (!el) continue;
      const nx = (s.left + COL / 2 + x - w / 2) / (w / 2);
      const ny = (s.top + s.h / 2 + y - h / 2) / (h / 2);
      const ex = smooth(0.55, 1.3, Math.abs(nx));
      const ey = smooth(0.45, 1.35, Math.abs(ny));
      const e = Math.max(ex, ey);
      if (e < 0.001) {
        el.style.transform = "";
        el.style.opacity = "";
        continue;
      }
      // A gentle bend, mostly scale and fade; the rim's blur does the rest.
      const tx = -Math.sign(nx) * ex * 26;
      const ty = -Math.sign(ny) * ey * 20;
      el.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) perspective(1200px) rotateX(${(-ny * ey * 9).toFixed(2)}deg) rotateY(${(nx * ex * 10).toFixed(2)}deg) scale(${(1 - 0.12 * e).toFixed(3)})`;
      el.style.opacity = (1 - 0.6 * e * e).toFixed(3);
    }
  };

  const paint = () => {
    const hs = heightsRef.current;
    const root = sheet.current;
    if (!root || !world.current || !hs) return;
    const { x, y } = pos.current;
    world.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    const next = layout(hs, x, y, root.clientWidth, root.clientHeight);
    const key = next.map((s) => s.key).join(" ") + "|" + hs.join(",");
    if (key !== slotsKey.current) {
      slotsKey.current = key;
      setSlots(next);
    }
    warp();
  };

  const follow = () => {
    if (frame.current) return;
    const ease = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0.4 : 0.12;
    const tick = () => {
      const p = pos.current;
      const t = target.current;
      const dx = (t.x - p.x) * ease;
      const dy = (t.y - p.y) * ease;
      p.x += dx;
      p.y += dy;
      flying = Math.hypot(dx, dy) > 24;
      const done = Math.abs(t.x - p.x) < 0.1 && Math.abs(t.y - p.y) < 0.1;
      if (done) Object.assign(p, t);
      paint();
      if (done) flying = false;
      frame.current = done ? 0 : requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  };
  const nudge = (dx: number, dy: number) => {
    target.current.x -= dx;
    target.current.y -= dy;
    if (!moved) setMoved(true);
    follow();
  };

  // Every card once, out of sight at the column's width: the sheet's ruler.
  useLayoutEffect(() => {
    const el = measurer.current;
    if (!el) return;
    const read = () => {
      const hs = Array.from(el.children, (c) => Math.ceil((c as HTMLElement).offsetHeight));
      if (hs.some((v) => v === 0)) return;
      const prev = heightsRef.current;
      if (prev && prev.every((v, i) => v === hs[i])) return;
      heightsRef.current = hs;
      setHeights(hs);
    };
    read();
    const ro = new ResizeObserver(read);
    Array.from(el.children).forEach((c) => ro.observe(c));
    return () => ro.disconnect();
  }, []);

  // Start with a column centred and a little air at the top; keep the window right on resize.
  useEffect(() => {
    const root = sheet.current;
    if (!root || !heights) return;
    if (!pos.current.x && !pos.current.y) {
      const start = { x: Math.round(root.clientWidth / 2 - COL / 2), y: 24 };
      pos.current = { ...start };
      target.current = { ...start };
    }
    paint();
    const ro = new ResizeObserver(() => paint());
    ro.observe(root);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [root, heights]);

  useLayoutEffect(() => {
    slotsRef.current = slots;
    warp();
  });
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  // The wheel pans both ways; shift turns a mouse wheel sideways. An open list keeps its own.
  useEffect(() => {
    const root = sheet.current;
    if (!root) return;
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || (e.target as Element).closest?.(POPUP)) return;
      e.preventDefault();
      const unit = e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? root.clientHeight : 1;
      const sideways = e.shiftKey && !e.deltaX;
      nudge((sideways ? e.deltaY : e.deltaX) * unit, (sideways ? 0 : e.deltaY) * unit);
    };
    root.addEventListener("wheel", onWheel, { passive: false });
    return () => root.removeEventListener("wheel", onWheel);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [root]);

  const trackX = useMemo(() => createVelocityTracker(), []);
  const trackY = useMemo(() => createVelocityTracker(), []);
  const release = useRef<(() => void) | undefined>(undefined);
  useEffect(() => () => release.current?.(), []);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || (e.target as Element).closest(OWN)) return;
    const el = e.currentTarget;
    release.current?.();
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    target.current = { ...pos.current };
    trackX.reset();
    trackY.reset();
    let last = { x: e.clientX, y: e.clientY };
    release.current = bindDrag(el, e.nativeEvent, {
      threshold: dragThreshold,
      onStart: () => {
        el.dataset.dragging = "";
        if (!moved) setMoved(true);
      },
      onMove: ({ x, y, event }) => {
        pos.current.x += x - last.x;
        pos.current.y += y - last.y;
        last = { x, y };
        target.current = { ...pos.current };
        trackX.add(event.timeStamp, pos.current.x);
        trackY.add(event.timeStamp, pos.current.y);
        paint();
      },
      onEnd: (event) => {
        delete el.dataset.dragging;
        target.current = {
          x: pos.current.x + projectDistance(trackX.velocity(event.timeStamp), 0.995),
          y: pos.current.y + projectDistance(trackY.velocity(event.timeStamp), 0.995),
        };
        follow();
      },
    });
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.target !== e.currentTarget) return;
    const step = 260;
    const keys: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    const k = keys[e.key];
    if (!k) return;
    e.preventDefault();
    nudge(...k);
  };

  // Tabbing into a card near the rim brings it to the middle instead of scrolling the sheet.
  const onFocus = (e: React.FocusEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    el.scrollTop = 0;
    el.scrollLeft = 0;
    const tile = (e.target as Element).closest("[data-tile]");
    const s = slotsRef.current.find((s) => tiles.current.get(s.key) === tile);
    if (!s) return;
    const sx = s.left + COL / 2 + pos.current.x;
    const sy = s.top + Math.min(s.h, el.clientHeight) / 2 + pos.current.y;
    if (sx > el.clientWidth * 0.2 && sx < el.clientWidth * 0.8 && sy > el.clientHeight * 0.2 && sy < el.clientHeight * 0.8) return;
    nudge(sx - el.clientWidth / 2, sy - el.clientHeight / 2);
  };

  return (
    <div data-canvas style={{ background: "transparent", ["--ground" as string]: "var(--background)" }} className="relative isolate h-full overflow-hidden">
      <style>{css}</style>
      <style>{CANVAS_CSS}</style>
      <IconProvider value={shown(config).icons} style={shown(config).iconStyle}>
        <RootProvider value={root}>
          <div
            ref={(el) => {
              sheet.current = el;
              setRoot(el);
            }}
            role="region"
            aria-label="Preview. Drag, scroll or use the arrow keys to move around."
            tabIndex={0}
            onPointerDown={onPointerDown}
            onKeyDown={onKeyDown}
            onFocus={onFocus}
            className="absolute inset-0 cursor-grab overflow-hidden outline-none select-none [touch-action:none] data-dragging:cursor-grabbing"
          >
            <div ref={world} className="absolute top-0 left-0 will-change-transform">
              {slots.map((s) => (
                <Tile key={s.key} slot={s} register={register} />
              ))}
            </div>
          </div>

          <div ref={measurer} aria-hidden inert className="pointer-events-none invisible absolute top-0 left-[-200vw]" style={{ width: COL, contain: "layout paint" }}>
            {CARDS.map((C, i) => (
              <div key={i} className="flow-root">
                <C />
              </div>
            ))}
          </div>
        </RootProvider>
      </IconProvider>

      {/* The rim: progressive blur, three layers each masked a little further in, so the sheet
          softens as it bends away; then a fade into the canvas colour on top. */}
      {RIM.map(([blur, from, to]) => (
        <div
          key={blur}
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            backdropFilter: `blur(${blur}px)`,
            WebkitBackdropFilter: `blur(${blur}px)`,
            mask: `radial-gradient(125% 120% at 50% 50%, transparent ${from}%, #000 ${to}%)`,
            WebkitMask: `radial-gradient(125% 120% at 50% 50%, transparent ${from}%, #000 ${to}%)`,
          }}
        />
      ))}
      <div aria-hidden className="pointer-events-none absolute inset-0 [background:radial-gradient(125%_120%_at_50%_50%,transparent_60%,var(--ground)_100%)]" />

      <p
        aria-hidden
        className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-[color-mix(in_oklab,var(--t-surface)_86%,transparent)] px-3 py-1.5 text-[12px] whitespace-nowrap text-(--t-muted) shadow-[0_0_0_1px_var(--t-line),0_6px_16px_-8px_rgb(0_0_0/0.3)] backdrop-blur-md transition-[opacity,translate] duration-500 ease-out"
        style={{ opacity: moved ? 0 : 1, translate: moved ? "0 8px" : "0 0" }}
      >
        Drag or scroll to explore
      </p>
    </div>
  );
}
