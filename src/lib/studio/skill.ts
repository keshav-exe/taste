import { ACCENTS, BASES, CHARTS, FONTS, ICON_LIBRARIES, LIBRARY_STYLES, MENU_ACCENTS, MENUS, PRESETS, RADII, styleName, type Config, type IconLibrary, type IconStyle, type PresetId } from "./config";
import { lookCss } from "./look";

// What Get Code installs: the preset's SKILL.md as we ship it, with a "Your copy" section
// on top that pins every pick, and assets/theme.css with the values. The picks win over
// the rest of the file where they disagree, so the agent builds your version, not ours.

export const skillSlug = (p: PresetId) => `${p}-taste` as const;

/** Radii the preset ships at "Default", before the radius pick scales them. */
const BASE_RADII: Record<PresetId, { card: number; ctl: number }> = {
  ink: { card: 14, ctl: 10 },
  dew: { card: 20, ctl: 12 },
  toplight: { card: 16, ctl: 10 },
  chamfer: { card: 12, ctl: 8 },
  mdxcn: { card: 0, ctl: 0 },
};

/** What the theme colour drives in each preset. */
const THEME: Record<PresetId, string> = {
  ink: "the one colour for the current choice and the primary action. Icons keep their own vivid hues; the theme never tints a surface or text",
  dew: "the hue of every primary bead: primary actions, checked controls, slider fills and the selected row. Red still means danger and green still means done",
  toplight: "the selected chip, checked controls and slider fills. Primary buttons stay graphite, as the skill says",
  chamfer: "volt: the colour caught in the black metal of primary buttons, checked controls, pressed tiles and slider fills",
  mdxcn: "the one accent: [ TITLES ] on frames, the current row, filled blocks in meters and sliders. Everything else is ink on the surface",
};

const CHART: Record<keyof typeof CHARTS, string> = {
  accent: "shades of the theme colour, darkest first",
  spectrum: "five distinct hues: blue, green, orange, violet, rose",
  mono: "five greys from the base colour",
  warm: "red-orange, orange, amber, red, pink",
  cool: "blue, sky, teal, violet, green",
};

export function yourCopy(c: Config, link?: string): string {
  const b = BASES[c.base];
  const a = ACCENTS[c.accent];
  const k = RADII[c.radius].k;
  const r = BASE_RADII[c.preset];
  const card = Math.round(Math.min(28, r.card * k));
  const ctl = Math.round(Math.min(c.preset === "dew" ? 19 : 18, r.ctl * k));
  const cut = c.preset === "chamfer";
  const lib = ICON_LIBRARIES[c.icons];
  const ICON_HOW: Record<IconLibrary, (st: IconStyle) => string> = {
    lucide: (st) => `Stroke width ${{ light: 1.35, outline: 1.8, bold: 2.4 }[st as "light"] ?? 1.8} on every icon.`,
    phosphor: (st) => `\`weight="${{ thin: "thin", light: "light", outline: "regular", bold: "bold", solid: "fill", duotone: "duotone" }[st as "thin"] ?? "regular"}"\` on every icon.`,
    tabler: (st) => (st === "solid" ? "Use each icon's `…Filled` export, falling back to the outline where none exists." : `\`stroke={${{ light: 1.25, outline: 1.75, bold: 2.4 }[st as "light"] ?? 1.75}}\` on every icon.`),
    nucleo: () => "Import every icon from that package only.",
    pika: (st) => `Render with \`<PikaIcon icon={…} />\`, using the ${styleName("pika", st)} exports (${st === "outline" ? "no suffix, e.g. `HomeIcon`" : `e.g. \`Home${{ solid: "Solid", duoOutline: "DuoStroke", duotone: "DuoSolid", contrast: "Contrast" }[st as "solid"]}Icon\``}).`,
  };
  const lines = [
    "## Your copy",
    "",
    `Made in the taste studio${link ? ` ([open it](${link}))` : ""}. These picks sit on top of ${PRESETS[c.preset].label}. Where they disagree with anything below, they win.`,
    "",
    "- **Tokens.** `assets/theme.css` holds every value as a CSS variable on `:root`, with light and dark sets, and styles ui-sdk's parts by their `data-slot` attributes. Import it once at the app root, before your own styles. Read values from its `--t-*` variables; never restate one in a component.",
    `- **Base colour: ${b.label}.** ${b.c ? `Every grey leans toward hue ${b.h} at chroma ${b.c}: page, surfaces, wells, lines and text.` : "Pure neutral greys, no tint, for page, surfaces, wells, lines and text."}`,
    `- **Theme: ${a.label}${c.accent === "mono" ? "" : ` (\`oklch(${a.l} ${a.c} ${a.h})\`)`}.** ${c.accent === "mono" ? "No hue: the theme is the text colour, black on light and white on dark." : ""} It is ${THEME[c.preset]}. Use \`var(--t-accent)\`, and \`var(--t-accent-ink)\` for text in the theme colour.`.replace(".**  It", ".** It"),
    `- **Charts: ${CHARTS[c.chart].label}.** \`--t-chart-1\` to \`--t-chart-5\`, in that order: ${CHART[c.chart]}.`,
    `- **Type.** Headings in ${FONTS[c.heading].label}${c.heading === c.font ? " and body text too" : `, body text in ${FONTS[c.font].label}`}. Load ${c.heading === c.font ? "it" : "both"} with the project's font loader; \`--t-head-font\` and \`--t-font\` name ${c.heading === c.font ? "it" : "them"}.`,
    `- **Icons: ${lib.label}, ${styleName(c.icons, c.iconStyle).toLowerCase()}** (\`${LIBRARY_STYLES[c.icons].pkgs?.[c.iconStyle] ?? lib.pkg}\`${c.icons === "pika" ? " with `@pikaicons/core-free`" : ""}). ${ICON_HOW[c.icons](c.iconStyle)} Every icon goes through one \`Icon\` wrapper, so the pack and its style change in one place. One pack, one style.`,
    `- **${cut ? "Cuts" : "Radius"}: ${RADII[c.radius].label}.** ${k === 0 ? (cut ? "No cuts: square corners everywhere." : "Square corners everywhere.") : `${cut ? "Card cut" : "Cards"} ${card}px, ${cut ? "control cut" : "controls"} ${ctl}px. Nested ${cut ? "cuts" : "radii"} stay concentric (${cut ? "outer cut − 0.59 × gap" : "outer radius − gap"}).`}`,
    `- **Menus: ${MENUS[c.menu].label}.** ${c.menu === "translucent" ? "Menus, selects and popovers are 74% opaque with a 20px backdrop blur (`-webkit-backdrop-filter` too)." : "Menus, selects and popovers are opaque."}`,
    `- **Menu accent: ${MENU_ACCENTS[c.menuAccent].label}.** ${c.menuAccent === "bold" ? "The highlighted item and the current nav row fill with the theme colour, text on it in `var(--t-on-accent)`." : "The highlighted item and the current nav row take a one-step tint; text stays the ink colour."}`,
    "",
  ];
  return lines.join("\n");
}

/** The shipped SKILL.md with your copy inserted above its first section. */
export function withCopy(base: string, c: Config, link?: string): string {
  const section = yourCopy(c, link);
  const at = base.search(/^## /m);
  if (at < 0) return `${base.trimEnd()}\n\n${section}`;
  return `${base.slice(0, at)}${section}\n${base.slice(at)}`;
}

/** The values, for assets/theme.css. */
export function themeCss(c: Config): string {
  return `/* ${PRESETS[c.preset].label}, from the taste studio. Import once at the app root. */\n${lookCss(c)}`;
}
