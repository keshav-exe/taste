"use client";

import { createInk, HUES, neckFor, rect, thread, type Material, type Shape } from "@skills/ink-taste/assets/ink";
import { Flow } from "@skills/taste/assets/flow";
import { ChevronDown, ChevronRight, ChevronsUpDown, CircleCheck, CircleDashed, Eye, GitBranch, Plus, Search, Undo2 } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { useDark } from "@/lib/theme";
import { cn } from "@/lib/utils";
import type { Skin } from "../dashboard";
import { ENVS, METRICS, NAV, PROJECTS, RECENT, REGIONS, RELEASE, SERIES, STAGES, USER, WORKSPACE, initials, type Deploy, type Health, type NavItem, type Status } from "../model";
import { Range, Spark, useSprings } from "../parts";

// Ink: only the chrome is ink, poured on a WebGL canvas: the sidebar, the environment
// switch and the region menu. One highlight slides between rows, the menu grows out of its
// trigger on a neck and drains back up. Paper in light, graphite in dark. Colour lives in
// the icons; the page's own cards keep the page's colour.

const PAD = 30; // room for the ink's shadow around a canvas
const name = "text-[light-dark(#0b0b0d,#fff)]";
const dim = "text-[light-dark(rgb(11_11_13/0.72),rgb(255_255_255/0.72))]";
const ROW_HUES = [HUES.blue, HUES.orange, HUES.green, HUES.violet, HUES.pink, HUES.cyan, HUES.yellow, HUES.red];

function useInk(canvas: RefObject<HTMLCanvasElement | null>, w: number, h: number, material: Material = "auto") {
  const dark = useDark();
  const ink = useRef<ReturnType<typeof createInk>>(null);
  useEffect(() => {
    const c = canvas.current;
    if (!c || !w || !h) return;
    const i = createInk(c, material);
    i?.resize(w, h);
    ink.current = i;
    return () => {
      ink.current = null;
    };
  }, [canvas, w, h, material, dark]);
  return { ink, dark };
}

const soft = "bg-[light-dark(rgb(0_0_0/0.045),rgb(255_255_255/0.07))]";
const HEALTH: Record<Health, string> = { ok: HUES.green, building: HUES.orange, idle: "var(--ink4)" };

