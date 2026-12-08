"use client";

import { Menu, MenuContent, MenuItemIndicator, MenuRadioGroup, MenuRadioItem, MenuSub, MenuSubContent, MenuSubTrigger, MenuTrigger } from "@ui-sdk/react/menu";
import { Select, SelectContent, SelectItem, SelectItemIndicator, SelectItemText, SelectTrigger, SelectValue } from "@ui-sdk/react/select";
import { Check, ChevronRight, Lock, LockOpen } from "lucide-react";
import { useSyncExternalStore, type CSSProperties } from "react";
import { FIELDS, FONTS, ICON_LIBRARIES, LIBRARY_STYLES, RADII, styleName, YOURS, type Config, type FieldKey, type IconLibrary, type IconStyle } from "@/lib/studio/config";
import { swatch } from "@/lib/studio/look";
import { cn } from "@/lib/utils";
import { Icon, IconProvider } from "./icons";

// The picker rows: one per field, every preset the same list. A row opens its options beside
// the sidebar; each option previews what it does. A lock keeps a row through Shuffle and
// through switching presets.

const wide = () => matchMedia("(min-width: 1024px)").matches;
function useWide() {
  return useSyncExternalStore(
    (cb) => {
      const q = matchMedia("(min-width: 1024px)");
      q.addEventListener("change", cb);
      return () => q.removeEventListener("change", cb);
    },
    wide,
    () => true,
  );
}

const STYLE_GLYPH: Record<string, CSSProperties> = {
  ink: { borderRadius: 5, background: "light-dark(#fdfdfd, #2b2c30)", boxShadow: "inset 0 1px 0 light-dark(#fff, rgb(255 255 255 / 0.1)), inset 0 0 0 1px light-dark(rgb(0 0 0 / 0.12), rgb(255 255 255 / 0.06)), 0 1px 2px rgb(0 0 0 / 0.2)" },
  dew: { borderRadius: 999, background: "radial-gradient(120% 70% at 50% -10%, rgb(255 255 255 / 0.6), transparent 60%), linear-gradient(180deg, oklch(0.72 0.19 148), oklch(0.6 0.19 148))", boxShadow: "inset 0 0 0 0.75px oklch(0.45 0.15 148), 0 1px 3px oklch(0.5 0.15 148 / 0.5)" },
  toplight: { borderRadius: 999, width: 22, background: "linear-gradient(light-dark(#fff, #2b2c2f), light-dark(#fff, #2b2c2f)) padding-box, linear-gradient(180deg, light-dark(rgb(0 0 0 / 0.06), rgb(255 255 255 / 0.2)), light-dark(rgb(0 0 0 / 0.16), transparent)) border-box", border: "1px solid transparent", boxShadow: "0 2px 4px -1px rgb(0 0 0 / 0.18)" },
  chamfer: { borderRadius: 5, cornerShape: "bevel", background: "linear-gradient(180deg, #2a2d36, #07080b) padding-box, conic-gradient(from 0deg, #fff, #6b8cff 25%, #222 50%, #6b8cff 75%, #fff) border-box", border: "1px solid transparent" } as CSSProperties,
  mdxcn: { borderRadius: 0, border: "1px dashed light-dark(rgb(0 0 0 / 0.45), rgb(255 255 255 / 0.5))", background: "repeating-linear-gradient(90deg, oklch(0.7 0.12 200) 0 2px, transparent 2px 4px) 0 50% / 70% 4px no-repeat" },
};

