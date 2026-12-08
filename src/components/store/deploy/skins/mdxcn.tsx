"use client";

import { useEffect, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { Skin } from "../dashboard";
import { ENVS, METRICS, NAV, PROJECTS, RECENT, REGIONS, RELEASE, SERIES, STAGES, USER, WORKSPACE, type Deploy, type NavItem } from "../model";
import { Menu } from "../parts";

// mdxcn: the dashboard drawn in text. Square, mono, dashed frames with + corners and an
// accent [ TITLE ] on the edge; one accent for what's current. Every figure stays usable.

const accent = "text-(--mx-accent)";
const corner = "pointer-events-none absolute z-10 flex size-4 items-center justify-center bg-(--mx-surface) text-[13px] leading-none text-(--mx-frame) select-none";
const CORNERS = ["top-0 left-0 -translate-x-1/2 -translate-y-1/2", "top-0 right-0 translate-x-1/2 -translate-y-1/2", "bottom-0 left-0 -translate-x-1/2 translate-y-1/2", "right-0 bottom-0 translate-x-1/2 translate-y-1/2"];

function Figure({ title, className, children }: { title: string; className?: string; children: ReactNode }) {
  return (
    <figure className={cn("mx-frame relative px-5 pt-6 pb-5 text-(--ink)", className)}>
      <figcaption className={cn("absolute top-0 left-1/2 z-10 -translate-x-1/2 -translate-y-1/2 bg-(--mx-surface) px-2.5 tracking-wide whitespace-nowrap uppercase", accent)}>[ {title} ]</figcaption>
      {CORNERS.map((p) => (
        <span key={p} aria-hidden className={cn(corner, p)}>
          +
        </span>
      ))}
      {children}
    </figure>
  );
}

function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button type="button" role="checkbox" aria-checked={checked} onClick={() => onChange(!checked)} className="text-left whitespace-pre text-(--ink2) hover:text-(--ink)">
      <span className={checked ? "text-(--ink)" : "text-(--ink3)"}>{checked ? "[x]" : "[ ]"}</span> {label}
    </button>
  );
}

function Sidebar({ nav, setNav }: Deploy) {
  const row = (i: NavItem) => (
    <button key={i.id} type="button" onClick={() => setNav(i.id)} aria-current={nav === i.id ? "page" : undefined} className={cn("grid w-full grid-cols-[1.25rem_minmax(0,1fr)_auto] py-1 text-left", nav === i.id ? accent : "text-(--ink3) hover:text-(--ink)")}>
      <span aria-hidden>{nav === i.id ? "▸" : ""}</span>
      {i.label.toLowerCase()}
      {i.count !== undefined && <span className="tabular-nums">{i.count}</span>}
    </button>
  );
  return (
    <nav className="relative flex flex-col bg-(--mx-stage) px-5 py-5">
      <span aria-hidden className="mx-rule-y absolute inset-y-0 right-0" />
      <p className="mb-3 pl-5 text-(--ink)">
        ~/{WORKSPACE.name.toLowerCase()} <span className="text-(--ink4)">[{WORKSPACE.plan.toLowerCase()}]</span>
      </p>
      <p className="mx-frame mb-4 flex justify-between px-2 py-1 text-(--ink4)">
        <span>/ search</span>
        <span>⌘k</span>
      </p>
      {NAV.map(row)}
      <p className="mt-5 mb-1 pl-5 text-(--ink4)">projects</p>
      {PROJECTS.map((p) => (
        <p key={p.id} className="grid grid-cols-[1.25rem_minmax(0,1fr)_auto] py-0.5 text-(--ink3)">
          <span className={p.health === "idle" ? "text-(--mx-faint)" : cn("text-(--ink2)", p.health === "building" && "motion-safe:animate-pulse")}>{p.health === "idle" ? "○" : "●"}</span>
          {p.label}
          <span className="text-(--ink4)">{p.health === "ok" ? "ready" : p.health}</span>
        </p>
      ))}
      <p className="mt-auto border-t border-dashed border-(--mx-frame) pt-3 pl-5 text-(--ink4)">
        {USER.email}
      </p>
    </nav>
  );
}

function Header({ env, setEnv }: Deploy) {
  return (
    <div className="flex items-end justify-between">
      <div>
        <p className="text-(--ink4)">
          {WORKSPACE.project} / {WORKSPACE.domain}
        </p>
        <h2 className="text-[18px] font-medium tracking-[-0.04em] text-(--ink)">Deployments</h2>
      </div>
      <div className="flex gap-4">
        {ENVS.map((e) => (
          <button key={e.value} type="button" aria-pressed={env === e.value} onClick={() => setEnv(e.value)} className={env === e.value ? accent : "text-(--ink3) hover:text-(--ink)"}>
            {env === e.value ? `[ ${e.value} ]` : e.value}
          </button>
        ))}
      </div>
    </div>
  );
}

const SPIN = ["◐", "◓", "◑", "◒"];

