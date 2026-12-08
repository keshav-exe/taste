// A studio config: one base preset plus the same set of picks for every preset. It travels
// as a short code (the "--preset" chip), so a link, the CLI and the install route all carry
// the whole look in eight characters. No database.

export const PRESETS = {
  ink: { label: "Ink", blurb: "One body of ink. Panels pour out of what you pointed at." },
  dew: { label: "Dew", blurb: "Colour arrives only as a liquid-glass bead on calm white." },
  toplight: { label: "Toplight", blurb: "Light falls from above, once. Machined bars and pills." },
  chamfer: { label: "Chamfer", blurb: "Every corner cut at 45°. Brushed metal and volt glass." },
  mdxcn: { label: "mdxcn", blurb: "Drawn in text. Square, mono, dashed frames and one accent for what's current." },
} as const;
export type PresetId = keyof typeof PRESETS;

/** Neutrals: the hue and chroma the greys lean toward. */
export const BASES = {
  neutral: { label: "Neutral", h: 0, c: 0 },
  stone: { label: "Stone", h: 70, c: 0.008 },
  zinc: { label: "Zinc", h: 286, c: 0.006 },
  slate: { label: "Slate", h: 257, c: 0.018 },
  mauve: { label: "Mauve", h: 320, c: 0.012 },
  olive: { label: "Olive", h: 118, c: 0.012 },
  yours: { label: "Yours", h: 0, c: 0 },
} as const;
export type BaseId = keyof typeof BASES;

/** The theme colour: actions, selection, the one place colour means "this". */
export const ACCENTS = {
  mono: { label: "Mono", l: 0, c: 0, h: 0 },
  blue: { label: "Blue", l: 0.6, c: 0.2, h: 258 },
  green: { label: "Green", l: 0.66, c: 0.19, h: 148 },
  red: { label: "Red", l: 0.6, c: 0.22, h: 27 },
  orange: { label: "Orange", l: 0.68, c: 0.19, h: 48 },
  amber: { label: "Amber", l: 0.76, c: 0.16, h: 78 },
  violet: { label: "Violet", l: 0.56, c: 0.22, h: 292 },
  rose: { label: "Rose", l: 0.62, c: 0.21, h: 10 },
  teal: { label: "Teal", l: 0.64, c: 0.12, h: 190 },
  yours: { label: "Yours", l: 0, c: 0, h: 0 },
} as const;
export type AccentId = keyof typeof ACCENTS;

export const CHARTS = {
  accent: { label: "Theme" },
  spectrum: { label: "Spectrum" },
  mono: { label: "Mono" },
  warm: { label: "Warm" },
  cool: { label: "Cool" },
} as const;
export type ChartId = keyof typeof CHARTS;