/** What a value looks like, drawn small: a swatch, a corner, a face, an icon. */
function Glyph({ field, config }: { field: FieldKey; config: Config }) {
  const box = "grid size-5 shrink-0 place-items-center";
  // "Yours": the project's own, which the studio can't see. A dashed ring stands in.
  if (field !== "preset" && config[field] === YOURS)
    return (
      <span className={box}>
        <span className="block size-3.5 rounded-full border-[1.5px] border-dashed border-(--ink3)" />
      </span>
    );
  const sw = swatch(config);
  switch (field) {
    case "preset":
      return (
        <span className={box}>
          <span className="block size-3.5" style={STYLE_GLYPH[config.preset]} />
        </span>
      );
    case "base":
      return <span className="size-3.5 shrink-0 rounded-full shadow-[inset_0_0_0_1px_rgb(0_0_0/0.12)]" style={{ background: sw.base }} />;
    case "accent":
      return config.accent === "mono" ? (
        <span className="size-3.5 shrink-0 rounded-full shadow-[inset_0_0_0_1px_rgb(0_0_0/0.15)]" style={{ background: "linear-gradient(135deg, #111 50%, #fff 50%)" }} />
      ) : (
        <span className="size-3.5 shrink-0 rounded-full shadow-[inset_0_0_0_1px_rgb(0_0_0/0.12)]" style={{ background: sw.accent }} />
      );
    case "chart":
      return (
        <span className="flex h-3.5 shrink-0 items-end gap-px" aria-hidden>
          {sw.chart.map((c, i) => (
            <i key={i} className="block w-[3px] rounded-[1px]" style={{ background: c, height: `${[100, 70, 85, 55, 40][i]}%` }} />
          ))}
        </span>
      );
    case "heading":
    case "font":
      return (
        <span className="w-6 shrink-0 text-center text-[15px] leading-none text-(--ink2)" style={{ fontFamily: FONTS[config[field]].preview, fontWeight: field === "heading" ? 600 : 400 }}>
          Aa
        </span>
      );
    case "icons":
      return (
        <span className={cn(box, "text-(--ink2)")}>
          <IconProvider value={config.icons} style={config.iconStyle}>
            <Icon name="sparkle" size={15} />
          </IconProvider>
        </span>
      );
    case "radius": {
      const r = Math.min(10, 4 * RADII[config.radius].k);
      return (
        <span className={box}>
          <span className="block size-3.5 border-t-[1.5px] border-l-[1.5px] border-(--ink2)" style={{ borderTopLeftRadius: r, cornerShape: config.preset === "chamfer" ? "bevel" : undefined } as CSSProperties} />
        </span>
      );
    }
    case "menu":
      return (
        <span className={box}>
          <span className={cn("block h-3 w-4 rounded-[3px] shadow-[inset_0_0_0_1px_var(--ink3)]", config.menu === "solid" ? "bg-(--ink3)" : "bg-[repeating-linear-gradient(135deg,var(--ink4)_0_1px,transparent_1px_3px)]")} />
        </span>
      );
    case "menuAccent":
      return (
        <span className="grid w-4 shrink-0 gap-0.5" aria-hidden>
          <i className="block h-[3px] rounded-full bg-(--ink4)" />
          <i className="block h-[5px] rounded-[2px]" style={{ background: config.menuAccent === "bold" ? sw.accent : "var(--hair)", boxShadow: config.menuAccent === "bold" ? undefined : "inset 0 0 0 1px var(--ink4)" }} />
          <i className="block h-[3px] rounded-full bg-(--ink4)" />
        </span>
      );
  }
}

const YOURS_HINT: Partial<Record<FieldKey, string>> = { base: "your neutrals", accent: "your brand colour", heading: "your face", font: "your face" };

const POPUP =
  "z-50 max-h-[min(var(--available-height),440px)] min-w-[220px] overflow-y-auto rounded-[14px] bg-(--card) p-1 text-(--ink) shadow-[0_0_0_1px_var(--hair),0_16px_40px_-12px_rgb(0_0_0/0.3)] outline-none origin-(--transform-origin) transition-[opacity,scale] duration-150 ease-out data-[ending-style]:scale-[0.98] data-[ending-style]:opacity-0 data-[starting-style]:scale-[0.96] data-[starting-style]:opacity-0 [scrollbar-width:thin]";
const ITEM = "flex h-9 cursor-default items-center gap-2.5 rounded-[9px] px-2.5 text-[13.5px] text-(--ink2) outline-none select-none data-[highlighted]:bg-(--well) data-[highlighted]:text-(--ink) data-[selected]:text-(--ink)";

function LockButton({ label, locked, onLock }: { label: string; locked: boolean; onLock: () => void }) {
  return (
    <button
      type="button"
      onClick={onLock}
      aria-pressed={locked}
      aria-label={locked ? `Unlock ${label}` : `Lock ${label}`}
      title={locked ? "Locked: Shuffle and switching style keep it" : "Lock it through Shuffle and style switches"}
      className={cn(
        "absolute top-1/2 right-1.5 grid size-6 -translate-y-1/2 place-items-center rounded-[7px] transition-[opacity,color,background-color] outline-none hover:bg-(--card) hover:text-(--ink) focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-(--accent-ring)",
        locked ? "text-(--ink2) opacity-100" : "text-(--ink4) opacity-0 group-hover:opacity-100 max-lg:opacity-50",
      )}
    >
      {locked ? <Lock size={12} /> : <LockOpen size={12} />}
    </button>
  );
}

const TRIGGER = "flex h-9 w-full cursor-pointer items-center gap-2.5 rounded-[10px] pr-9 pl-3 text-left outline-none transition-colors hover:bg-(--well) focus-visible:ring-2 focus-visible:ring-(--accent-ring) data-[open]:bg-(--well) data-[popup-open]:bg-(--well)";
const SUB_ITEM = `${"flex h-9 cursor-default items-center gap-2.5 rounded-[9px] px-2.5 text-[13.5px] text-(--ink2) outline-none select-none data-[highlighted]:bg-(--well) data-[highlighted]:text-(--ink)"} data-[popup-open]:bg-(--well) data-[popup-open]:text-(--ink) data-[open]:bg-(--well)`;

/**
 * The icon row: each pack opens its own styles on hover (Phosphor's six weights, Pika's
 * five, Lucide's three strokes), every one drawn in itself, so you choose by looking.
 */