function Sidebar({ nav, setNav }: Deploy) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [row, setRow] = useState({ y: 0, h: 30 });
  useLayoutEffect(() => {
    const el = root.current!;
    const measure = () => {
      setSize({ w: el.offsetWidth, h: el.offsetHeight });
      const b = el.querySelector<HTMLElement>(`[data-id="${nav}"]`);
      if (b) setRow({ y: b.offsetTop + (b.offsetParent as HTMLElement).offsetTop, h: b.offsetHeight });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [nav]);
  const { ink, dark } = useInk(canvas, size.w, size.h);
  useSprings(
    [row.y, row.h],
    ([y, h]) => ink.current?.draw({ ink: [rect(10, 10, size.w - 20, size.h - 20, 14)], lift: [rect(16, y, size.w - 32, h, 8)] }),
    260,
    `${dark}${size.w}`,
  );
  const item = (i: NavItem, n: number) => (
    <button key={i.id} type="button" data-id={i.id} onClick={() => setNav(i.id)} aria-current={nav === i.id ? "page" : undefined} className={cn("relative flex h-7.5 w-full items-center gap-2.5 px-2.5 text-[13px] font-medium tracking-[-0.01em]", nav === i.id ? name : dim)}>
      <i.Icon size={14} strokeWidth={2.1} style={{ color: ROW_HUES[n] }} />
      {i.label}
      {i.count !== undefined && <span className="ml-auto text-[11.5px] tabular-nums opacity-60">{i.count}</span>}
    </button>
  );
  return (
    <div ref={root} className="relative flex flex-col px-4 py-4.5">
      <canvas ref={canvas} aria-hidden className="pointer-events-none absolute inset-0 size-full" />
      <div className="relative flex items-center gap-2.5 px-2.5 pt-1 pb-3">
        <span className={cn("grid size-6 place-items-center rounded-[7px] text-[11.5px] font-semibold", soft, name)}>{WORKSPACE.name[0]}</span>
        <span className={cn("text-[13px] font-semibold", name)}>{WORKSPACE.name}</span>
        <ChevronsUpDown size={13} className={cn("ml-auto", dim)} />
      </div>
      <div className={cn("relative mx-1 mb-3 flex h-7 items-center gap-2 rounded-[8px] px-2 text-[12.5px]", soft, dim)}>
        <Search size={13} strokeWidth={2.1} />
        Search
        <kbd className="ml-auto font-sans text-[11px] opacity-60">⌘K</kbd>
      </div>
      <div className="relative flex flex-col gap-0.5">
        {NAV.map((i, n) => item(i, n))}
        <p className={cn("mt-4 mb-1 flex items-center justify-between px-2.5 text-[11.5px] font-medium opacity-55", name)}>
          Projects
          <Plus size={13} />
        </p>
        {PROJECTS.map((p, n) => (
          <button key={p.id} type="button" data-id={p.id} onClick={() => setNav(p.id)} aria-current={nav === p.id ? "page" : undefined} className={cn("relative flex h-7.5 w-full items-center gap-2.5 px-2.5 text-[13px] font-medium", nav === p.id ? name : dim)}>
            <p.Icon size={14} strokeWidth={2.1} style={{ color: ROW_HUES[n + NAV.length] }} />
            {p.label}
            <span className={cn("ml-auto size-1.5 rounded-full", p.health === "building" && "motion-safe:animate-pulse")} style={{ background: HEALTH[p.health] }} />
          </button>
        ))}
      </div>
      <div className={cn("relative mt-auto flex items-center gap-2.5 rounded-[10px] p-2", soft)}>
        <span className={cn("grid size-7 place-items-center rounded-full text-[10.5px] font-medium shadow-[inset_0_0_0_1px_light-dark(rgb(0_0_0/0.08),rgb(255_255_255/0.1))]", name)}>{initials(USER.name)}</span>
        <div className="min-w-0 leading-tight">
          <p className={cn("text-[12.5px] font-medium", name)}>{USER.name}</p>
          <p className={cn("truncate text-[11px]", dim)}>{USER.email}</p>
        </div>
      </div>
    </div>
  );
}

function Header({ env, setEnv }: Deploy) {
  const bar = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [sel, setSel] = useState({ x: 0, w: 0 });
  useLayoutEffect(() => {
    const el = bar.current!;
    setSize({ w: el.offsetWidth, h: el.offsetHeight });
    const b = el.querySelector<HTMLElement>(`[data-v="${env}"]`)!;
    setSel({ x: b.offsetLeft, w: b.offsetWidth });
  }, [env]);
  const { ink, dark } = useInk(canvas, size.w + PAD * 2, size.h + PAD * 2);
  useSprings(
    [sel.x, sel.x + sel.w],
    ([l, r]) => ink.current?.draw({ ink: [rect(PAD, PAD, size.w, size.h, 10)], lift: [rect(PAD + l, PAD + 3, r - l, size.h - 6, 7)] }),
    260,
    `${dark}${size.w}`,
  );
  return (
    <div className="flex items-end justify-between">
      <div>
        <p className="flex items-center gap-1 text-[11.5px] text-(--ink3)">
          {WORKSPACE.project}
          <ChevronRight size={11} />
          {WORKSPACE.domain}
        </p>
        <h2 className="mt-0.5 text-[18px] font-semibold tracking-[-0.02em] text-(--ink)">Deployments</h2>
      </div>
      <div ref={bar} className="relative flex h-8 items-center px-0.75">
        <canvas ref={canvas} aria-hidden className="pointer-events-none absolute" style={{ left: -PAD, top: -PAD, width: size.w + PAD * 2, height: size.h + PAD * 2 }} />
        {ENVS.map((e) => (
          <button key={e.value} type="button" data-v={e.value} aria-pressed={env === e.value} onClick={() => setEnv(e.value)} className={cn("relative flex h-full items-center gap-2 px-3 text-[12.5px] font-medium", env === e.value ? name : dim)}>
            {e.label}
          </button>
        ))}
      </div>
    </div>
  );
}

const ROW = 30;
const GAP = 9;

function RegionMenu({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [open, setOpen] = useState(false);
  const [hover, setHover] = useState<number | null>(null);
  const [w, setW] = useState(0);
  const T = 32;
  const P = REGIONS.length * ROW + 8;
  useLayoutEffect(() => setW(root.current!.offsetWidth), []);
  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);
  const { ink, dark } = useInk(canvas, w + PAD * 2, T + GAP + P + PAD * 2);
  const cx = PAD + w / 2;
  useSprings(
    [open ? 1 : 0, hover ?? -1],
    ([o, hv]) => {
      const gap = GAP * o;
      const top = PAD + T + gap;
      const h = P * o;
      const shapes: Shape[] = [rect(PAD, PAD, w, T, 10)];
      if (h > 1) shapes.push(rect(PAD, top, w, h, 12), thread(cx, PAD + T - 4, cx, top + 4, 6, neckFor(gap)));
      const lift = hover !== null && o > 0.6 ? [rect(PAD + 4, top + 4 + hv * ROW, w - 8, ROW, 8)] : [];
      ink.current?.draw({ ink: shapes, lift });
    },
    170,
    `${dark}${w}`,
  );
  const current = REGIONS.find((r) => r.value === value)?.label;
  return (
    <div ref={root} className={cn("relative", open && "z-20")}>
      <canvas ref={canvas} aria-hidden className="pointer-events-none absolute" style={{ left: -PAD, top: -PAD, width: w + PAD * 2, height: T + GAP + P + PAD * 2 }} />
      <button type="button" aria-label="Region" aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen(!open)} className={cn("relative flex h-8 w-full items-center justify-between px-2.5 text-[12.5px] font-medium", name)}>
        {current}
        <ChevronDown size={15} strokeWidth={2} className={cn("transition-transform duration-300", open && "rotate-180")} />
      </button>
      <ul role="listbox" aria-label="Region" className={cn("absolute inset-x-0 p-1", !open && "pointer-events-none")} style={{ top: T + GAP }} onPointerLeave={() => setHover(null)}>
        {REGIONS.map((r, i) => (
          <li
            key={r.value}
            role="option"
            aria-selected={r.value === value}
            onPointerEnter={() => setHover(i)}
            onClick={() => {
              onChange(r.value);
              setOpen(false);
            }}
            className={cn("relative flex h-7.5 cursor-pointer items-center px-2 text-[12.5px] font-medium transition-opacity duration-200", r.value === value ? name : dim, open ? "opacity-100" : "opacity-0")}
            style={{ transitionDelay: open ? `${120 + i * 80}ms` : "0ms" }}
          >
            {r.label}
          </li>
        ))}
      </ul>
    </div>
  );
}