export const FONTS = {
  inter: { label: "Inter", stack: '"Inter", ui-sans-serif, system-ui, sans-serif', preview: "var(--font-inter), ui-sans-serif, system-ui, sans-serif" },
  geist: { label: "Geist", stack: '"Geist", ui-sans-serif, system-ui, sans-serif', preview: "var(--font-geist), ui-sans-serif, system-ui, sans-serif" },
  jakarta: { label: "Plus Jakarta Sans", stack: '"Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif', preview: "var(--font-jakarta), ui-sans-serif, system-ui, sans-serif" },
  allo: { label: "Allo", stack: '"Allo", ui-sans-serif, system-ui, sans-serif', preview: '"Allo", ui-sans-serif, system-ui, sans-serif' },
  system: { label: "System", stack: '-apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, sans-serif', preview: '-apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, sans-serif' },
  serif: { label: "Newsreader", stack: '"Newsreader", "Iowan Old Style", Georgia, serif', preview: 'var(--font-newsreader), "Iowan Old Style", Georgia, serif' },
  mono: { label: "Geist Mono", stack: '"Geist Mono", ui-monospace, "SF Mono", monospace', preview: "var(--font-geist-mono), ui-monospace, monospace" },
  dmSans: { label: "DM Sans", stack: '"DM Sans", ui-sans-serif, system-ui, sans-serif', preview: "var(--font-dm-sans), ui-sans-serif, system-ui, sans-serif" },
  manrope: { label: "Manrope", stack: '"Manrope", ui-sans-serif, system-ui, sans-serif', preview: "var(--font-manrope), ui-sans-serif, system-ui, sans-serif" },
  spaceGrotesk: { label: "Space Grotesk", stack: '"Space Grotesk", ui-sans-serif, system-ui, sans-serif', preview: "var(--font-space-grotesk), ui-sans-serif, system-ui, sans-serif" },
  plex: { label: "IBM Plex Sans", stack: '"IBM Plex Sans", ui-sans-serif, system-ui, sans-serif', preview: "var(--font-plex), ui-sans-serif, system-ui, sans-serif" },
  figtree: { label: "Figtree", stack: '"Figtree", ui-sans-serif, system-ui, sans-serif', preview: "var(--font-figtree), ui-sans-serif, system-ui, sans-serif" },
  jetbrains: { label: "JetBrains Mono", stack: '"JetBrains Mono", ui-monospace, "SF Mono", monospace', preview: "var(--font-jetbrains), ui-monospace, monospace" },
  lora: { label: "Lora", stack: '"Lora", "Iowan Old Style", Georgia, serif', preview: 'var(--font-lora), "Iowan Old Style", Georgia, serif' },
  // The project's own face: the install inherits it, the studio previews the preset's.
  yours: { label: "Yours", stack: "inherit", preview: "inherit" },
} as const;
export type FontId = keyof typeof FONTS;

export const ICON_LIBRARIES = {
  lucide: { label: "Lucide", pkg: "lucide-react" },
  phosphor: { label: "Phosphor", pkg: "@phosphor-icons/react" },
  tabler: { label: "Tabler", pkg: "@tabler/icons-react" },
  nucleo: { label: "Nucleo", pkg: "nucleo-ui-essential-fill-duo-18" },
  pika: { label: "Pika", pkg: "@pikaicons/react" },
  yours: { label: "Yours", pkg: "" },
} as const;
export type IconLibrary = keyof typeof ICON_LIBRARIES;

/** Every style any pack draws in. Append only: codes are indices. */
export const ICON_STYLES = {
  outline: { label: "Outline" },
  solid: { label: "Solid" },
  duotone: { label: "Duotone" },
  light: { label: "Light" },
  bold: { label: "Bold" },
  thin: { label: "Thin" },
  duoOutline: { label: "Duo outline" },
  contrast: { label: "Contrast" },
} as const;
export type IconStyle = keyof typeof ICON_STYLES;

/** What each pack really ships, its own first, with the pack's own names for them. */
export const LIBRARY_STYLES: Record<IconLibrary, { styles: IconStyle[]; names?: Partial<Record<IconStyle, string>>; pkgs?: Partial<Record<IconStyle, string>> }> = {
  lucide: { styles: ["outline", "light", "bold"], names: { outline: "Regular" } },
  phosphor: { styles: ["outline", "thin", "light", "bold", "solid", "duotone"], names: { outline: "Regular", solid: "Fill" } },
  tabler: { styles: ["outline", "light", "bold", "solid"], names: { solid: "Filled" } },
  nucleo: {
    styles: ["duotone", "outline", "solid", "duoOutline"],
    names: { duotone: "Fill duo", solid: "Fill", duoOutline: "Outline duo" },
    pkgs: { duotone: "nucleo-ui-essential-fill-duo-18", outline: "nucleo-ui-essential-outline-18", solid: "nucleo-ui-essential-fill-18", duoOutline: "nucleo-ui-essential-outline-duo-18" },
  },
  pika: { styles: ["outline", "solid", "duoOutline", "duotone", "contrast"], names: { outline: "Stroke", duoOutline: "Duo stroke", duotone: "Duo solid" } },
  yours: { styles: ["outline"], names: { outline: "As they are" } },
};
export const styleName = (lib: IconLibrary, style: IconStyle) => LIBRARY_STYLES[lib].names?.[style] ?? ICON_STYLES[style].label;
/** The style a pack falls back to when the current one isn't something it draws. */
export const fitStyle = (lib: IconLibrary, style: IconStyle): IconStyle => (LIBRARY_STYLES[lib].styles.includes(style) ? style : LIBRARY_STYLES[lib].styles[0]);

