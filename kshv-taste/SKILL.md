---
name: kshv-taste
description: Keshav's UI design taste for agents. Build product UI, components, landing pages and effect demos on ui-sdk primitives (not stock shadcn), then apply a strict taste layer — graphite ink controls, Allo type with Nucleo duotone icons, colour only where it means something, springs with weight, hover that never moves, numbers that roll, and copy that says what happens. Includes a catalogue of AI slop (2024 and 2026 Opus-default) with the fix for each. Use when building or reviewing any interface, when UI "looks AI-generated", when choosing type, colour, spacing, motion, icons or copy, when writing a before/after or a scan-and-redline sequence, or whenever @ui-sdk/* is installed.
---

# kshv-taste

Generated UI is rarely wrong about the UX. An eyebrow wants to announce something, an accent border wants to mark what matters, a sub-label wants to explain. It says it the louder, older, vaguer way. This skill is the process for saying it the way a designer would ship it: start from accessible ui-sdk behaviour, then decide every visual thing on purpose.

Walk the same procedure every time. The output should differ per brief; the reasoning should not.

## Read before you build

| You are about to                                     | Read                                                         |
| ---------------------------------------------------- | ------------------------------------------------------------ |
| Pick or build any control (button, switch, select…)  | [references/ui-sdk.md](references/ui-sdk.md)                 |
| Style a surface, card, button, shadow, colour         | [references/surfaces-and-colour.md](references/surfaces-and-colour.md) |
| Set type, pick icons, write labels                    | [references/type-and-icons.md](references/type-and-icons.md) |
| Lay out a frame, a row of cards, a stat               | [references/layout.md](references/layout.md)                 |
| Add any motion, a number that changes, a before/after | [references/motion.md](references/motion.md)                 |
| Wire hover, switches, popovers, values on controls    | [references/interaction.md](references/interaction.md)       |
| Write any visible text                                | [references/copy.md](references/copy.md)                     |
| Review or fix UI that looks generated                 | [references/slop-catalogue.md](references/slop-catalogue.md) |
| Build an effect, a demo, a gag or a pitch             | [references/effects-and-demos.md](references/effects-and-demos.md) |

Ready-to-use code lives in `assets/`: `flow.tsx` (the blur digit roll every number uses), `ink.ts` (graphite ink on WebGL2 with springs and hues), `spring-ease.ts` (critically damped spring baked into CSS `linear()`), `redlines.tsx` (live measured annotations). Copy them into the project; don't rewrite them from memory.

## The build procedure

Run these in order for every component or page. Do not skip a step because the brief is small.

1. **Find the real task.** Write one sentence: who is doing what, and what they need to see to do it. If you can't, the component has no job yet. Ask, or pick a real product flow (billing, code review, a search filter, setting up a workspace), never a lorem-ipsum showcase.
2. **Pick the behaviour from ui-sdk.** Match the task to a ui-sdk component with the table in [references/ui-sdk.md](references/ui-sdk.md). If nothing fits, define a primitive with `definePrimitive` from `@ui-sdk/core`. Never hand-write `role="switch"`, `role="radiogroup"`, `role="dialog"` and friends on a `div`, and never install a stock shadcn component for behaviour ui-sdk ships.
3. **Find where the eye and hand already are.** Put the data there: the price on the slider thumb, the delta beside the number, the card's expiry on the timeline under it. If two things would collide, design their merged state (see [interaction](references/interaction.md#merge-dont-collide)).
4. **Subtract.** For each element ask: what breaks without it? If nothing, delete it. Eyebrows, sub-labels, icon tiles, decorative badges, "Learn more" links, trays, ghost slots and key hints go first.
5. **Set the type and icons.** Allo for the tasteful side, Nucleo `nucleo-ui-essential-fill-duo-18` icons, each icon depicting its label's meaning.
6. **Spend colour once.** Near-black ink and cool greys everywhere. Colour goes on icons, on one accent element, and on values whose meaning is good or bad. Never on a surface wash, a gradient or a glow.
7. **Give it material.** Primary controls are graphite ink (`#1b1c1f`, never `#000`) with a top hairline of light. Cards are white with a 1px hairline ring and a soft float shadow.
8. **Move it with weight.** Springs, critically damped, no overshoot on controls. Every changing number uses `Flow`. Hover reveals; hover never moves what hangs off it.
9. **Write the copy last, against the real task.** Outcome first, plain, sentence case, specific numbers, no em dashes, no exclamation marks.
10. **Check edge states and the frame.** Empty, max, disabled, loading, dark mode, reduced motion, keyboard. Fit the view (≤ ~1120×750 for a showcase frame).
11. **Run the review checklist below.** Fix every miss before you show anything.

