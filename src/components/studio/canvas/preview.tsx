"use client";

import { useMemo, useState } from "react";
import { Window } from "@/components/store/scenes/window";
import { DEFAULTS, PRESETS, shown, type PresetId } from "@/lib/studio/config";
import { lookCss } from "@/lib/studio/look";
import { IconProvider } from "../icons";
import { CardBalance, Contributions, Transfer } from "./finance";
import { LivingRoom } from "./home";
import { RootProvider } from "./kit";
import { Tools } from "./product";

// A preset as the landing shows it when it has no dashboard skin: a few canvas cards in the
// preset's shipped look, following the page's light or dark.

export function PresetScene({ preset }: { preset: PresetId }) {
  const config = DEFAULTS[preset];
  const css = useMemo(() => lookCss(config, { scope: `[data-preset-scene="${preset}"]`, preview: true }), [config, preset]);
  const [root, setRoot] = useState<HTMLElement | null>(null);
  return (
    <Window title={PRESETS[preset].label}>
      <div data-preset-scene={preset} ref={setRoot} className="p-6">
        <style>{css}</style>
        <IconProvider value={shown(config).icons} style={shown(config).iconStyle}>
          <RootProvider value={root}>
            <div className="grid grid-cols-3 items-start gap-4">
              <div className="grid gap-4">
                <Transfer />
              </div>
              <div className="grid gap-4">
                <Contributions />
                <Tools />
              </div>
              <div className="grid gap-4">
                <LivingRoom />
                <CardBalance />
              </div>
            </div>
          </RootProvider>
        </IconProvider>
      </div>
    </Window>
  );
}
