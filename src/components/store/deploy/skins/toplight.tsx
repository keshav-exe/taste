"use client";

import { Flow } from "@skills/taste/assets/flow";
import { Bar, BarAction, BarDivider, BarItem, button } from "@skills/toplight-taste/assets/controls";
import { Bell, Check, ChevronRight, ChevronsUpDown, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Skin } from "../dashboard";
import { ENVS, METRICS, NAV, PROJECTS, RECENT, REGIONS, RELEASE, SERIES, STAGES, USER, WORKSPACE, initials, type Deploy, type Health, type NavItem, type Status } from "../model";
import { Menu, Range, Spark } from "../parts";

// Toplight, by its own rules: light falls from above, once. Panels and controls are paper
// (graphite in dark) with a top hairline and a soft neutral drop. Each bar's only coloured
// fill is its selected chip, in blue. The primary is graphite. Icons are plain, 1.5px.
// Colour elsewhere is a 6px dot that means something: live, building, rolled back.

const text = "text-(--ctl-ink-text)";
const muted = "text-(--ctl-muted)";
const panel = "ctl-ink rounded-ctl-16";
const seam = "border-dashed border-(--ctl-ink-dash)";
const well = "bg-(--ctl-ink-well) shadow-(--ctl-ink-well-shadow)";
const mono = "font-mono text-[11px] tracking-[-0.01em]";
const icon = { size: 15, strokeWidth: 1.5 };
const title = cn("text-[14px] font-semibold tracking-[-0.015em]", text);

const GOOD = "oklch(0.68 0.17 150)";
const WARN = "oklch(0.75 0.16 70)";
const HEALTH: Record<Health, string | undefined> = { ok: GOOD, building: WARN, idle: undefined };

function Dot({ color, pulse }: { color?: string; pulse?: boolean }) {
  return <span className={cn("size-1.5 shrink-0 rounded-full", !color && "shadow-[inset_0_0_0_1px_var(--ctl-ink-dash)]", pulse && "motion-safe:animate-pulse")} style={color ? { background: color } : undefined} />;
}