const card = "rounded-[14px] bg-(--panel) shadow-[0_0_0_1px_var(--hair),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.18)]";
const STAGE_HUES = [HUES.blue, HUES.violet, HUES.green];
const mono = "font-mono text-[11px] tracking-[-0.01em]";
const ACCENT = "light-dark(oklch(0.53 0.2 260), oklch(0.74 0.15 255))";

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className="flex items-center gap-2.5 text-[12.5px] font-medium text-(--ink)">
      <span className="relative h-4.5 w-8 shrink-0 rounded-[6px] bg-(--well) shadow-[inset_0_0_0_1px_var(--hair)]">
        <span
          className={cn(
            "absolute top-0.5 left-0.5 size-3.5 rounded-[4px] transition-[translate,background-color] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]",
            checked ? "translate-x-3.5 bg-[light-dark(#1b1c1f,#ececef)] shadow-[inset_0_1px_0_rgb(255_255_255/0.14),0_0_0_1px_rgb(0_0_0/0.08),0_1px_2px_rgb(0_0_0/0.35)]" : "bg-[light-dark(#fdfdfd,#3a3b40)] shadow-[0_0_0_1px_rgb(0_0_0/0.09),0_1px_2px_rgb(0_0_0/0.12)]",
          )}
        />
      </span>
      {label}
    </button>
  );
}

