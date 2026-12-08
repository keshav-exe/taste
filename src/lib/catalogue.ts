// Every skill on the site, in reading order. New skill: entry here, a folder in the
// skills/ folder, and (if it has a live preview) one line in components/store/previews.

export type Slug = "taste" | "ink-taste" | "dew-taste" | "toplight-taste" | "chamfer-taste" | "mdxcn-taste";
export type Kind = "core" | "style";

export type Skill = {
  /** The skill's folder name in the package, and what `--skill` takes. */
  slug: Slug;
  /** What the page calls it. */
  name: string;
  kind: Kind;
  pitch: string;
  rules: string[];
  asks: string[];
  needs: string;
};

export const KINDS: { kind: Kind; title: string; label: string }[] = [
  { kind: "core", title: "Core", label: "Core" },
  { kind: "style", title: "Styles", label: "Style" },
];

export const SKILLS: Skill[] = [
  {
    slug: "taste",
    name: "taste",
    kind: "core",
    pitch: "Design rules, a build procedure and a review checklist for agents writing UI. Works with any design system.",
    rules: [
      "Asks which design system the project uses before writing any UI.",
      "Removes eyebrows, sub-labels, icons in tiles and nested cards.",
      "Keeps surfaces neutral. Colour goes on icons, one accent and status values.",
      "Animates changing numbers digit by digit.",
      "Keeps hover effects from moving the content around them.",
      "Writes copy last, from the task the screen is for.",
    ],
    asks: ["Review this page for AI slop", "Build the billing settings card", "Why does this dashboard look generated?"],
    needs: "No dependencies. The skill uses your typeface, icon pack and tokens.",
  },
  {
    slug: "ink-taste",
    name: "ink",
    kind: "style",
    pitch: "Menus and panels that pour out of the control that opened them. Paper in light mode, graphite in dark.",
    rules: [
      "Opens a panel from its trigger, joined by a neck of ink.",
      "Uses paper surfaces in light mode and graphite in dark. Never pure black.",
      "Puts colour in icons only.",
      "Lights surfaces from inside with a hairline, inner light and a pooled shadow. No gloss bands.",
      "Animates with weighted springs and no bounce.",
    ],
    asks: ["Build the file browser breadcrumb in ink", "Make the command bar pour out of the input", "Restyle the project switcher as an ink menu"],
    needs: "Requires React. The liquid uses WebGL2 and falls back to a solid graphite panel.",
  },
  {
    slug: "dew-taste",
    name: "dew",
    kind: "style",
    pitch: "Glass-bead controls on white surfaces. Colour only appears as beads.",
    rules: [
      "Shows colour only as glass beads. Surfaces stay white.",
      "Uses three hues: green for done, blue for active, red for danger.",
      "Makes icon beads round and label beads soft-square.",
      "Builds every bead from the same five layers: face, glass, gloss, sink and ink.",
      "Shows hover and press with light, not movement.",
      "Fills a switch from the side it was toggled from.",
    ],
    asks: ["Build the deploy settings card in dew", "Turn the release pipeline into a dew stepper", "Restyle the sidebar active row in dew"],
    needs: "Requires React and ui-sdk.",
  },
  {
    slug: "toplight-taste",
    name: "toplight",
    kind: "style",
    pitch: "Toolbars lit from above, split into zones by dashed seams, with one lit button to commit.",
    rules: [
      "Lights each bar with a top hairline and a soft drop shadow.",
      "Leaves drag handles unlit.",
      "Caps or opens each end of a bar.",
      "Separates zones with dashed seams.",
      "Ends a bar with one recessed, lit commit button.",
      "Colours one chip per bar, for the active state.",
    ],
    asks: ["Build a canvas toolbar in toplight", "Restyle the formatting bar with zones", "Make buttons use toplight materials"],
    needs: "Requires React and Tailwind CSS v4.",
  },
  {
    slug: "chamfer-taste",
    name: "chamfer",
    kind: "style",
    pitch: "Every corner cut at 45°. Brushed metal controls, black volt glass for the one that matters.",
    rules: [
      "Cuts every corner flat with corner-shape: bevel, and keeps nested cuts concentric.",
      "Lights the two upper cuts and shades the two lower ones.",
      "Uses brushed metal for secondary controls and volt for the primary one.",
      "Presses controls into the light: the upper cuts dim and the part sinks.",
      "Sinks fields, tracks and checkboxes into wells.",
      "Separates zones with dashed seams.",
    ],
    asks: ["Build the file picker in chamfer", "Restyle the editor toolbar as a chamfer bar", "Make the publish button volt"],
    needs: "Requires React and ui-sdk. The cuts need corner-shape (Chrome 139+); other browsers fall back to rounded corners.",
  },
  {
    slug: "mdxcn-taste",
    name: "mdxcn",
    kind: "style",
    pitch: "Timelines, meters, tables and diffs drawn in text, for MDX docs, Comark, Knap and READMEs.",
    rules: [
      "Picks the host first: MDX, Comark, Knap or a README.",
      "Uses at most two figures per document, with prose between them.",
      "Copies the official fence into READMEs instead of drawing ASCII by hand.",
      "Writes markdown children instead of array props.",
      "Never uses SVG, Mermaid or canvas.",
    ],
    asks: ["Write the postmortem with a timeline and an uptime strip", "Add a launch checklist to the README", "Show what this PR changed"],
    needs: "MDX, Comark and Knap need the components, added with the shadcn CLI. READMEs need nothing.",
  },
];

export const bySlug = (slug: string) => SKILLS.find((s) => s.slug === slug);

/** The studio preset a skill is. taste has no look to tune. */
export const presetOf = (slug: Slug) => (slug === "taste" ? null : slug.replace(/-taste$/, ""));
export const STYLES = SKILLS.filter((s) => s.kind === "style");