function Sidebar({ nav, setNav }: Deploy) {
  const row = (i: NavItem) => {
    const on = nav === i.id;
    return (
      <BarItem key={i.id} size="sm" selected={on} onClick={() => setNav(i.id)} className={cn("w-full justify-start gap-2.5 px-2.5", on ? "text-white" : text)}>
        <i.Icon {...icon} className={on ? undefined : "text-(--ctl-ink-icon)"} />
        {i.label}
        {i.count !== undefined && <span className={cn("ml-auto text-[11.5px] tabular-nums", on ? "text-white/75" : muted)}>{i.count}</span>}
      </BarItem>
    );
  };
  return (
    <div className="py-3 pl-3">
      <div className={cn(panel, "flex h-full flex-col p-1.5")}>
        <div className="flex h-9 items-center gap-2.5 px-2">
          <span className={cn("ctl-secondary grid size-6 place-items-center rounded-ctl-8 text-[11.5px] font-semibold", text)}>{WORKSPACE.name[0]}</span>
          <span className={cn("text-[13px] font-semibold tracking-[-0.01em]", text)}>{WORKSPACE.name}</span>
          <ChevronsUpDown size={13} strokeWidth={1.5} className={cn("ml-auto", muted)} />
        </div>
        <div className={cn("mx-0.5 mt-1 mb-2 flex h-7 items-center gap-2 rounded-ctl-8 px-2.5 text-[12.5px]", well, muted)}>
          <Search size={13} strokeWidth={1.5} />
          Search
          <span className="ml-auto text-[11px]">⌘K</span>
        </div>
        <div className="flex flex-col gap-0.5">{NAV.map(row)}</div>
        <BarDivider vertical dashed className="my-2.5" />
        <p className={cn("px-2.5 pb-1 text-[11.5px]", muted)}>Projects</p>
        {PROJECTS.map((p) => (
          <div key={p.id} className={cn("flex h-7 items-center gap-2.5 px-2.5 text-[13px]", text)}>
            <p.Icon {...icon} className="text-(--ctl-ink-icon)" />
            {p.label}
            <span className="ml-auto">
              <Dot color={HEALTH[p.health]} pulse={p.health === "building"} />
            </span>
          </div>
        ))}
        <div className="mt-auto flex items-center gap-2.5 border-t border-dashed border-(--ctl-ink-dash) px-2 pt-3 pb-1.5">
          <span className={cn("ctl-secondary grid size-7 place-items-center rounded-full text-[10.5px] font-medium", text)}>{initials(USER.name)}</span>
          <div className="min-w-0 leading-tight">
            <p className={cn("text-[12.5px] font-medium", text)}>{USER.name}</p>
            <p className={cn("truncate text-[11px]", muted)}>{USER.email}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function Header({ env, setEnv }: Deploy) {
  return (
    <div className="flex items-end justify-between">
      <div>
        <p className={cn("flex items-center gap-1 text-[11.5px]", muted)}>
          {WORKSPACE.project}
          <ChevronRight size={11} strokeWidth={1.5} />
          {WORKSPACE.domain}
        </p>
        <h2 className={cn("mt-0.5 text-[18px] font-semibold tracking-[-0.02em]", text)}>Deployments</h2>
      </div>
      <Bar size="sm" material="ink" role="radiogroup" aria-label="Environment">
        {ENVS.map((e) => (
          <BarItem key={e.value} size="sm" role="radio" aria-checked={env === e.value} selected={env === e.value} onClick={() => setEnv(e.value)} className={env === e.value ? "text-white" : text}>
            {e.label}
          </BarItem>
        ))}
      </Bar>
    </div>
  );
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className={cn("flex items-center gap-2.5 text-[13px]", text)}>
      <span className={cn("relative h-5 w-8.5 shrink-0 rounded-full transition-colors duration-200", checked ? "ctl-primary" : well)}>
        <span className={cn("ctl-secondary absolute top-0.5 left-0.5 size-4 rounded-full transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]", checked && "translate-x-3.5")} />
      </span>
      {label}
    </button>
  );
}

function Release({ env, at, working, shipped, ship, notify, setNotify }: Deploy) {
  const r = RELEASE[env];
  return (
    <section className={cn(panel, "flex flex-col p-4")}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className={title}>{r.name}</p>
          <p className={cn("mt-1 flex items-center gap-2 text-[12px]", muted)}>
            <span className={cn("ctl-secondary rounded-[6px] px-1.5 py-px", mono, text)}>{r.branch}</span>
            <span className={mono}>{r.sha}</span>
            {r.sub}
          </p>
        </div>
        <span className={cn("flex items-center gap-1.5 text-[12px]", muted)}>
          <Dot color={shipped ? GOOD : working ? WARN : undefined} pulse={working} />
          {shipped ? "Live" : working ? "Deploying" : "Staged"}
        </span>
      </div>
      <ol className="my-5 grid grid-cols-3">
        {STAGES.map((s, i) => {
          const run = working && i === at - 1;
          const done = i < at && !run;
          return (
            <li key={s.id} className="relative flex flex-col items-center text-center">
              {i > 0 && <span aria-hidden className={cn("absolute top-4 right-[calc(50%+24px)] left-[calc(-50%+24px)] border-t", i < at ? "border-(--ctl-ink-text)/50" : seam)} />}
              <span className={cn("grid size-8 place-items-center rounded-ctl-10", done ? "ctl-primary" : run ? cn("ctl-secondary", text) : cn(well, muted))}>
                {done ? <Check size={15} strokeWidth={2} /> : run ? <span className="size-3.5 rounded-full border-[1.5px] border-(--ctl-ink-dash) border-t-(--ctl-ink-text) motion-safe:animate-spin" /> : <s.Icon {...icon} />}
              </span>
              <span className={cn("mt-2 text-[12.5px] font-medium", i < at ? text : muted)}>{s.label}</span>
              <span className={cn("text-[11.5px] tabular-nums", muted)}>{s.detail}</span>
            </li>
          );
        })}
      </ol>
      <Bar size="sm" end="open" className="mt-auto w-full" aria-label="Release">
        <BarItem size="sm" selected={notify} aria-pressed={notify} onClick={() => setNotify(!notify)} className={notify ? "text-white" : text}>
          <Bell size={13} strokeWidth={1.5} />
          Notify team
        </BarItem>
        <BarDivider size="sm" dashed />
        <span className={cn("flex-1 truncate px-1 text-[12px]", muted)}>Approved by {r.author}</span>
        <BarAction size="sm" onClick={ship} disabled={working}>
          {shipped ? "Roll back" : "Ship"}
        </BarAction>
      </Bar>
    </section>
  );
}

function Rollout({ traffic, setTraffic, promote, setPromote, region, setRegion }: Deploy) {
  return (
    <section className={cn(panel, "flex flex-col gap-4 p-4")}>
      <p className={title}>Rollout</p>
      <div>
        <div className="flex justify-between text-[12.5px]">
          <span className={muted}>Traffic</span>
          <Flow value={traffic} format={(n) => `${n}%`} className={cn("tabular-nums", text)} />
        </div>
        <Range label="Traffic" value={traffic} onChange={setTraffic} className="mt-1.5 h-5" track={cn("h-1.5 rounded-full", well)} fill="h-1.5 rounded-full bg-(--ctl-ink-text)/70" thumb="ctl-secondary size-4 rounded-full" />
      </div>
      <Toggle label="Promote at 100%" checked={promote} onChange={setPromote} />
      <div className={cn("mt-auto flex items-center gap-3 border-t pt-4", seam)}>
        <span className={cn("text-[12.5px]", muted)}>Region</span>
        <div className="flex-1">
          <Menu
            label="Region"
            value={region}
            options={REGIONS}
            onChange={setRegion}
            trigger={cn(button({ variant: "secondary", size: "sm" }), "w-full justify-between")}
            panel="ctl-ink mt-1.5 rounded-ctl-12 p-1"
            item={cn("h-7 rounded-ctl-8 px-2 text-[12.5px] hover:bg-(--ctl-hover)", text)}
            itemOn="font-medium"
          />
        </div>
      </div>
    </section>
  );
}

const STATUS: Record<Status, { label: string; color?: string }> = {
  live: { label: "Live", color: GOOD },
  preview: { label: "Preview" },
  "rolled back": { label: "Rolled back", color: WARN },
};

function Recent() {
  return (
    <section className={cn(panel, "flex flex-col px-4 pt-3.5 pb-1.5")}>
      <p className={cn(title, "pb-2")}>Recent</p>
      {RECENT.map((r) => {
        const s = STATUS[r.status];
        return (
          <div key={r.sha} className={cn("flex items-center gap-3 border-t py-2.5", seam)}>
            <span className={cn("ctl-secondary grid size-7 shrink-0 place-items-center rounded-full text-[10.5px] font-medium", text)}>{initials(r.who)}</span>
            <div className="min-w-0 flex-1">
              <p className={cn("truncate text-[13px] font-medium", text)}>{r.title}</p>
              <p className={cn("mt-0.5 flex items-center gap-2", mono, muted)}>
                <span>{r.branch}</span>
                <span>{r.sha}</span>
                <span>{r.took}</span>
              </p>
            </div>
            <span className={cn("w-16 text-right text-[12px] tabular-nums", muted)}>{r.when}</span>
            <span className={cn("flex w-24 items-center justify-end gap-1.5 text-[12px]", text)}>
              <Dot color={s.color} />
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
    <section className={cn(panel, "flex flex-col p-4")}>
      <p className={title}>Requests</p>
      <div className="mt-2 flex items-baseline gap-2">
        <span className={cn("text-[24px] font-semibold tracking-[-0.03em] tabular-nums", text)}>{m.requests}</span>
        <span className="text-[12px] tabular-nums" style={{ color: GOOD }}>
          {m.delta}
        </span>
        <span className={cn("ml-auto text-[11.5px]", muted)}>24h</span>
      </div>
      <Spark
        values={SERIES[env]}
        className="mt-3 h-24"
        width={1.5}
        stroke="var(--ctl-ink-text)"
        fill={["light-dark(rgb(9 9 11 / 0.07), rgb(255 255 255 / 0.08))", "transparent"]}
        dot={<span className="ctl-primary block size-2.5 rounded-full" />}
      />
      <div className={cn("mt-3 grid grid-cols-2 border-t pt-3", seam)}>
        {[
          { label: "p95", value: m.p95 },
          { label: "Errors", value: m.errors },
        ].map((s, i) => (
          <div key={s.label} className={cn(i > 0 && cn("border-l pl-3", seam))}>
            <p className={cn("text-[11.5px]", muted)}>{s.label}</p>
            <p className={cn("text-[13px] tabular-nums", text)}>{s.value}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export const toplight: Skin = { frame: "bg-[light-dark(#f4f4f5,#141416)]", Sidebar, Header, Release, Rollout, Recent, Metrics };
