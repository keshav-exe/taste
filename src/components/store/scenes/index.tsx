"use client";

import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { presetOf, type Slug } from "@/lib/catalogue";
import type { PresetId } from "@/lib/studio/config";
import { cn } from "@/lib/utils";
import { Dashboard, type Skin } from "../deploy/dashboard";
import { dew } from "../deploy/skins/dew";
import { ink } from "../deploy/skins/ink";
import { lookSkin } from "../deploy/skins/look";
import { mdxcn } from "../deploy/skins/mdxcn";
import { slop, taste } from "../deploy/skins/taste";
import { toplight } from "../deploy/skins/toplight";
import { SceneFit } from "./window";

// Every skill shows the same deploy dashboard; only the style changes. A style without a
// hand-made skin gets the dashboard built from its studio preset. taste has no look of its
// own, so its scene flips between what an agent builds without it and with it.

const SKINS: Partial<Record<Slug, Skin>> = { taste, "ink-taste": ink, "dew-taste": dew, "toplight-taste": toplight, "chamfer-taste": lookSkin("chamfer"), "mdxcn-taste": mdxcn };

function Flip({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  const reduce = useReducedMotion();
  return (
    <div className="flex rounded-full bg-(--well) p-0.5 shadow-[inset_0_0_0_1px_var(--hair)]">
      {[
        { v: false, label: "Generated" },
        { v: true, label: "With taste" },
      ].map((o) => (
        <button key={o.label} type="button" aria-pressed={on === o.v} onClick={() => onChange(o.v)} className={cn("relative rounded-full px-3 py-1 text-[12.5px] font-medium transition-colors duration-200", on === o.v ? "text-(--ink)" : "text-(--ink3) hover:text-(--ink)")}>
          {on === o.v && <motion.span layoutId="taste-flip" className="absolute inset-0 rounded-full bg-(--panel) shadow-(--card-shadow)" transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 40 }} />}
          <span className="relative">{o.label}</span>
        </button>
      ))}
    </div>
  );
}

function TasteScene() {
  const [on, setOn] = useState(true);
  return <Dashboard skin={on ? taste : slop} actions={<Flip on={on} onChange={setOn} />} />;
}

export function Scene({ slug }: { slug: Slug }) {
  const skin = SKINS[slug] ?? lookSkin(presetOf(slug) as PresetId);
  return <SceneFit>{slug === "taste" ? <TasteScene /> : <Dashboard skin={skin} />}</SceneFit>;
}
