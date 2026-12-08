"use client";

import { PikaIcon, type IconSvgElement } from "@pikaicons/react";
import { createContext, useContext, type ComponentType, type SVGProps } from "react";
import { fitStyle, type IconLibrary, type IconStyle } from "@/lib/studio/config";
import { MAP } from "./icon-map";

// One set of names over five packs and every style each one draws, so the canvas swaps its
// whole icon library, or just its weight, with one pick. The gallery only ever writes
// <Icon name="…" />, the way the skill tells an app to: icons through one wrapper, so the pack
// changes in one place.
//
// The names and their styles live in icon-map.ts, generated so the bundle keeps only these.

type Svg = ComponentType<SVGProps<SVGSVGElement> & { size?: number | string; strokeWidth?: number | string; weight?: string; stroke?: number | string }>;
type Styled<T> = Partial<Record<IconStyle, T>>;

export type IconName = keyof typeof MAP;

type Look = { library: IconLibrary; style: IconStyle };
const IconLook = createContext<Look>({ library: "lucide", style: "outline" });

/** Accepts a library alone (its own style) or a library and a style. */
export function IconProvider({ value, style, children }: { value: IconLibrary; style?: IconStyle; children: React.ReactNode }) {
  return <IconLook.Provider value={{ library: value, style: fitStyle(value, style ?? "outline") }}>{children}</IconLook.Provider>;
}
export const useIconLibrary = () => useContext(IconLook).library;

const STROKE: Record<string, Partial<Record<IconStyle, number>>> = {
  lucide: { light: 1.35, outline: 1.8, bold: 2.4 },
  tabler: { light: 1.25, outline: 1.75, bold: 2.4 },
};
const WEIGHT: Partial<Record<IconStyle, string>> = { thin: "thin", light: "light", outline: "regular", bold: "bold", solid: "fill", duotone: "duotone" };

export function Icon({ name, size = 16, className, ...rest }: { name: IconName; size?: number; className?: string } & Omit<SVGProps<SVGSVGElement>, "ref">) {
  const { library, style } = useContext(IconLook);
  const entry = MAP[name];
  // "Yours" is the project's own pack, which the studio can't load: draw Lucide in its place.
  if (library === "yours") {
    const C = entry.lucide as Svg;
    return <C size={size} aria-hidden className={className} strokeWidth={1.8} {...rest} />;
  }
  if (library === "pika") {
    const set = entry.pika as Styled<IconSvgElement>;
    return <PikaIcon icon={set[style] ?? set.outline!} size={size} aria-hidden className={className} {...rest} />;
  }
  if (library === "lucide") {
    const C = entry.lucide as Svg;
    return <C size={size} aria-hidden className={className} strokeWidth={STROKE.lucide[style] ?? 1.8} {...rest} />;
  }
  if (library === "phosphor") {
    const C = entry.phosphor as Svg;
    return <C size={size} aria-hidden className={className} weight={WEIGHT[style] ?? "regular"} {...rest} />;
  }
  if (library === "tabler") {
    const set = entry.tabler as Styled<Svg>;
    const C = (style === "solid" && set.solid) || set.outline!;
    const tuned: Record<string, unknown> = { stroke: STROKE.tabler[style] ?? 1.75 };
    return <C size={size} aria-hidden className={className} {...tuned} {...rest} />;
  }
  const set = entry.nucleo as Styled<Svg>;
  const C = set[style] ?? set.duotone!;
  return <C size={size} aria-hidden className={className} {...rest} />;
}
