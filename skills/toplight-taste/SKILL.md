---
name: toplight-taste
description: >-
  Build toolbars, docks and button sets in Toplight: one light source from above (a top hairline
  and a soft drop, nothing else), unlit grips, end radii chosen per end (cap or open), dashed
  separators only between zones, one recessed-and-lit terminal pill, one coloured chip for the
  selected tool, concentric radii everywhere. Paper in light mode, graphite in dark. Use when
  creating or restyling a toolbar, floating dock, recorder or editor bar, segmented group,
  button, or any control that should look machined. Triggers on: toolbar, dock, floating bar,
  tool palette, drag handle, separator, divider, Copy all button, Record button, concentric
  radius, button shadow, lit border.
---

# Toplight

**Load `taste` alongside this skill.** `taste` owns the build procedure, the rules that hold in every style and the final review; this skill owns the look. Where they disagree on a value, this skill wins.

One idea carries the style: **light falls from above, once.** Every surface you can act on is lit from its top edge and casts a soft drop below. Nothing else lights it: no side light, no bottom hairline, no glow. Because the light is consistent, the eye reads which things are objects you press and which are background, and the shapes (corners, seams, wells) say the rest.

Exact values are in [references/recipes.md](references/recipes.md). The materials are `assets/controls.css` (`@theme` names, tokens with light and dark sets, and Tailwind v4 `@utility` classes); sizes and shapes are `assets/controls.tsx` (`Button`, `Bar`, `BarItem`, `BarDivider`, `BarAction`, `BarHandle`); `assets/dock.tsx` is a complete working example. Use them; don't hand-roll a `bg-neutral-900` button or restyle per screen.

## 1. What is this part?

```
Is it something you act on?
├── No → no light. Background, labels, separators: flat.
└── Yes → which kind?
    ├── The one commit of the bar (Record, Send, Copy all) → terminal pill (section 5)
    ├── The current tool of a mode group                → the selected chip (section 6)
    ├── A secondary affordance (grip, resize corner)     → unlit (section 3)
    ├── An item inside a bar                             → ghost: no material, a tint on hover
    └── A button on its own
        ├── The view's one call to action → primary: graphite (light in dark mode)
        └── Everything else              → secondary: paper with a hairline lit from the top
```

## 2. Light and shadow

- On a bar, the 1px border is lit at the top and fades out by mid-height: white 16% → 0 on graphite, a black 5% → 13% edge on paper. Never a full even ring, never lit from the side.
- Shade pools inside the bottom edge (`inset 0 -8px 12px -8px`).
- The drop is wide and soft (`0 12px 28px -10px`) plus a short contact shadow (`0 2px 4px -1px`). Neutral black only.
- **Never** a bottom hairline, a glow, or a coloured shadow.

Why: one light source read from top to bottom is what makes a bar look like a solid floating object instead of a flat sticker.

## 3. Secondary affordances stay unlit

A drag handle, grip or resize corner gets no hairline, no inner light and no drop of its own: a flat fill one step closer to the page than the bar, dots at 45% ink. The handle tucks 12px behind the start of the bar it moves, and the bar's shadow falls across it.

Why: light is how the eye finds what to press. The handle should stay out of focus until you reach for it.

## 4. End radii are picked per end

Each end of a bar chooses its own radius from what it holds:

- **Cap**: the component starts or finishes here and nothing more comes. Semi-rounded: the end item's radius plus the gap (14 on a 40px bar, 16 on a 48px bar; section 7 has the rest).
- **Open**: more could be added here, or the end holds a pill. Fully round: exactly half the height. Never `rounded-full`: one huge radius makes the browser scale every corner down and flattens the cap at the other end.

One bar can be cap on the left and open on the right. Every nested radius stays concentric: item radius = end radius − gap.

Why: the corner tells you whether the component is finished there. A pill inside a semi-rounded end leaves a crescent of mismatched curve.

## 5. Zones, separators and the terminal pill

- A separator marks a **zone boundary** (modes | toggles | the commit), never decoration. Never between items of the same kind, never at an end.
- On a bar it is dashed: 1px wide, 3px dashes with 3px gaps, 60% of the bar's height, 6px clear each side.
- Each zone's outer end follows what that zone holds: a zone of square tools ends in a cap, a zone ending in a pill ends open.
- The terminal action is a **recessed-and-lit pill** at the open end, inset by the bar's gap so it stays concentric: darker than the bar, its rim lit from the top, shade just under the rim, a faint lip of light at the bottom. Label one size up from the bar's items. One per bar, always last.

Why: the pill reads as both a well in the bar and the thing light lands on, so it is clearly the commit without a loud fill.

## 6. Colour

- The selected tool is the bar's **only** coloured fill: one vivid chip (blue `oklch(0.64 0.2 252)`), a 30% white top hairline, white icon, radius concentric with the bar's cap. One per mode group; it slides between tools on a critically damped spring.
- Every other icon is plain (88% ink), no background, 1.5px stroke.
- Buttons never use blue as the primary fill. Primary is graphite, which fits every style; blue is reserved for the selected chip.

## 7. Concentric radii and sizes

| Item | Radius | Bar around it (1px border + 3px padding) |
|---|---|---|
| 28px | 8 | 11 |
| 32px | 10 | 14 |
| 40px | 12 | 16 |

A control inside a pill is a pill. A control 10px inside a 20px container has radius 10. When a control and its container disagree, change the container.

## 8. Light and dark

The tokens in `controls.css` carry both sets. In light mode the floating bar is white paper with a darkening edge and a pale drop; in dark mode it is graphite (`#2b2c2f`) with a white top hairline and a deep drop. Primary turns light in dark mode and secondary turns graphite, so both keep their contrast. The selected chip keeps its blue and white icon in both. Never write dark-mode overrides per screen: change the tokens.

## 9. Motion

- Press: scale 0.97, 150ms ease-out. Hover: the fill shifts one step; nothing moves or grows.
- The selected chip slides on a spring k 260 / damping 32 / mass 1: weighted, no bounce.
- A timer or counter in a pill rolls its digits (blur digit roll); never a text swap.
- Under `prefers-reduced-motion`, the chip jumps; fades stay.

## 10. Build a bar

1. List what the bar does and group it into zones by kind: modes, toggles, the commit.
2. Pick each end: cap or open, from what that end holds.
3. Lay it out with `Bar material="ink"`, `BarItem`, `BarDivider dashed` between zones, `BarAction` last. Add `BarHandle` before it only if the bar really moves.
4. Give every icon-only item an `aria-label`; toggles get `aria-pressed`, mode groups `role="radiogroup"` with `role="radio"` items.
5. Check it on a white page and a dark page, and at 0.5× and 2× zoom, before calling it done.

## Review

Answer yes or no. A "no" is a fix.

- [ ] One light source: a top hairline and a soft drop, with no bottom hairline, glow or coloured shadow
- [ ] Every end is cap or open by what it holds, and every nested radius is concentric
- [ ] Separators sit only on zone boundaries, never between like items or at an end
- [ ] The terminal pill is the last item, and the bar has exactly one
- [ ] The selected chip is the bar's only coloured fill
- [ ] Grips and handles are unlit
- [ ] Icon-only items have an `aria-label`; toggles have `aria-pressed`
- [ ] It was checked on a white page and a dark page, at 0.5× and 2× zoom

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

- A second light source, a bottom hairline, a glow, a coloured shadow.
- A lit grip.
- A uniform radius picked per component instead of per end.
- A separator between like items or at an end.
- Two commits in one bar, or a commit that isn't last.
- More than one coloured fill in a bar.