function Release({ env, at, working, shipped, ship, notify, setNotify }: Deploy) {
  const r = RELEASE[env];
  return (
    <section className={cn(card, "flex flex-col p-4")}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[14px] font-semibold tracking-[-0.015em] text-(--ink)">{r.name}</p>
          <p className="mt-1 flex items-center gap-1.5 text-[12px] text-(--ink3)">
            <GitBranch size={12} strokeWidth={2.1} style={{ color: HUES.violet }} />
            <span className={cn(mono, "text-(--ink2)")}>{r.branch}</span>
            <span className={mono}>{r.sha}</span>
            {r.sub}
          </p>
        </div>
        <span className="flex items-center gap-1.5 text-[12px] font-medium text-(--ink2)">
          {shipped ? <CircleCheck size={13} strokeWidth={2.2} style={{ color: HUES.green }} /> : <CircleDashed size={13} strokeWidth={2.2} className={cn("text-(--ink4)", working && "motion-safe:animate-spin")} />}
          {shipped ? "Live" : working ? "Deploying" : "Staged"}
        </span>
      </div>
      <ol className="my-5 grid grid-cols-3">
        {STAGES.map((s, i) => {
          const run = working && i === at - 1;
          return (
            <li key={s.id} className="relative flex flex-col items-center text-center">
              {i > 0 && <span aria-hidden className="absolute top-3.75 right-[calc(50%+22px)] left-[calc(-50%+22px)] h-px" style={{ background: i < at ? "var(--ink4)" : "var(--hair)" }} />}
              <span className={cn("grid size-8 place-items-center rounded-[10px] bg-(--well) shadow-[inset_0_0_0_1px_var(--hair)]", run && "motion-safe:animate-pulse")}>
                <s.Icon size={15} strokeWidth={2.1} style={{ color: i < at ? STAGE_HUES[i] : "var(--ink4)" }} />
              </span>
              <span className={cn("mt-2 text-[12.5px] font-medium", i < at ? "text-(--ink)" : "text-(--ink3)")}>{s.label}</span>
              <span className="text-[11.5px] text-(--ink3) tabular-nums">{s.detail}</span>
            </li>
          );
        })}
      </ol>
      <div className="mt-auto flex items-center justify-between">
        <Toggle label="Notify the team" checked={notify} onChange={setNotify} />
        <button
          type="button"
          onClick={ship}
          disabled={working}
          className="gbtn flex h-8 items-center rounded-[9px] px-3.5 text-[12.5px] font-medium"
        >
          {shipped ? "Roll back" : "Ship"}
        </button>
      </div>
    </section>
  );
}

function Rollout({ traffic, setTraffic, promote, setPromote, region, setRegion }: Deploy) {
  return (
    <section className={cn(card, "flex flex-col gap-3.5 p-4")}>
      <p className="text-[14px] font-semibold tracking-[-0.015em] text-(--ink)">Rollout</p>
      <div>
        <div className="flex justify-between text-[12.5px] font-medium">
          <span className="text-(--ink3)">Traffic</span>
          <Flow value={traffic} format={(n) => `${n}%`} className="text-(--ink) tabular-nums" />
        </div>
        <Range
          label="Traffic"
          value={traffic}
          onChange={setTraffic}
          className="mt-1.5 h-5"
          track="h-1.5 rounded-[3px] bg-(--well) shadow-[inset_0_0_0_1px_var(--hair)]"
          fill="h-1.5 rounded-[3px] bg-(--ink3)"
          thumb="h-4 w-3 rounded-[4px] bg-[#1b1c1f] shadow-[inset_0_1px_0_rgb(255_255_255/0.14),0_0_0_1px_light-dark(rgb(0_0_0/0.4),rgb(255_255_255/0.12)),0_1px_3px_rgb(0_0_0/0.35)]"
        />
      </div>
      <Toggle label="Promote at 100%" checked={promote} onChange={setPromote} />
      <div className="mt-auto">
        <p className="mb-1.5 text-[12.5px] font-medium text-(--ink3)">Region</p>
        <RegionMenu value={region} onChange={setRegion} />
      </div>
    </section>
  );
}

