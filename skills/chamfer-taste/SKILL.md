---
name: chamfer-taste
description: >-
  Build interfaces in Chamfer: every corner cut flat at 45°, brushed-metal controls lit from
  above, black "volt" glass with one colour caught in it for the action that matters, and
  fields sunk into wells. Built on ui-sdk. Use when creating or restyling buttons, toolbars,
  selects, menus, sliders, switches, checkboxes, segmented controls, tooltips, file lists or
  whole screens in this style, or when someone asks for "Chamfer", "bevel", "cut corners",
  "machined", "brushed metal", "industrial" or "hardware-like" UI. Triggers on: chamfer,
  bevelled corners, corner-shape, metal button, volt button, cut-corner card, machined toolbar.
---

# Chamfer

**Load `taste` alongside this skill.** `taste` owns the build procedure, the rules that hold in every style and the final review; this skill owns the look. Where they disagree on a value, this skill wins.

One idea carries the style: **every part is machined from one sheet, and its corners are cut, not rounded.** The cuts are facets that catch a single light from above: the two upper cuts are lit, the two lower ones fall into shade. Secondary controls are brushed metal; the one action that matters is volt, black metal with the theme colour caught in it. Fields, tracks and checkboxes are wells pressed into the surface.

The source of truth is in `assets/`: `styles.ts` (the whole material as one `CSS` string), `kit.tsx` (ui-sdk parts dressed in it: `CfButton`, `CfToggle`, `CfTooltip`, `CfSelect`, `CfMenu`, `CfCheckbox`, `CfSwitch`, `CfSegmented`, `CfSlider`, `FileRow`), and `example.tsx`, a complete screen that takes the project's icons as a prop. Exact values are in [references/recipes.md](references/recipes.md). Reuse the kit; never re-derive the material per screen.

## 1. Which material is it?

```
Is it something you act on?
├── No → the sheet
│   ├── Holds content (card, list, popup) → metal sheet, cut 11–12, rim + soft drop
│   ├── Divides zones                      → dashed seam, never a solid rule
│   └── Text, labels, meta                 → plain ink on the sheet
└── Yes → which part?
    ├── The one commit of the view (Publish, Send, Save) → volt
    ├── A tool that is on (pressed toggle, chosen tile)  → volt, sunk: an inset well of volt
    ├── Something you type into or that holds a value
    │   (input, select field, slider track, switch, checkbox) → well
    ├── A thumb, knob or the chosen segment              → polished metal, lighter than the sheet
    └── Everything else (secondary buttons, triggers)    → brushed metal
```

Why: the metal reads as one machined object only if a single part carries colour. Two volt buttons in a view and neither is the action.

## 2. The cut

- Every surface uses `border-radius: var(--cut); corner-shape: bevel;`. `corner-shape` carries borders, shadows and outlines along the cuts. Without it (Safari, Firefox today) the same radius falls back to a rounded corner, which still reads as the same family. Never fake the cut with `clip-path`: it clips the shadow and the focus ring.
- Cuts scale with the part: 40px button → 8, toolbar → 10, popup → 11, card or list → 12, toolbar tile → 7, checkbox → 4, kbd and badge → 3–4, tooltip → 6.
- Nested cuts are concentric: **inner cut = outer cut − 0.59 × gap.** A 6px gap inside an 11px popup gives 7. The 0.59 is 1 − 1/√2, the bevel's diagonal offset; subtracting the whole gap (as rounded radii do) leaves a sliver of misaligned bevel.
- Never mix rounded and cut corners on one screen. Avatars, radios and switch knobs are cut too.

## 3. Light

- One light from above, always. `FACETS` puts a radial highlight on each upper cut and a shade on each lower one; hover adds light to the upper cuts, press takes it away.
- The rim is brushed metal: a conic gradient on the border box, brightest where the light lands. `--cf-sheen` turns it; hovering a control turns it 50°, so the highlight slides along the edge. That slide is the hover; nothing else moves.
- A grain of fractal noise sits on every metal and volt face at soft-light. It is what makes the metal read as metal at a glance; without it the face reads as a gradient.
- Drops are neutral and tight: a 0.5px edge, a 1px contact shadow and one soft drop. Pressing shortens the drop and adds an inset shadow.
- **Never:** glows, coloured shadows, a light from the side or below, gloss bands, a gradient across a sheet that isn't the metal itself.

## 4. Volt and the theme colour

- Volt is a near-black body with the theme colour pooled up from the bottom right, a brighter streak inside it, a cool light from the top left and a silver rim that picks up the hue at the bottom. The hue comes from four channels, `--cf-h-hi`, `--cf-h-mid`, `--cf-h-core` and `--cf-h-deep` (electric blue by default). Change those four and every volt part follows.
- Text on volt is white with a 1px dark text shadow. Icons on volt get the same drop shadow.
- Secondary metal reflects the volt: on hover, the hue gathers faintly along its bottom edge.
- Colour lives in volt and nowhere else, except status: danger is red text on metal (`--cf-danger`), never a red volt.

## 5. States