/** Scales every radius (or, in Chamfer, every cut) the preset defines. */
export const RADII = {
  none: { label: "None", k: 0 },
  small: { label: "Small", k: 0.5 },
  default: { label: "Default", k: 1 },
  large: { label: "Large", k: 1.5 },
  full: { label: "Full", k: 2.6 },
} as const;
export type RadiusId = keyof typeof RADII;

export const MENUS = {
  solid: { label: "Solid" },
  translucent: { label: "Translucent" },
} as const;
export type MenuId = keyof typeof MENUS;

export const MENU_ACCENTS = {
  subtle: { label: "Subtle" },
  bold: { label: "Bold" },
} as const;
export type MenuAccentId = keyof typeof MENU_ACCENTS;

export type Config = {
  preset: PresetId;
  base: BaseId;
  accent: AccentId;
  chart: ChartId;
  heading: FontId;
  font: FontId;
  icons: IconLibrary;
  radius: RadiusId;
  menu: MenuId;
  menuAccent: MenuAccentId;
  iconStyle: IconStyle;
};

/** Every pick, in code order. Append new fields and options at the end only: codes are indices. */
export const FIELDS = [
  { key: "preset", label: "Style", options: PRESETS },
  { key: "base", label: "Base Color", options: BASES },
  { key: "accent", label: "Theme", options: ACCENTS },
  { key: "chart", label: "Chart Color", options: CHARTS },
  { key: "heading", label: "Heading", options: FONTS },
  { key: "font", label: "Font", options: FONTS },
  { key: "icons", label: "Icon Library", options: ICON_LIBRARIES },
  { key: "radius", label: "Radius", options: RADII },
  { key: "menu", label: "Menu", options: MENUS },
  { key: "menuAccent", label: "Menu Accent", options: MENU_ACCENTS },
  { key: "iconStyle", label: "Icon Style", options: ICON_STYLES },
] as const satisfies readonly { key: keyof Config; label: string; options: Record<string, { label: string }> }[];

export type FieldKey = (typeof FIELDS)[number]["key"];

/** Where each preset starts. Every pick stays open; these are only the shipped values. */
export const DEFAULTS: Record<PresetId, Config> = {
  ink: { preset: "ink", base: "neutral", accent: "mono", chart: "spectrum", heading: "inter", font: "inter", icons: "lucide", radius: "default", menu: "solid", menuAccent: "subtle", iconStyle: "outline" },
  dew: { preset: "dew", base: "neutral", accent: "green", chart: "spectrum", heading: "system", font: "system", icons: "phosphor", radius: "default", menu: "translucent", menuAccent: "bold", iconStyle: "outline" },
  toplight: { preset: "toplight", base: "neutral", accent: "blue", chart: "accent", heading: "geist", font: "geist", icons: "lucide", radius: "default", menu: "solid", menuAccent: "subtle", iconStyle: "outline" },
  mdxcn: { preset: "mdxcn", base: "neutral", accent: "teal", chart: "accent", heading: "mono", font: "mono", icons: "tabler", radius: "none", menu: "solid", menuAccent: "bold", iconStyle: "outline" },
  chamfer: { preset: "chamfer", base: "zinc", accent: "blue", chart: "cool", heading: "geist", font: "inter", icons: "tabler", radius: "default", menu: "solid", menuAccent: "subtle", iconStyle: "outline" },
};

export const isPreset = (s: string): s is PresetId => s in PRESETS;

// "Yours" on base, theme, type or icons means: keep what the project already has. The
// install tells the agent to map the project's own palette, faces or icon pack onto the
// preset; the studio, which can't see the project, previews the preset's own pick there.
export const YOURS = "yours";
export const isYours = (v: string) => v === YOURS;

