"use client";

import { Avatar, AvatarFallback } from "@ui-sdk/react/avatar";
import { Button } from "@ui-sdk/react/button";
import { SegmentedControl, SegmentedControlIndicator, SegmentedControlItem } from "@ui-sdk/react/segmented-control";
import { Select, SelectContent, SelectItem, SelectItemIndicator, SelectItemText, SelectTrigger, SelectValue } from "@ui-sdk/react/select";
import { Slider, SliderControl, SliderIndicator, SliderThumb, SliderTrack } from "@ui-sdk/react/slider";
import { Switch, SwitchThumb } from "@ui-sdk/react/switch";
import { useState, type ReactNode } from "react";
import { Line, RootProvider, useRoot } from "@/components/studio/canvas/kit";
import { Icon, IconProvider, type IconName } from "@/components/studio/icons";
import { DEFAULTS, shown, type PresetId } from "@/lib/studio/config";
import { lookCss } from "@/lib/studio/look";
import type { Skin } from "../dashboard";
import { ENVS, initials, METRICS, NAV, PROJECTS, RECENT, REGIONS, RELEASE, SERIES, STAGES, USER, WORKSPACE, type Deploy, type Env } from "../model";

// The dashboard built from the studio's own parts: ui-sdk components, dressed by a preset's
// stylesheet. A style with no hand-made skin still shows the same product as the others, in
// its own material, and a new preset gets one for free.

const NAV_ICON: Record<string, IconName> = { overview: "layers", deployments: "rocket", domains: "globe", usage: "gauge", settings: "settings", web: "box", api: "plug", docs: "file" };
const STAGE_ICON: Record<string, IconName> = { build: "box", test: "check", deploy: "rocket" };
const STATUS: Record<string, { label: string; tone?: string }> = { live: { label: "Live", tone: "good" }, preview: { label: "Preview" }, "rolled back": { label: "Rolled back", tone: "bad" } };

function Shell({ preset, children }: { preset: PresetId; children: ReactNode }) {
  const [root, setRoot] = useState<HTMLElement | null>(null);
  const c = DEFAULTS[preset];
  return (
    <div ref={setRoot} className="contents">
      <IconProvider value={shown(c).icons} style={shown(c).iconStyle}>
        <RootProvider value={root}>{children}</RootProvider>
      </IconProvider>
    </div>
  );
}

function Sidebar(d: Deploy) {
  return (
    <div className="flex flex-col py-4 pl-4">
      <section data-slot="card" className="flex flex-1 flex-col gap-3">
        <div className="flex items-center gap-2.5">
          <Avatar style={{ width: 26, height: 26, fontSize: 11 }}>
            <AvatarFallback>{WORKSPACE.name[0]}</AvatarFallback>
          </Avatar>
          <span className="flex-1 font-semibold">{WORKSPACE.name}</span>
          <span data-slot="badge">{WORKSPACE.plan}</span>
        </div>
        <nav className="grid gap-0.5" aria-label="Workspace">
          {NAV.map((n) => (
            <button key={n.id} type="button" data-slot="nav-item" data-active={d.nav === n.id || undefined} aria-current={d.nav === n.id ? "page" : undefined} onClick={() => d.setNav(n.id)}>
              <Icon name={NAV_ICON[n.id]} />
              {n.label}
              {n.count !== undefined && <span data-slot="badge">{n.count}</span>}
            </button>
          ))}
        </nav>
        <hr data-slot="separator" />
        <p data-slot="kicker" className="px-2">
          Projects
        </p>
        <div className="grid gap-0.5">
          {PROJECTS.map((p) => (
            <span key={p.id} data-slot="nav-item">
              <Icon name={NAV_ICON[p.id]} />
              {p.label}
              <span aria-hidden className="ml-auto size-1.5 rounded-full" style={{ background: p.health === "ok" ? "var(--t-good)" : p.health === "building" ? "var(--t-accent)" : "var(--t-line)" }} />
            </span>
          ))}
        </div>
        <div className="mt-auto flex items-center gap-2.5">
          <Avatar>
            <AvatarFallback>{initials(USER.name)}</AvatarFallback>
          </Avatar>
          <span className="grid min-w-0">
            <span className="truncate font-medium">{USER.name}</span>
            <span data-slot="caption" className="truncate">
              {USER.email}
            </span>
          </span>
        </div>
      </section>
    </div>
  );
}

function Header({ env, setEnv }: Deploy) {
  return (
    <div className="flex items-end justify-between gap-4">
      <div className="grid gap-0.5">
        <span data-slot="caption" className="flex items-center gap-1">
          {WORKSPACE.project} <Icon name="chevronRight" size={12} /> {WORKSPACE.domain}
        </span>
        <h2 data-slot="heading" style={{ fontSize: "calc(var(--t-size) * 1.45)" }}>
          Deployments
        </h2>
      </div>
      <SegmentedControl aria-label="Environment" value={env} onValueChange={(v) => v && setEnv(v as Env)}>
        <SegmentedControlIndicator />
        {ENVS.map((e) => (
          <SegmentedControlItem key={e.value} value={e.value}>
            {e.label}
          </SegmentedControlItem>
        ))}
      </SegmentedControl>
    </div>
  );
}

