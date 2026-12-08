"use client";

import { Flow } from "@skills/taste/assets/flow";
import { Check } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import type { Skin } from "../dashboard";
import { ENVS, METRICS, NAV, PROJECTS, RECENT, REGIONS, RELEASE, SERIES, STAGES, initials, type Deploy, type NavItem, type Status } from "../model";
import { Menu, Range, Spark } from "../parts";

// taste on its own: no style skill, just the core rules applied through plain tokens.
// One accent (ink), colour only where a value means something, every number rolls.

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className="flex items-center gap-2.5 text-[13.5px] text-(--ink)">
      <span className={cn("relative h-5 w-9 shrink-0 rounded-full transition-colors duration-200", checked ? "bg-(--ink)" : "bg-(--hair)")}>
        <span className={cn("absolute top-0.5 left-0.5 size-4 rounded-full bg-(--panel) shadow-[0_1px_2px_rgb(0_0_0/0.2)] transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]", checked && "translate-x-4")} />
      </span>
      {label}
    </button>
  );
}

function Sidebar({ nav, setNav }: Deploy) {
  const row = (i: NavItem) => (
    <button
      key={i.id}
      type="button"
      onClick={() => setNav(i.id)}
      aria-current={nav === i.id ? "page" : undefined}
      className={cn("flex h-8 w-full items-center gap-2.5 rounded-[8px] px-2.5 text-[13.5px] transition-colors duration-150", nav === i.id ? "bg-(--well) text-(--ink)" : "text-(--ink3) hover:text-(--ink)")}
    >
      <i.Icon size={15} strokeWidth={1.8} />
      {i.label}
      {i.count !== undefined && <span className="ml-auto text-[12px] text-(--ink4) tabular-nums">{i.count}</span>}
    </button>
  );
  return (
    <nav className="flex flex-col gap-0.5 border-r border-(--hair) bg-(--shell) px-3 py-5">
      <p className="mb-4 px-2.5 text-[14px] font-semibold text-(--ink)">Halcyon</p>
      {NAV.map(row)}
      <p className="mt-5 mb-1 px-2.5 text-[12px] text-(--ink4)">Projects</p>
      {PROJECTS.map(row)}
    </nav>
  );
}