## Rules that are never broken

These come from direct corrections. Each one has cost the user a round of feedback before.

- **No gradient or tinted frame/page backgrounds.** Leave them white (or the dark theme's base). A light-blue gradient was "tacky… never do that please", and the flat blue that replaced it got the same verdict.
- **No coloured glow or halo** (`box-shadow` with blur and a hue) around a card or control. Mark emphasis with a 1px ring, a pill, or one coloured element. A blue glow on a taste-mode card "feels sloppy". The only exception is an effect whose subject is light, like fire.
- **No pure black and no flat black segmented tabs.** Use graphite ink with its hairline and inner light. Flat black tabs were rejected for "something nicer".
- **Every changing number uses the blur digit roll** (`assets/flow.tsx`). Never a plain text swap, never a one-off count-up. The user wants it "in every design wherever there's a number tick".
- **Hover never moves anything attached to the hovered thing.** It may reveal (a name spells out, a bar parts), but the panel hanging under it stays put and left-aligned content grows right.
- **No bounce on controls.** Springs are critically damped (`c ≈ 2√k`). "Too bouncy though, need a little mass to it."
- **Every icon on a control depicts its label.** An eye for "having taste", a sparkle for AI output. A decorative icon "makes no sense".
- **No dead bands.** Cards in one row never keep empty space to match a neighbour's height. Tighten first; fill only with content that earns its place.
- **A value and its badge share one flex row with an 8px gap**, on a shared baseline. Never two absolutely positioned pieces: rolling numbers change width and collide.
- **Annotations need a cause.** Redlines, dimension tags and brackets appear only after a scan passes or the element changes, and measure the real element every frame.
- **Warm palettes are out.** Shades of blue and cool greys: navy ink, blue-grey muted text, frosty off-white, one cobalt accent. No creams, browns, kraft, rust or brass.
- **No illustrated hands, arms or wrists.** They looked "ugly and scary" and "crooked and cheap and childish".
- **Demos wait for the user.** No auto-play; a real input starts the flow. Show only what the real product would show.

## Review checklist

Answer every line with yes or no. A "no" is a fix, not a note.

- [ ] Built on ui-sdk parts or a `definePrimitive` primitive; no hand-rolled ARIA roles, no stock shadcn behaviour components
- [ ] `@layer ui-sdk;` declared above `@import "tailwindcss"`
- [ ] Every element survives "what breaks without it?"
- [ ] No eyebrow, sub-label under every title, icon-in-a-tile, accent left border, dashed empty box, "Learn more", "Get started", "Book a demo", "No credit card required"
- [ ] Page/frame background is plain white (dark: plain base); no gradient, grid, dots or glow behind content
- [ ] Colour appears only on icons, one accent, and good/bad values; body text near-black
- [ ] Primary action is graphite ink, not black, not indigo, not gradient
- [ ] Type is Allo; headings `font-semibold` with negative tracking; weight never changes on hover or selection
- [ ] Icons are Nucleo duotone 18 and each depicts its label
- [ ] Every changing number uses `Flow` with `tabular-nums`
- [ ] Motion is spring-based, critically damped, with reduced-motion handled
- [ ] Hover reveals without shoving neighbours or attached panels
- [ ] Copy is outcome-first, specific, sentence case, no em dashes, no exclamation marks
- [ ] Empty, disabled, max, loading and dark states exist and look designed
- [ ] Fits the view; unpraised pieces were cut before praised ones
