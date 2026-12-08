"use client";

import { GlassButton, GlassSlider, GlassSwitch, HALO_CSS } from "@skills/dew-taste/assets/controls";
import { GLASS_CSS } from "@skills/dew-taste/assets/glass";
import { PIPELINE_CSS, Pipeline } from "@skills/dew-taste/assets/pipeline";
import { GlassSegmented, GlassSelect, POPUP_CSS } from "@skills/dew-taste/assets/popups";
import { Badge, Card, CardHeader, GlassAvatar, IconBead, Item, Rule, Sidebar as DewSidebar, SURFACE_CSS } from "@skills/dew-taste/assets/surfaces";
import { ChevronRight } from "lucide-react";
import type { MouseEvent } from "react";
import type { Skin } from "../dashboard";
import { ENVS, METRICS, NAV, PROJECTS, RECENT, REGIONS, RELEASE, SERIES, STAGES, USER, WORKSPACE, type Deploy, type Env, type NavItem } from "../model";
import { Spark } from "../parts";

// Dew: white surfaces, and colour only as glass beads. Every part here is the skill's own
// component, so this is what an agent copies in when you ask for Dew.

const I = { size: 15, strokeWidth: 1.9 };
const ink1 = "text-[light-dark(#1c1c1e,#f2f2f4)]";
const ink3 = "text-[light-dark(#8a8a90,#8e8e94)]";
const nav = (i: NavItem) => ({ id: i.id, label: i.label, icon: <i.Icon {...I} />, count: i.count, hue: i.count ? ("blue" as const) : undefined });

function Sidebar(d: Deploy) {
  // Dew's sidebar keeps its own active row; read clicks on the way down to share it.
  const pick = (e: MouseEvent) => {
    const id = (e.target as HTMLElement).closest<HTMLElement>("[data-id]")?.dataset.id;
    if (id) d.setNav(id);
  };
  return (
    <div className="py-2.5 pl-2.5 [&_.hs]:w-full" onClickCapture={pick}>
      <DewSidebar
        brand={<span className="text-[13.5px] font-semibold">{WORKSPACE.name}</span>}
        items={NAV.map(nav)}
        groups={[{ label: "Projects", items: PROJECTS.map(nav) }]}
        footer={
          <div className="flex items-center gap-2.5">
            <GlassAvatar name={USER.name} tone="green" size={28} />
            <div className="min-w-0 leading-tight">
              <p className={`text-[12.5px] font-medium ${ink1}`}>{USER.name}</p>
              <p className={`truncate text-[11px] ${ink3}`}>{USER.email}</p>
            </div>
          </div>
        }
        defaultValue={d.nav}
      />
    </div>
  );
}

function Header({ env, setEnv }: Deploy) {
  return (
    <div className="flex items-end justify-between">
      <div>
        <p className={`flex items-center gap-1 text-[11.5px] ${ink3}`}>
          {WORKSPACE.project}
          <ChevronRight size={11} />
          {WORKSPACE.domain}
        </p>
        <h2 className={`mt-0.5 text-[18px] font-semibold tracking-[-0.02em] ${ink1}`}>Deployments</h2>
      </div>
      <GlassSegmented value={env} onValueChange={(v) => v && setEnv(v as Env)} items={ENVS} />
    </div>
  );
}

const DEW_STAGES = STAGES.map((s) => ({ id: s.id, label: s.label, detail: s.detail, icon: <s.Icon size={18} strokeWidth={1.8} /> }));