| State | What changes | What never changes |
|---|---|---|
| Hover | upper cuts brighten, the rim's sheen turns 50°, metal catches the hue at its foot | position, size, colour of the face |
| Press | upper cuts dim, the drop shortens, an inset shade appears, scale 0.965 | hue |
| On (toggle, tile) | the tile sinks into a volt well: inset shadow, white icon | the tile's size |
| Checked (checkbox, switch) | a volt fill pours into the well; the tick draws | the well |
| Focus (keyboard) | 1.5px outline in `--cf-volt-ink`, 2px offset, following the cut | — |
| Disabled | opacity 0.5, no hover or press | — |

Drive hover and press through the registered `--cf-hv` and `--cf-pr` properties so every layer (facets, rim, drop, scale) moves together.

## 6. Motion

- One ease: `cubic-bezier(0.22, 0.9, 0.24, 1)`. Heavy and damped; nothing overshoots.
- Hover 180ms, press 120ms in and 60ms out, the sheen turn 650ms, knobs and the segmented tile 300–320ms.
- Popups open from their trigger: scale 0.96 → 1 with a 4px slide, 200ms; they close in 100ms. Tooltips open in 180ms and close in 80ms.
- Every changing number rolls its digits (`Flow`). A plain text swap on a number is a bug.
- Under `prefers-reduced-motion`, drop scale and slides; keep fades.

## 7. Light and dark

The tokens on `.cf` carry both sets through `light-dark()`. In light mode the metal is near-white aluminium on a pale page; in dark mode it is graphite with a dim rim and deep drops. Volt stays black with its hue in both. Tooltips are graphite in both. Never write a per-screen dark override: change the tokens.

## 8. Build on ui-sdk

- Every interactive part is a ui-sdk part (`Button`, `Toggle`, `Toolbar`, `Select`, `Menu`, `Tooltip`, `Checkbox`, `Switch`, `SegmentedControl`, `Slider`). Never hand-roll a `role=`.
- Style from state attributes: `data-checked`, `data-pressed`, `data-highlighted`, `data-open`, `data-dragging`, `data-starting-style`, `data-ending-style`.
- Render `<style>{CSS}</style>` once near the root, on an element with class `cf`. The kit's in-flow parts reset with `:where(.cf-btn, …):where([data-slot]) { all: unset; }` at zero specificity, so your classes win.
- Never `all: unset` a popup: ui-sdk positions menus, selects and tooltips inline. Override only padding, border, background, radius and shadow.
- Size slider thumbs and segmented indicators; never set their top, left or translate.
- Long file names truncate in the middle with `Middle`, keeping the version and extension, and show the full name in a tooltip only when cut.

## Review

Answer yes or no. A "no" is a fix.

- [ ] Every corner on the screen is cut, and nested cuts follow outer − 0.59 × gap
- [ ] Exactly one volt action per view (pressed tiles aside)
- [ ] Fields, tracks, checkboxes and switches sit in wells; buttons and triggers are metal
- [ ] Light comes from above only: upper cuts lit, lower cuts shaded, no glows or coloured shadows
- [ ] Hover turns the sheen and lifts the light; nothing moves or resizes
- [ ] Zones are separated by dashed seams, not solid rules
- [ ] Every changing number rolls its digits
- [ ] Checked in dark mode; volt and tooltips hold up in both

<!-- common:start (from common.md, run scripts/sync-common.mjs) -->
## Common rules

These hold in every design and every style.

- **Text is a cost.** Each word has to change what the reader does or knows. Fewer is the default. A title needs no sub-label, a section no intro, a control no caption. Models fill space with labels because a label is cheap and looks like design; readers skip all of it, and it buries the lines that matter.
- **Never write** an eyebrow above a title, a tagline or slogan, a sentence that explains what the screen already shows, "Learn more", "Get started", "Welcome back!", an exclamation mark or an em dash. Sentence case only.
- **No card highlights.** No accent left border, tinted header band, glow or "featured" ring to mark one card. Mark importance with position, size, or one value in colour.
- **No decorative gradients.** Not on a page, text, button, badge or icon tile. A gradient that does a job (a fade mask over clipped content) is fine.
- **Typeface and icon pack are the user's.** Use the project's. If it has none, offer options (the taste skill's type-and-icons reference lists them), recommend one, and keep to one family and one pack. Take icons as a prop or through one wrapper so the pack can change in one place.
- **Tailwind: named utilities, no arbitrary values.** Before typing `[…]`: a scale utility (`p-0.75`, `min-w-28`, `rounded-lg`), then a theme token, then a new `@theme` token with a name that says what it is. Then run `npx @tailwindcss/cli canonicalize` from the project.
<!-- common:end -->

## Never

- Rounded corners next to cut ones, or `clip-path` to fake a cut.
- A second volt button, a coloured sheet, a gradient page background.
- Glows, neon, coloured drop shadows, light from below.
- Solid dividers between zones; seams are dashed.
- Moving or growing a control on hover.
- Shipping a part that isn't finished. Five finished parts beat fifteen uneven ones.

## Install the kit

Copy `assets/` into the project (for example `src/components/chamfer/`). It needs `@ui-sdk/react`, `@ui-sdk/core` and `motion`. Render `<style>{CSS}</style>` from `styles.ts` once, inside an element with class `cf`, then build screens from the kit. Reach for the raw `cf-*` classes only for a part the kit doesn't have yet, and add it to the kit when you do.