function Release({ env, at, working, shipped, ship, notify, setNotify }: Deploy) {
  const r = RELEASE[env];
  return (
    <section data-slot="card" className="flex h-full flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        <div className="grid gap-1">
          <h3 data-slot="card-title">{r.name}</h3>
          <p data-slot="card-description">
            <span className="font-mono text-[0.92em]">
              {r.branch} {r.sha}
            </span>{" "}
            · {r.sub}
          </p>
        </div>
        <span data-slot="badge" data-tone={shipped ? "good" : working ? "accent" : undefined}>
          {shipped ? "Live" : working ? "Shipping" : "Staged"}
        </span>
      </div>
      <ol className="flex items-start">
        {STAGES.map((s, i) => {
          const done = i < at && !(working && i === at - 1);
          const running = working && i === at - 1;
          return (
            <li key={s.id} className="flex flex-1 flex-col items-center gap-1.5 text-center" style={{ opacity: i < at ? 1 : 0.45 }}>
              <span data-slot="icon-tile" style={{ width: 36, height: 36, display: "grid", placeItems: "center", color: done ? "var(--t-good)" : running ? "var(--t-accent)" : undefined }}>
                {running ? <span data-slot="spinner" aria-hidden /> : <Icon name={STAGE_ICON[s.id]} />}
              </span>
              <span className="font-medium">{s.label}</span>
              <span data-slot="caption">{s.detail}</span>
            </li>
          );
        })}
      </ol>
      <div className="mt-auto flex items-center justify-between gap-3">
        <label className="flex items-center gap-2.5">
          <Switch checked={notify} onCheckedChange={(c) => setNotify(!!c)}>
            <SwitchThumb />
          </Switch>
          Notify the team
        </label>
        <Button data-variant={shipped ? undefined : "primary"} onClick={ship} disabled={working}>
          {shipped ? "Roll back" : working ? "Shipping…" : "Ship"}
        </Button>
      </div>
    </section>
  );
}

function Rollout({ traffic, setTraffic, promote, setPromote, region, setRegion }: Deploy) {
  const root = useRoot();
  return (
    <section data-slot="card" className="flex h-full flex-col gap-3.5">
      <h3 data-slot="card-title">Rollout</h3>
      <Slider value={traffic} step={5} onValueChange={(v) => setTraffic(v as number)}>
        <div className="flex justify-between">
          <span data-slot="label">Traffic</span>
          <span className="tabular-nums">{traffic}%</span>
        </div>
        <SliderControl>
          <SliderTrack>
            <SliderIndicator />
            <SliderThumb aria-label="Traffic" />
          </SliderTrack>
        </SliderControl>
      </Slider>
      <label className="flex items-center gap-2.5">
        <Switch checked={promote} onCheckedChange={(c) => setPromote(!!c)}>
          <SwitchThumb />
        </Switch>
        Promote at 100%
      </label>
      <Select value={region} onValueChange={(v) => v && setRegion(v as string)} container={root}>
        <div className="grid gap-1.5">
          <span data-slot="label">Region</span>
          <SelectTrigger>
            <SelectValue />
            <Icon name="chevronsUpDown" />
          </SelectTrigger>
        </div>
        <SelectContent>
          {REGIONS.map((r) => (
            <SelectItem key={r.value} value={r.value}>
              <SelectItemText>{r.label}</SelectItemText>
              <SelectItemIndicator>
                <Icon name="check" size={15} />
              </SelectItemIndicator>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </section>
  );
}

function Recent() {
  return (
    <section data-slot="card" className="flex flex-col gap-3">
      <h3 data-slot="card-title">Recent</h3>
      <ul data-slot="list">
        {RECENT.map((r) => (
          <li key={r.sha}>
            <Avatar>
              <AvatarFallback>{initials(r.who)}</AvatarFallback>
            </Avatar>
            <span className="grid min-w-0 flex-1">
              <span className="truncate font-medium">{r.title}</span>
              <span data-slot="caption" className="truncate font-mono">
                {r.branch} {r.sha} {r.took}
              </span>
            </span>
            <span data-slot="caption" className="tabular-nums">
              {r.when}
            </span>
            <span data-slot="badge" data-tone={STATUS[r.status].tone}>
              {STATUS[r.status].label}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Metrics({ env }: Deploy) {
  const m = METRICS[env];
  return (
    <section data-slot="card" className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between">
        <h3 data-slot="card-title">Requests</h3>
        <span data-slot="caption">24h</span>
      </div>
      <div className="flex items-baseline gap-2">
        <span data-slot="figure" data-size="sm">
          {m.requests}
        </span>
        <span data-slot="up">{m.delta}</span>
      </div>
      <Line data={SERIES[env]} height={84} />
      <hr data-slot="separator" />
      <div className="grid grid-cols-2">
        {[
          ["p95", m.p95],
          ["Errors", m.errors],
        ].map(([k, v]) => (
          <div key={k}>
            <p data-slot="caption">{k}</p>
            <p className="tabular-nums">{v}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

/** The dashboard in a studio preset's shipped look. */
export function lookSkin(preset: PresetId): Skin {
  const scope = `.look-${preset}`;
  const wrap = <P extends object>(C: (p: P) => ReactNode) =>
    function Part(p: P) {
      return <Shell preset={preset}>{C(p)}</Shell>;
    };
  return {
    frame: `look-${preset}`,
    css: { id: `look-${preset}`, text: lookCss(DEFAULTS[preset], { scope, preview: true }) },
    Sidebar: wrap(Sidebar),
    Header: wrap(Header),
    Release: wrap(Release),
    Rollout: wrap(Rollout),
    Recent: wrap(Recent),
    Metrics: wrap(Metrics),
  };
}