function Release({ env, at, working, shipped, ship, notify, setNotify }: Deploy) {
  const r = RELEASE[env];
  return (
    <Card className="dew-card h-full">
      <div className="dew-head">
        <div className="dew-title">
          <span className="dew-name">{r.name}</span>
          <span className="dew-sub">
            <span className="font-mono text-[11px]">{r.branch}</span> <span className="font-mono text-[11px]">{r.sha}</span> · {r.sub}
          </span>
        </div>
        <Badge tone={shipped ? "green" : "white"}>{shipped ? "Live" : "Staged"}</Badge>
      </div>
      <Pipeline stages={DEW_STAGES} at={at} working={working} complete={shipped} />
      <div className="dew-foot">
        <GlassSwitch label="Notify the team" checked={notify} onCheckedChange={(c) => setNotify(!!c)} />
        <GlassButton tone={shipped ? "white" : "green"} onClick={ship} disabled={working}>
          {shipped ? "Roll back" : "Ship"}
        </GlassButton>
      </div>
    </Card>
  );
}

function Rollout({ traffic, setTraffic, promote, setPromote, region, setRegion }: Deploy) {
  return (
    <Card className="h-full">
      <CardHeader title="Rollout" />
      <div className="grid gap-3">
        <div className="flex justify-between text-[13px] font-medium text-[light-dark(#1c1c1e,#f2f2f4)]">
          Traffic
          <span className="text-[light-dark(#6e6e73,#a1a1a6)] tabular-nums">{traffic}%</span>
        </div>
        <GlassSlider label="Traffic" defaultValue={traffic} step={5} unit="%" onValueChange={(v) => setTraffic(v as number)} />
      </div>
      <Rule />
      <GlassSwitch label="Promote at 100%" checked={promote} onCheckedChange={(c) => setPromote(!!c)} />
      <GlassSelect label="Region" value={region} onValueChange={(v) => v && setRegion(v)} options={REGIONS} />
    </Card>
  );
}

function Recent() {
  return (
    <Card>
      <CardHeader title="Recent" />
      <div className="grid gap-2.5">
        {RECENT.map((r) => (
          <Item
            key={r.sha}
            title={r.title}
            description={
              <span className="font-mono text-[11px]">
                {r.branch} {r.sha} {r.took}
              </span>
            }
            trailing={
              <>
                <span className={`text-[12px] tabular-nums ${ink3}`}>{r.when}</span>
                <span className="flex w-24 justify-end">{r.status === "live" ? <Badge tone="green">Live</Badge> : <Badge>{r.status === "preview" ? "Preview" : "Rolled back"}</Badge>}</span>
              </>
            }
          />
        ))}
      </div>
    </Card>
  );
}

function Metrics({ env }: Deploy) {
  const m = METRICS[env];
  return (
    <Card>
      <CardHeader title="Requests" />
      <div className="-mt-1 flex items-baseline gap-2">
        <span className={`text-[24px] font-semibold tracking-[-0.03em] tabular-nums ${ink1}`}>{m.requests}</span>
        <span className="text-[12px] text-[light-dark(oklch(0.55_0.17_148),oklch(0.79_0.21_148))] tabular-nums">{m.delta}</span>
        <span className={`ml-auto text-[11.5px] ${ink3}`}>24h</span>
      </div>
      <Spark
        values={SERIES[env]}
        className="h-24"
        width={1.5}
        stroke="light-dark(#1c1c1e, #f2f2f4)"
        fill={["light-dark(rgb(0 0 0 / 0.05), rgb(255 255 255 / 0.07))", "transparent"]}
        dot={
          <IconBead tone="blue" size={12}>
            <span />
          </IconBead>
        }
      />
      <Rule />
      <div className="grid grid-cols-2">
        {[
          { label: "p95", value: m.p95 },
          { label: "Errors", value: m.errors },
        ].map((s) => (
          <div key={s.label}>
            <p className={`text-[11.5px] ${ink3}`}>{s.label}</p>
            <p className={`text-[13px] tabular-nums ${ink1}`}>{s.value}</p>
          </div>
        ))}
      </div>
    </Card>
  );
}

export const dew: Skin = {
  frame: "bg-[light-dark(#f6f6f8,#141517)]",
  css: { id: "dew", text: GLASS_CSS + HALO_CSS + SURFACE_CSS + PIPELINE_CSS + POPUP_CSS },
  Sidebar,
  Header,
  Release,
  Rollout,
  Recent,
  Metrics,
};