function Header({ env, setEnv }: Deploy) {
  const reduce = useReducedMotion();
  return (
    <div className="flex items-center justify-between">
      <h2 className="text-[18px] font-semibold tracking-[-0.02em] text-(--ink)">Deployments</h2>
      <div className="flex rounded-[10px] bg-(--well) p-0.5">
        {ENVS.map((e) => (
          <button key={e.value} type="button" aria-pressed={env === e.value} onClick={() => setEnv(e.value)} className={cn("relative rounded-[8px] px-3 py-1 text-[13px] font-medium transition-colors duration-200", env === e.value ? "text-(--ink)" : "text-(--ink3) hover:text-(--ink)")}>
            {env === e.value && <motion.span layoutId="taste-env" className="absolute inset-0 rounded-[8px] bg-(--panel) shadow-(--card-shadow)" transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 40 }} />}
            <span className="relative">{e.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

const card = "rounded-[16px] bg-(--panel) shadow-(--card-shadow)";

function Release({ env, at, working, shipped, ship, notify, setNotify }: Deploy) {
  const r = RELEASE[env];
  return (
    <section className={cn(card, "flex flex-col p-5")}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[15px] font-semibold tracking-[-0.015em] text-(--ink)">{r.name}</p>
          <p className="mt-0.5 text-[13px] text-(--ink3)">{r.sub}</p>
        </div>
        <span className={cn("rounded-full px-2 py-0.5 text-[12px] font-medium", shipped ? "bg-[light-dark(oklch(0.95_0.05_150),oklch(0.3_0.06_150))] text-(--good)" : "bg-(--well) text-(--ink3)")}>{shipped ? "Live" : "Staged"}</span>
      </div>
      <ol className="my-6 grid grid-cols-3">
        {STAGES.map((s, i) => {
          const run = working && i === at - 1;
          const done = i < at && !run;
          return (
            <li key={s.id} className="relative flex flex-col items-center text-center">
              {i > 0 && <span aria-hidden className={cn("absolute top-3.75 right-[calc(50%+22px)] left-[calc(-50%+22px)] h-0.5 rounded-full transition-colors duration-500", i < at ? "bg-(--ink)" : "bg-(--hair)")} />}
              <span className={cn("grid size-8 place-items-center rounded-full transition-colors duration-300", done ? "bg-(--ink) text-(--panel)" : run ? "border-2 border-(--hair) border-t-(--ink) motion-safe:animate-spin" : "bg-(--well) text-(--ink4)")}>
                {done ? <Check size={15} strokeWidth={2.4} /> : !run && <s.Icon size={15} strokeWidth={1.8} />}
              </span>
              <span className={cn("mt-2 text-[13px] font-medium", i < at ? "text-(--ink)" : "text-(--ink3)")}>{s.label}</span>
              <span className="text-[12px] text-(--ink3) tabular-nums">{s.detail}</span>
            </li>
          );
        })}
      </ol>
      <div className="mt-auto flex items-center justify-between">
        <Toggle label="Notify the team" checked={notify} onChange={setNotify} />
        <button type="button" onClick={ship} disabled={working} className="gbtn rounded-[10px] px-4 py-2 text-[13.5px] font-medium disabled:opacity-60">
          {shipped ? "Roll back" : "Ship"}
        </button>
      </div>
    </section>
  );
}

function Rollout({ traffic, setTraffic, promote, setPromote, region, setRegion }: Deploy) {
  return (
    <section className={cn(card, "flex flex-col gap-5 p-5")}>
      <p className="text-[15px] font-semibold tracking-[-0.015em] text-(--ink)">Rollout</p>
      <div>
        <div className="flex justify-between text-[13px]">
          <span className="text-(--ink2)">Traffic</span>
          <Flow value={traffic} format={(n) => `${n}%`} className="text-(--ink) tabular-nums" />
        </div>
        <Range label="Traffic" value={traffic} onChange={setTraffic} className="mt-2 h-5" track="h-1.5 rounded-full bg-(--well)" fill="h-1.5 rounded-full bg-(--ink)" thumb="size-4 rounded-full bg-(--panel) shadow-[0_0_0_1px_var(--hair),0_1px_3px_rgb(0_0_0/0.2)]" />
      </div>
      <Toggle label="Promote at 100%" checked={promote} onChange={setPromote} />
      <div>
        <p className="mb-2 text-[13px] text-(--ink2)">Region</p>
        <Menu
          label="Region"
          value={region}
          options={REGIONS}
          onChange={setRegion}
          trigger="flex h-9 w-full items-center justify-between rounded-[10px] bg-(--well) px-3 text-[13.5px] text-(--ink)"
          panel="mt-1.5 rounded-[12px] bg-(--panel) p-1 shadow-(--lift-shadow)"
          item="h-8 rounded-[8px] px-2.5 text-[13.5px] text-(--ink2) hover:bg-(--well)"
          itemOn="text-(--ink)"
        />
      </div>
    </section>
  );
}

const STATUS: Record<Status, string> = { live: "Live", preview: "Preview", "rolled back": "Rolled back" };

function Recent() {
  return (
    <section className={cn(card, "px-5 py-1")}>
      {RECENT.map((r) => (
        <div key={r.sha} className="flex items-center gap-3 border-b border-(--hair) py-3 last:border-0">
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-(--well) text-[11.5px] font-medium text-(--ink2)">{initials(r.who)}</span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13.5px] font-medium text-(--ink)">{r.title}</p>
            <p className="text-[12px] text-(--ink3) tabular-nums">
              {r.sha} · {r.when}
            </p>
          </div>
          <span className={cn("text-[13px]", r.status === "live" ? "text-(--good)" : "text-(--ink3)")}>{STATUS[r.status]}</span>
        </div>
      ))}
    </section>
  );
}

function Metrics({ env }: Deploy) {
  const m = METRICS[env];
  return (
    <section className={cn(card, "flex flex-col p-5")}>
      <div className="flex items-center justify-between text-[12.5px]">
        <span className="text-(--ink3)">Requests · 24h</span>
        <span className="text-(--good) tabular-nums">{m.delta}</span>
      </div>
      <p className="mt-1 text-[22px] font-semibold tracking-[-0.03em] text-(--ink) tabular-nums">{m.requests}</p>
      <Spark values={SERIES[env]} className="my-3 h-24" stroke="var(--ink)" width={1.5} fill={["light-dark(rgb(0 0 0/0.06),rgb(255 255 255/0.08))", "transparent"]} />
      <div className="flex justify-between text-[12px] text-(--ink3) tabular-nums">
        <span>p95 {m.p95}</span>
        <span>{m.errors} errors</span>
      </div>
    </section>
  );
}

export const taste: Skin = { frame: "bg-(--background)", Sidebar, Header, Release, Rollout, Recent, Metrics };

/* ------------------------------------------------------------------ Generated */

// The same dashboard as an agent builds it with no skill: gradients, emoji, eyebrows,
// a description under everything and a pill for every state.

const sb = "border-[#e4e4e7] dark:border-[#27272a]";
const fg = "text-[#09090b] dark:text-white";

function SlopSidebar({ nav, setNav }: Deploy) {
  const row = (i: NavItem) => (
    <button
      key={i.id}
      type="button"
      onClick={() => setNav(i.id)}
      className={cn(
        "flex h-9 w-full items-center gap-2.5 rounded-[10px] px-3 text-[13.5px]",
        nav === i.id ? "bg-gradient-to-r from-[#6366f1] to-[#a855f7] font-semibold text-white shadow-[0_4px_12px_-2px_rgb(99_102_241/0.5)]" : "text-[#52525b] dark:text-[#a1a1aa]",
      )}
    >
      <i.Icon size={16} strokeWidth={2} />
      {i.label}
      {i.count !== undefined && <span className="ml-auto rounded-full bg-[#ec4899] px-1.5 text-[11px] font-bold text-white">{i.count}</span>}
    </button>
  );
  return (
    <nav className={cn("flex flex-col gap-1 border-r bg-[#fafafa] px-3 py-5 dark:bg-[#111113]", sb)}>
      <p className="mb-4 bg-gradient-to-r from-[#6366f1] to-[#ec4899] bg-clip-text px-3 text-[17px] font-extrabold text-transparent">⚡ Halcyon</p>
      {NAV.map(row)}
      <p className="mt-4 mb-1 px-3 text-[10.5px] font-bold tracking-[0.14em] text-[#a1a1aa] uppercase">Your Projects</p>
      {PROJECTS.map(row)}
    </nav>
  );
}

function SlopHeader({ env, setEnv }: Deploy) {
  return (
    <div className="flex items-center justify-between">
      <h2 className="bg-gradient-to-r from-[#6366f1] to-[#ec4899] bg-clip-text text-[22px] font-extrabold tracking-tight text-transparent">🚀 Deployments</h2>
      <div className={cn("flex rounded-full border p-1", sb)}>
        {ENVS.map((e) => (
          <button key={e.value} type="button" onClick={() => setEnv(e.value)} className={cn("rounded-full px-3.5 py-1 text-[12.5px] font-semibold", env === e.value ? "bg-[#4f46e5] text-white shadow-[0_4px_10px_-2px_rgb(79_70_229/0.6)]" : "text-[#71717a]")}>
            {e.label}
          </button>
        ))}
      </div>
    </div>
  );
}

const slopCard = cn("rounded-[14px] border bg-white p-5 shadow-lg dark:bg-[#18181b]", sb);

function SlopToggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className={cn("relative h-6 w-11 shrink-0 rounded-full transition-colors", checked ? "bg-[#4f46e5]" : "bg-[#d4d4d8] dark:bg-[#3f3f46]")}>
      <span className={cn("absolute top-1 left-1 size-4 rounded-full bg-white shadow transition-transform", checked && "translate-x-5")} />
    </button>
  );
}

function SlopRelease({ env, at, working, shipped, ship, notify, setNotify }: Deploy) {
  const r = RELEASE[env];
  return (
    <section className={cn(slopCard, "flex flex-col")}>
      <div className="flex items-start justify-between">
        <span className="text-[10.5px] font-bold tracking-[0.14em] text-[#6366f1] uppercase">✨ Latest Release</span>
        <span className={cn("rounded-full px-2 py-0.5 text-[10.5px] font-bold uppercase", shipped ? "bg-[#dcfce7] text-[#15803d]" : "bg-[#fef9c3] text-[#a16207]")}>{shipped ? "✅ Live" : "⏳ Staged"}</span>
      </div>
      <p className={cn("mt-1 text-[17px] font-bold", fg)}>{r.name} 🎉</p>
      <p className="text-[12.5px] text-[#71717a]">{r.sub}. Ready to go live!</p>
      <ol className="my-4 grid grid-cols-3 gap-2">
        {STAGES.map((s, i) => (
          <li key={s.id} className="flex flex-col items-center gap-1.5">
            <span className={cn("grid size-9 place-items-center rounded-full text-[14px] text-white", i < at ? "bg-gradient-to-br from-[#6366f1] to-[#a855f7] shadow-[0_4px_12px_-2px_rgb(99_102_241/0.6)]" : "bg-[#e4e4e7] dark:bg-[#27272a]")}>{i < at && !(working && i === at - 1) ? "✓" : "⏳"}</span>
            <span className="text-[10.5px] font-bold tracking-[0.1em] text-[#71717a] uppercase">{s.label}</span>
          </li>
        ))}
      </ol>
      <div className="mt-auto flex items-center justify-between">
        <span className={cn("flex items-center gap-2 text-[12.5px] font-medium", fg)}>
          <SlopToggle checked={notify} onChange={setNotify} /> Notify Team 🔔
        </span>
        <button type="button" onClick={ship} className="rounded-[10px] bg-gradient-to-r from-[#6366f1] to-[#a855f7] px-4 py-2 text-[13px] font-semibold text-white shadow-[0_6px_16px_-4px_rgb(99_102_241/0.6)]">
          {shipped ? "Undo 🔄" : "Ship It! 🚀"}
        </button>
      </div>
    </section>
  );
}

function SlopRollout({ traffic, setTraffic, promote, setPromote, region, setRegion }: Deploy) {
  return (
    <section className={cn(slopCard, "flex flex-col gap-3.5")}>
      <div>
        <p className={cn("text-[15px] font-bold", fg)}>⚙️ Rollout Settings</p>
        <p className="text-[12.5px] text-[#71717a]">Configure how your release rolls out to users.</p>
      </div>
      <div>
        <div className="flex justify-between text-[12.5px]">
          <span className={cn("font-semibold", fg)}>Traffic Split</span>
          <span className="rounded-full bg-[#eef2ff] px-2 font-bold text-[#4f46e5] dark:bg-[#1e1b4b] dark:text-[#a5b4fc]">{traffic}%</span>
        </div>
        <Range label="Traffic" value={traffic} onChange={setTraffic} className="mt-2 h-5" track="h-2 rounded-full bg-[#e4e4e7] dark:bg-[#27272a]" fill="h-2 rounded-full bg-gradient-to-r from-[#6366f1] to-[#ec4899]" thumb="size-5 rounded-full border-4 border-[#6366f1] bg-white shadow-lg" />
      </div>
      <div className="flex items-center justify-between">
        <div>
          <p className={cn("text-[12.5px] font-semibold", fg)}>Auto-Promote</p>
          <p className="text-[11.5px] text-[#71717a]">Automatically promote at 100%</p>
        </div>
        <SlopToggle checked={promote} onChange={setPromote} />
      </div>
      <Menu
        label="Region"
        value={region}
        options={REGIONS}
        onChange={setRegion}
        trigger={cn("flex h-9 w-full items-center justify-between rounded-[8px] border bg-white px-3 text-[13px] dark:bg-[#18181b]", sb, fg)}
        panel={cn("mt-1 rounded-[8px] border bg-white p-1 shadow-xl dark:bg-[#18181b]", sb)}
        item={cn("h-8 rounded-[6px] px-2.5 text-[13px] hover:bg-[#eef2ff] dark:hover:bg-[#1e1b4b]", fg)}
        itemOn="font-semibold text-[#4f46e5]"
      />
    </section>
  );
}

const SLOP_STATUS: Record<Status, string> = { live: "bg-[#dcfce7] text-[#15803d]", preview: "bg-[#e0e7ff] text-[#4338ca]", "rolled back": "bg-[#fee2e2] text-[#b91c1c]" };
const SLOP_LABEL: Record<Status, string> = { live: "🟢 LIVE", preview: "👀 PREVIEW", "rolled back": "⚠️ ROLLED BACK" };

function SlopRecent() {
  return (
    <section className={cn(slopCard, "py-3.5")}>
      <div className="mb-1 flex items-center justify-between">
        <p className="text-[10.5px] font-bold tracking-[0.14em] text-[#71717a] uppercase">📋 Recent Deployments</p>
        <span className="text-[12px] font-semibold text-[#6366f1]">View All →</span>
      </div>
      {RECENT.map((r) => (
        <div key={r.sha} className={cn("flex items-center gap-3 border-t py-2", sb)}>
          <span className="grid size-7 place-items-center rounded-full bg-gradient-to-br from-[#6366f1] to-[#ec4899] text-[10.5px] font-bold text-white">{initials(r.who)}</span>
          <p className={cn("min-w-0 flex-1 truncate text-[13px] font-semibold", fg)}>{r.title}</p>
          <span className={cn("rounded-full px-2 py-0.5 text-[10.5px] font-bold", SLOP_STATUS[r.status])}>{SLOP_LABEL[r.status]}</span>
        </div>
      ))}
    </section>
  );
}

function SlopMetrics({ env }: Deploy) {
  const m = METRICS[env];
  return (
    <section className={cn(slopCard, "flex flex-col")}>
      <p className="text-[10.5px] font-bold tracking-[0.14em] text-[#6366f1] uppercase">📈 Analytics Overview</p>
      <p className={cn("mt-1 text-[24px] font-extrabold", fg)}>
        {m.requests} <span className="text-[12px] font-bold text-[#16a34a]">↑ {m.delta} 🔥</span>
      </p>
      <Spark values={SERIES[env]} className="my-3 h-24" stroke="#a855f7" width={3} fill={["rgb(168 85 247/0.45)", "rgb(236 72 153/0)"]} />
      <p className="text-[11.5px] text-[#71717a]">Your app is performing great! Keep it up! 💪</p>
    </section>
  );
}

export const slop: Skin = {
  frame: "bg-white font-[family-name:var(--font-inter)] dark:bg-[#09090b]",
  Sidebar: SlopSidebar,
  Header: SlopHeader,
  Release: SlopRelease,
  Rollout: SlopRollout,
  Recent: SlopRecent,
  Metrics: SlopMetrics,
};