/** The config the studio draws: every "Yours" pick shown as the preset's own. */
export function shown(c: Config): Config {
  const d = DEFAULTS[c.preset];
  const icons = c.icons === YOURS;
  return {
    ...c,
    base: c.base === YOURS ? d.base : c.base,
    accent: c.accent === YOURS ? d.accent : c.accent,
    heading: c.heading === YOURS ? d.heading : c.heading,
    font: c.font === YOURS ? d.font : c.font,
    icons: icons ? d.icons : c.icons,
    iconStyle: icons ? d.iconStyle : c.iconStyle,
  };
}

/** The picks that differ from the preset's own, for "Your copy" and the reset dot. */
export function changed(c: Config): FieldKey[] {
  const d = DEFAULTS[c.preset];
  return FIELDS.filter((f) => f.key !== "preset" && c[f.key] !== d[f.key]).map((f) => f.key);
}

export const isDefault = (c: Config) => changed(c).length === 0;

export function label<K extends FieldKey>(key: K, value: Config[K]): string {
  const f = FIELDS.find((x) => x.key === key)!;
  return (f.options as Record<string, { label: string }>)[value].label;
}

// ------------------------------------------------------------------ The code

// Each field is one base-16 digit (version first), packed into an integer and written in
// base 62: eight characters. Fixed width per field, so adding an option never moves codes.
// Version 2 appended the icon style; version 1 codes still open, with the pack's own style.
const B62 = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
const VERSION = 2;
const LEN = 8;
const FIELDS_IN: Record<number, number> = { 1: FIELDS.length - 1, 2: FIELDS.length };

export function encode(c: Config): string {
  let n = VERSION;
  for (const f of FIELDS) n = n * 16 + Object.keys(f.options).indexOf(c[f.key]);
  let s = "";
  while (n > 0) {
    s = B62[n % 62] + s;
    n = Math.floor(n / 62);
  }
  return s.padStart(LEN, "0");
}

export function decode(code: string): Config | null {
  if (!/^[0-9a-zA-Z]{8}$/.test(code)) return null;
  let whole = 0;
  for (const ch of code) whole = whole * 62 + B62.indexOf(ch);
  for (const [v, count] of Object.entries(FIELDS_IN).reverse()) {
    let n = whole;
    const digits: number[] = [];
    for (let i = 0; i < count; i++) {
      digits.unshift(n % 16);
      n = Math.floor(n / 16);
    }
    if (n !== Number(v)) continue;
    const out: Record<string, string> = {};
    let ok = true;
    for (const [i, f] of FIELDS.slice(0, count).entries()) {
      const key = Object.keys(f.options)[digits[i]];
      if (!key) ok = false;
      else out[f.key] = key;
    }
    if (!ok) return null;
    const c = out as Config;
    return { ...c, iconStyle: fitStyle(c.icons, c.iconStyle ?? DEFAULTS[c.preset].iconStyle) };
  }
  return null;
}

/** A preset slug or a code, to a config. */
export function resolve(s: string): Config | null {
  return isPreset(s) ? DEFAULTS[s] : decode(s);
}

/** Random picks for every field that isn't locked. */
export function shuffle(c: Config, locked: ReadonlySet<FieldKey>): Config {
  const next = { ...c } as Record<string, string>;
  for (const f of FIELDS) {
    if (locked.has(f.key)) continue;
    const keys = (f.key === "iconStyle" ? LIBRARY_STYLES[next.icons as IconLibrary].styles : Object.keys(f.options)).filter((k) => k !== YOURS);
    next[f.key] = keys[Math.floor(Math.random() * keys.length)];
  }
  next.iconStyle = fitStyle(next.icons as IconLibrary, next.iconStyle as IconStyle);
  return next as Config;
}

export const studioPath = (c: Config) => (isDefault(c) ? `/studio/${c.preset}` : `/studio/${c.preset}?t=${encode(c)}`);
