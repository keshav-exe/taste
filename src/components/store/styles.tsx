"use client";

import { Check, Minus } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";
import { PayCard } from "@/components/studio/canvas/pay-card";
import { IconProvider } from "@/components/studio/icons";
import { presetOf, type Skill } from "@/lib/catalogue";
import { DEFAULTS, type PresetId } from "@/lib/studio/config";
import { lookCss } from "@/lib/studio/look";

// The styles as the landing lists them. Each style with a look stands on its own payment
// card, built in that style and live: it tilts under the pointer and flips on a click. The
// card is the argument; a list of adjectives couldn't make it.

function Stage({ preset }: { preset: PresetId }) {
  const scope = `[data-style-stage="${preset}"]`;
  const css = useMemo(() => lookCss(DEFAULTS[preset], { scope, preview: true }), [preset, scope]);
  return (
    <div data-style-stage={preset} className="relative grid h-60 place-items-center overflow-hidden rounded-ctl-14 px-8 sm:h-64">
      <style>{css}</style>
      <IconProvider value={DEFAULTS[preset].icons} style={DEFAULTS[preset].iconStyle}>
        <div className="w-full max-w-[290px]">
          <PayCard frozen={false} />
        </div>
      </IconProvider>
      <span aria-hidden className="pointer-events-none absolute right-3 bottom-2.5 text-[11.5px] text-(--t-muted) opacity-70">
        Tilt it, click to flip
      </span>
    </div>
  );
}

export function StyleCard({ skill }: { skill: Skill }) {
  const preset = presetOf(skill.slug) as PresetId;
  return (
    <li className="shell flex flex-col rounded-ctl-20 p-1.5">
      <Stage preset={preset} />
      <div className="flex items-end gap-4 px-3 pt-4 pb-3">
        <div className="min-w-0 flex-1">
          <p className="ft text-[20px] font-semibold tracking-[-0.03em] text-(--ink)">{skill.name}</p>
          <p className="mt-1 text-[14.5px] leading-[1.5] text-pretty text-(--ink3)">{skill.pitch}</p>
        </div>
        <Link href={`/studio/${preset}`} className="gbtn flex h-9 shrink-0 items-center rounded-ctl-10 px-3.5 text-[13.5px] font-medium">
          Tune {skill.name}
        </Link>
      </div>
    </li>
  );
}

const LAYERS: { name: string; what: string; theme: boolean }[] = [
  { name: "Colours, radius, type", what: "The tokens. Theme generators stop here.", theme: true },
  { name: "Materials", what: "How a surface is built, lit and pressed: ink, glass beads, machined bars, cut metal.", theme: false },
  { name: "Components", what: "Source files built in the style, copied into your project when a screen needs them.", theme: false },
  { name: "Layout", what: "Spacing and hierarchy, so the next screen sits next to the last one without a seam.", theme: false },
  { name: "Motion", what: "What moves, on which spring, and what stays still.", theme: false },
  { name: "Copy", what: "How buttons, empty states and errors read.", theme: false },
  { name: "Review", what: "A checklist your agent runs on its own output before you see it.", theme: false },
];

/** What a theme hands your agent next to what a style does, one layer per row. */
export function Layers() {
  return (
    <div className="shell rounded-ctl-20 p-1.5">
      <div className="panel overflow-hidden rounded-ctl-14">
        <div className="grid grid-cols-[minmax(0,1fr)_64px_88px] items-center gap-x-3 px-5 py-3 text-[12.5px] font-medium text-(--ink4) sm:grid-cols-[minmax(0,1fr)_96px_120px] sm:px-6">
          <span>What your agent gets</span>
          <span className="text-center">A theme</span>
          <span className="text-center text-(--ink)">A taste style</span>
        </div>
        <ul>
          {LAYERS.map((l) => (
            <li key={l.name} className="grid grid-cols-[minmax(0,1fr)_64px_88px] items-center gap-x-3 border-t border-(--hair) px-5 py-3.5 sm:grid-cols-[minmax(0,1fr)_96px_120px] sm:px-6">
              <span className="min-w-0">
                <span className="block text-[14.5px] font-medium text-(--ink)">{l.name}</span>
                <span className="block text-[13.5px] leading-[1.45] text-pretty text-(--ink3)">{l.what}</span>
              </span>
              <span className="grid place-items-center text-(--ink4)">{l.theme ? <Check size={16} aria-label="Yes" /> : <Minus size={16} aria-label="No" />}</span>
              <span className="grid place-items-center text-(--good)">
                <Check size={17} strokeWidth={2.4} aria-label="Yes" />
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
