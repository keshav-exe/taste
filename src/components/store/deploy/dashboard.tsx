"use client";

import type { ComponentType, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Window } from "../scenes/window";
import { useDeploy, type Deploy } from "./model";

// The layout every style shares: a sidebar, a header with the environment switch, the
// release beside its rollout, then recent deploys beside request metrics. A skin fills the
// six slots and never moves them, so switching styles only changes how each part looks.

export type Skin = {
  /** Classes on the window body: its background and type. */
  frame: string;
  /** CSS the skin's components need, injected once. */
  css?: { id: string; text: string };
  Sidebar: ComponentType<Deploy>;
  Header: ComponentType<Deploy>;
  Release: ComponentType<Deploy>;
  Rollout: ComponentType<Deploy>;
  Recent: ComponentType<Deploy>;
  Metrics: ComponentType<Deploy>;
};

export function Dashboard({ skin, actions }: { skin: Skin; actions?: ReactNode }) {
  const d = useDeploy();
  const { Sidebar, Header, Release, Rollout, Recent, Metrics } = skin;
  return (
    <Window title="halcyon.app/deployments" actions={actions} className={cn("grid grid-cols-[236px_minmax(0,1fr)]", skin.frame)}>
      {skin.css && (
        <style href={skin.css.id} precedence="default">
          {skin.css.text}
        </style>
      )}
      <Sidebar {...d} />
      <div className="flex min-w-0 flex-col gap-3.5 py-5 pr-6 pl-4">
        <Header {...d} />
        <div className="grid grid-cols-[minmax(0,1fr)_296px] gap-3.5">
          <Release {...d} />
          <Rollout {...d} />
        </div>
        <div className="grid grid-cols-[minmax(0,1fr)_296px] gap-3.5">
          <Recent {...d} />
          <Metrics {...d} />
        </div>
      </div>
    </Window>
  );
}