function Release({ env, at, working, shipped, ship, notify, setNotify }: Deploy) {
  const r = RELEASE[env];
  const [f, setF] = useState(0);
  useEffect(() => {
    if (!working) return;
    const t = setInterval(() => setF((n) => n + 1), 140);
    return () => clearInterval(t);
  }, [working]);
  return (
    <Figure title={r.name} className="flex h-full flex-col">
      <div className="flex items-baseline justify-between">
        <span className="text-(--ink3)">
          <span className="text-(--ink2)">{r.branch}</span> @ {r.sha} · {r.sub.toLowerCase()}
        </span>
        <span className={shipped ? accent : "text-(--ink3)"}>{shipped ? "live" : "staged"}</span>
      </div>
      <ol className="my-5 grid grid-cols-3">
        {STAGES.map((s, i) => {
          const run = working && i === at - 1;
          const done = i < at && !run;
          return (
            <li key={s.id} className="relative flex flex-col items-center text-center">
              {i > 0 && (
                <span aria-hidden className={cn("absolute top-0 right-[calc(50%+1ch)] left-[calc(-50%+1ch)] overflow-hidden whitespace-nowrap", i < at ? "text-(--ink)" : "text-(--mx-frame)")}>
                  {"─".repeat(40)}
                </span>
              )}
              <span aria-hidden className={run ? accent : done ? "text-(--ink)" : "text-(--ink3)"}>
                {run ? SPIN[f % 4] : done ? "●" : "○"}
              </span>
              <span className={cn("mt-1.5", i < at ? "text-(--ink)" : "text-(--ink3)")}>{s.label.toLowerCase()}</span>
              <span className="text-(--ink3) tabular-nums">{s.detail.toLowerCase()}</span>
            </li>
          );
        })}
      </ol>
      <div className="mt-auto flex items-center justify-between">
        <Check label="notify the team" checked={notify} onChange={setNotify} />
        <button type="button" onClick={ship} disabled={working} className={working ? "text-(--ink3)" : cn(accent, "hover:text-(--ink)")}>
          {working ? "[ shipping ]" : shipped ? "[ roll back ]" : "[ ship ]"}
        </button>
      </div>
    </Figure>
  );
}

function Rollout({ traffic, setTraffic, promote, setPromote, region, setRegion }: Deploy) {
  const cells = 20;
  const on = Math.round(traffic / 5);
  return (
    <Figure title="Rollout" className="flex h-full flex-col gap-5">
      <div>
        <div className="flex justify-between">
          <span className="text-(--ink3)">traffic</span>
          <span className="tabular-nums">{traffic}%</span>
        </div>
        <div className="mt-2 flex tracking-[-0.05em]">
          {Array.from({ length: cells }, (_, i) => (
            <button key={i} type="button" aria-label={`Set traffic to ${(i + 1) * 5}%`} onClick={() => setTraffic((i + 1) * 5)} className={i < on ? "text-(--ink2)" : "text-(--mx-faint) hover:text-(--ink3)"}>
              {i < on ? "█" : "░"}
            </button>
          ))}
        </div>
      </div>
      <Check label="promote at 100%" checked={promote} onChange={setPromote} />
      <div className="flex items-center justify-between gap-4">
        <span className="text-(--ink3)">region</span>
        <div className="w-36">
          <Menu
            label="Region"
            value={region}
            options={REGIONS.map((o) => ({ ...o, label: o.label.toLowerCase() }))}
            onChange={setRegion}
            icon={<span aria-hidden>▾</span>}
            trigger="flex w-full items-center justify-between text-(--ink) hover:text-(--mx-accent)"
            panel="mx-frame mt-2 bg-(--mx-surface) px-3 py-2"
            item="py-0.5 text-(--ink3) hover:text-(--ink)"
            itemOn="text-(--mx-accent)"
          />
        </div>
      </div>
    </Figure>
  );
}

function Recent() {
  return (
    <Figure title="Recent">
      {RECENT.map((r) => (
        <div key={r.sha} className="grid grid-cols-[4.5rem_minmax(0,1fr)_5rem_6rem] gap-x-3 py-1.5">
          <span className="text-(--ink3)">{r.sha}</span>
          <span className="truncate">{r.title.toLowerCase()}</span>
          <span className="text-(--ink3)">{r.when.toLowerCase()}</span>
          <span className={cn("text-right", r.status === "live" ? accent : "text-(--ink3)")}>{r.status}</span>
        </div>
      ))}
    </Figure>
  );
}

const BLOCKS = "▁▂▃▄▅▆▇█";
const ROWS = 6;

function Metrics({ env }: Deploy) {
  const m = METRICS[env];
  const v = SERIES[env];
  const lo = Math.min(...v);
  const hi = Math.max(...v);
  return (
    <Figure title="Requests">
      <div className="flex items-baseline justify-between">
        <span className="text-[20px] tracking-[-0.04em] text-(--ink)">{m.requests}</span>
        <span className="text-(--ink3)">{m.delta}</span>
      </div>
      <div aria-hidden className="mt-3 grid grid-cols-[repeat(24,minmax(0,1fr))] text-[15px] leading-none">
        {Array.from({ length: ROWS }, (_, row) =>
          v.map((x, i) => {
            // Eighths of a cell filled in this row, counting up from the bottom.
            const level = Math.max(1, Math.round(((x - lo) / (hi - lo || 1)) * ROWS * 8));
            const fill = Math.min(8, Math.max(0, level - (ROWS - 1 - row) * 8));
            return (
              <span key={`${row}-${i}`} className={cn("text-center", i === v.length - 1 ? accent : "text-(--ink4)")}>
                {fill ? BLOCKS[fill - 1] : "\u00a0"}
              </span>
            );
          }),
        )}
      </div>
      <p className="mt-1 flex justify-between text-(--ink4)">
        <span>-24h</span>
        <span>now</span>
      </p>
      <div className="mt-3 grid grid-cols-2 border-t border-dashed border-(--mx-frame) pt-2">
        <span>
          <span className="text-(--ink3)">p95</span> {m.p95}
        </span>
        <span>
          <span className="text-(--ink3)">err</span> {m.errors}
        </span>
      </div>
    </Figure>
  );
}

export const mdxcn: Skin = { frame: "mx-scene bg-(--mx-surface) font-mono text-[12px] leading-[1.6]", Sidebar, Header, Release, Rollout, Recent, Metrics };
