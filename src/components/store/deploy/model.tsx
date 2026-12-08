"use client";

import { BookOpen, Box, FlaskConical, Gauge, Globe, LayoutGrid, Rocket, Server, Settings, type LucideIcon } from "lucide-react";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

// One product, every style: a deploy dashboard. The data and the behaviour live here; a
// skin only decides how each part looks. The showcase holds one copy of the state, so a
// traffic split or a running ship carries over when you switch styles.

export type NavItem = { id: string; label: string; Icon: LucideIcon; count?: number };

export const NAV: NavItem[] = [
  { id: "overview", label: "Overview", Icon: LayoutGrid },
  { id: "deployments", label: "Deployments", Icon: Rocket, count: 3 },
  { id: "domains", label: "Domains", Icon: Globe },
  { id: "usage", label: "Usage", Icon: Gauge },
  { id: "settings", label: "Settings", Icon: Settings },
];

export type Health = "ok" | "building" | "idle";
export const PROJECTS: (NavItem & { health: Health })[] = [
  { id: "web", label: "web", Icon: Box, health: "ok" },
  { id: "api", label: "api", Icon: Server, health: "building" },
  { id: "docs", label: "docs", Icon: BookOpen, health: "idle" },
];

export const WORKSPACE = { name: "Halcyon", plan: "Pro", project: "web", domain: "halcyon.app" };
export const USER = { name: "Mara Lin", email: "mara@halcyon.app" };

export type Env = "production" | "preview";
export const ENVS: { value: Env; label: string }[] = [
  { value: "production", label: "Production" },
  { value: "preview", label: "Preview" },
];

export const RELEASE: Record<Env, { name: string; sub: string; branch: string; sha: string; author: string }> = {
  production: { name: "Release 2.4", sub: "3 changes from main", branch: "main", sha: "a1c9e2f", author: "Mara Lin" },
  preview: { name: "Preview 2.5", sub: "12 changes from main", branch: "feat/invoices", sha: "7d03b1a", author: "Theo Park" },
};

// Requests per hour over the last day, in thousands. The last point is now.
export const SERIES: Record<Env, number[]> = {
  production: [38, 34, 31, 29, 30, 33, 41, 52, 61, 66, 63, 60, 64, 71, 74, 69, 66, 70, 78, 84, 80, 76, 82, 88],
  preview: [4, 3, 3, 2, 2, 3, 5, 7, 9, 8, 7, 9, 12, 11, 10, 12, 14, 13, 15, 18, 16, 17, 19, 22],
};

export const METRICS: Record<Env, { requests: string; delta: string; p95: string; errors: string }> = {
  production: { requests: "1.42M", delta: "+8.1%", p95: "182 ms", errors: "0.04%" },
  preview: { requests: "236K", delta: "+21%", p95: "214 ms", errors: "0.11%" },
};

export const STAGES = [
  { id: "build", label: "Build", detail: "48s", Icon: Box },
  { id: "test", label: "Test", detail: "212 passed", Icon: FlaskConical },
  { id: "deploy", label: "Deploy", detail: "Production", Icon: Rocket },
];

export const REGIONS = [
  { value: "fra", label: "Frankfurt" },
  { value: "iad", label: "Washington" },
  { value: "sin", label: "Singapore" },
];

export type Status = "live" | "preview" | "rolled back";
export const RECENT: { who: string; tone: "blue" | "green" | "red"; title: string; sha: string; branch: string; took: string; when: string; status: Status }[] = [
  { who: "Mara Lin", tone: "blue", title: "Fix retry logic on webhooks", sha: "a1c9e2f", branch: "main", took: "1m 12s", when: "4m ago", status: "live" },
  { who: "Theo Park", tone: "green", title: "Cache invoices for 60s", sha: "7d03b1a", branch: "feat/invoices", took: "58s", when: "1h ago", status: "preview" },
  { who: "Ines Ruiz", tone: "red", title: "Move nightly cron to the edge", sha: "e4b8c10", branch: "main", took: "1m 40s", when: "Yesterday", status: "rolled back" },
  { who: "Kai Moreno", tone: "blue", title: "Upgrade to Node 22", sha: "3f9a0d4", branch: "chore/node-22", took: "2m 04s", when: "2d ago", status: "preview" },
];

export const initials = (name: string) =>
  name
    .split(" ")
    .map((p) => p[0])
    .join("");

export const regionLabel = (v: string) => REGIONS.find((r) => r.value === v)?.label ?? v;

function useDeployState() {
  const [nav, setNav] = useState("deployments");
  const [env, setEnv] = useState<Env>("production");
  // `at` stages are done; the last done one is still running while `working` holds.
  const [at, setAt] = useState(2);
  const [working, setWorking] = useState(false);
  const [notify, setNotify] = useState(true);
  const [traffic, setTraffic] = useState(25);
  const [promote, setPromote] = useState(false);
  const [region, setRegion] = useState("fra");
  const shipped = at === STAGES.length && !working;

  useEffect(() => {
    if (!working) return;
    const t = setTimeout(() => (at < STAGES.length ? setAt(at + 1) : setWorking(false)), 1100);
    return () => clearTimeout(t);
  }, [at, working]);

  const ship = () => {
    if (working) return;
    if (shipped) {
      setAt(2);
      return;
    }
    setAt(at + 1);
    setWorking(true);
  };

  return { nav, setNav, env, setEnv, at, working, shipped, ship, notify, setNotify, traffic, setTraffic, promote, setPromote, region, setRegion };
}

export type Deploy = ReturnType<typeof useDeployState>;

const Ctx = createContext<Deploy | null>(null);

export function DeployProvider({ children }: { children: ReactNode }) {
  return <Ctx.Provider value={useDeployState()}>{children}</Ctx.Provider>;
}

/** The shared state when a provider is above, else a copy of its own. */
export function useDeploy() {
  const shared = useContext(Ctx);
  const own = useDeployState();
  return shared ?? own;
}