export function IconRow({ config, locked, onPick, onLock }: { config: Config; locked: boolean; onPick: (library: IconLibrary, style: IconStyle) => void; onLock: () => void }) {
  const isWide = useWide();
  const libs = Object.entries(ICON_LIBRARIES) as [IconLibrary, { label: string }][];
  return (
    <div className="group relative">
      <Menu>
        <MenuTrigger aria-label="Icon library and style" className={TRIGGER}>
          <span className="min-w-0 flex-1 truncate text-[13px] text-(--ink3) max-lg:shrink-0">Icons</span>
          <span className="truncate text-[13px] font-medium text-(--ink)">
            {ICON_LIBRARIES[config.icons].label}
            <span className="font-normal text-(--ink4) max-lg:hidden"> · {styleName(config.icons, config.iconStyle)}</span>
          </span>
          <span className="grid w-5 shrink-0 place-items-center">
            <Glyph field="icons" config={config} />
          </span>
        </MenuTrigger>
        <MenuContent side={isWide ? "right" : "bottom"} align="start" sideOffset={isWide ? 12 : 4} className={POPUP}>
          {libs.map(([lib, l]) => (
            <MenuSub key={lib} delay={60}>
              <MenuSubTrigger className={SUB_ITEM}>
                <span className="grid w-5 shrink-0 place-items-center text-(--ink2)">
                  <IconProvider value={lib} style={lib === config.icons ? config.iconStyle : undefined}>
                    <Icon name="sparkle" size={15} />
                  </IconProvider>
                </span>
                <span className="flex-1 truncate">{l.label}</span>
                {lib === config.icons && <span className="text-[12px] text-(--ink4)">{styleName(lib, config.iconStyle)}</span>}
                <ChevronRight size={14} className="text-(--ink4)" />
              </MenuSubTrigger>
              <MenuSubContent sideOffset={6} className={cn(POPUP, "min-w-[200px]")}>
                <MenuRadioGroup value={lib === config.icons ? config.iconStyle : ""} onValueChange={(v) => onPick(lib, v as IconStyle)}>
                  {LIBRARY_STYLES[lib].styles.map((st) => (
                    <MenuRadioItem key={st} value={st} className={ITEM}>
                      <span className="grid w-5 shrink-0 place-items-center text-(--ink)">
                        <IconProvider value={lib} style={st}>
                          <Icon name="heart" size={16} />
                        </IconProvider>
                      </span>
                      <span className="flex-1 truncate">{styleName(lib, st)}</span>
                      <MenuItemIndicator className="text-(--ink)">
                        <Check size={14} />
                      </MenuItemIndicator>
                    </MenuRadioItem>
                  ))}
                </MenuRadioGroup>
              </MenuSubContent>
            </MenuSub>
          ))}
        </MenuContent>
      </Menu>
      <LockButton label="Icons" locked={locked} onLock={onLock} />
    </div>
  );
}

export function Row({ field, config, locked, onPick, onLock }: { field: (typeof FIELDS)[number]; config: Config; locked: boolean; onPick: (value: string) => void; onLock: () => void }) {
  const isWide = useWide();
  const options = Object.entries(field.options as Record<string, { label: string }>);
  const value = config[field.key];
  return (
    <div className="group relative">
      <Select value={value} onValueChange={(v) => v && onPick(v as string)}>
        <SelectTrigger
          aria-label={field.label}
          className="flex h-9 w-full cursor-pointer items-center gap-2.5 rounded-[10px] pr-9 pl-3 text-left outline-none transition-colors hover:bg-(--well) focus-visible:ring-2 focus-visible:ring-(--accent-ring) data-[open]:bg-(--well)"
        >
          <span className="min-w-0 flex-1 truncate text-[13px] text-(--ink3)">{field.label}</span>
          <span aria-hidden className="truncate text-[13px] font-medium text-(--ink)">
            {(field.options as Record<string, { label: string }>)[value].label}
          </span>
          <SelectValue className="sr-only" />
          <span className="grid w-5 shrink-0 place-items-center">
            <Glyph field={field.key} config={config} />
          </span>
        </SelectTrigger>
        <SelectContent side={isWide ? "right" : "bottom"} align="start" sideOffset={isWide ? 12 : 4} alignItemWithTrigger={false} className={POPUP}>
          {options.map(([v, o]) => (
            <SelectItem key={v} value={v} className={ITEM}>
              <span className="grid w-5 shrink-0 place-items-center">
                <Glyph field={field.key} config={{ ...config, [field.key]: v }} />
              </span>
              <SelectItemText className="flex-1 truncate" style={(field.key === "heading" || field.key === "font") && v !== YOURS ? { fontFamily: FONTS[v as keyof typeof FONTS].preview } : undefined}>
                {o.label}
              </SelectItemText>
              {v === YOURS && YOURS_HINT[field.key] && <span className="shrink-0 text-[12px] text-(--ink4)">{YOURS_HINT[field.key]}</span>}
              <SelectItemIndicator className="text-(--ink)">
                <Check size={14} />
              </SelectItemIndicator>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <LockButton label={field.label} locked={locked} onLock={onLock} />
    </div>
  );
}