const STATUS: Record<Status, { label: string; Icon: typeof Eye; hue: string }> = {
  live: { label: "Live", Icon: CircleCheck, hue: HUES.green },
  preview: { label: "Preview", Icon: Eye, hue: HUES.blue },
  "rolled back": { label: "Rolled back", Icon: Undo2, hue: HUES.orange },
};

function Recent() {
  return (
    <section className={cn(card, "flex flex-col px-4 pt-3.5 pb-1")}>
      <p className="pb-2 text-[14px] font-semibold tracking-[-0.015em] text-(--ink)">Recent</p>
      {RECENT.map((r) => {
        const s = STATUS[r.status];
        return (
          <div key={r.sha} className="flex items-center gap-3 border-t border-(--hair) py-2.5">
            <span className="grid size-7 shrink-0 place-items-center rounded-full bg-(--well) text-[10.5px] font-medium text-(--ink2) shadow-[inset_0_0_0_1px_var(--hair)]">
              {initials(r.who)}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-medium text-(--ink)">{r.title}</p>
              <p className="mt-0.5 flex items-center gap-1.5 text-[11.5px] text-(--ink3)">
                <span className={mono}>{r.branch}</span>
                <span className={mono}>{r.sha}</span>
                <span className={mono}>{r.took}</span>
              </p>
            </div>
            <span className="w-16 text-right text-[11.5px] text-(--ink3) tabular-nums">{r.when}</span>
            <span className="flex w-24 items-center justify-end gap-1.5 text-[12px] font-medium text-(--ink2)">
              <s.Icon size={13} strokeWidth={2.2} style={{ color: s.hue }} />
              {s.label}
            </span>
          </div>
        );
      })}
    </section>
  );
}

function Metrics({ env }: Deploy) {
  const m = METRICS[env];
  return (
    <section className={cn(card, "flex flex-col p-4")}>
      <p className="text-[14px] font-semibold tracking-[-0.015em] text-(--ink)">Requests</p>
      <div className="mt-2 flex items-baseline gap-2">
        <span className="text-[24px] font-semibold tracking-[-0.03em] text-(--ink) tabular-nums">{m.requests}</span>
        <span className="text-[12px] text-(--good) tabular-nums">{m.delta}</span>
        <span className="ml-auto text-[11.5px] text-(--ink3)">24h</span>
      </div>
      <Spark values={SERIES[env]} className="mt-3 h-24" width={1.5} stroke={ACCENT} fill={["light-dark(oklch(0.53 0.2 260 / 0.1), oklch(0.74 0.15 255 / 0.12))", "transparent"]} dot={<span className="block size-2 rounded-full ring-[3px] ring-(--panel)" style={{ background: ACCENT }} />} />
      <div className="mt-3 grid grid-cols-2 border-t border-(--hair) pt-3">
        {[
          { label: "p95", value: m.p95 },
          { label: "Errors", value: m.errors },
        ].map((s, i) => (
          <div key={s.label} className={cn(i > 0 && "border-l border-(--hair) pl-3")}>
            <p className="text-[11.5px] text-(--ink3)">{s.label}</p>
            <p className="text-[13px] text-(--ink) tabular-nums">{s.value}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export const ink: Skin = { frame: "bg-(--background)", Sidebar, Header, Release, Rollout, Recent, Metrics };
