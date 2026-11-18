# kshv taste

Keshav's UI design taste as an agent skill. Your agent builds on ui-sdk primitives, then applies the taste on top: graphite ink controls, Allo with Nucleo duotone icons, colour only where it means something, springs with weight, hover that never moves, numbers that roll, and copy that says what happens. It includes a catalogue of 2024 and 2026 AI slop with the fix for each.

## Install

Copy the `kshv-taste` folder into your agent's skills folder:

- Claude Code: `~/.claude/skills/kshv-taste`
- Codex: `~/.codex/skills/kshv-taste`
- Anything else: point your `AGENTS.md` at `kshv-taste/SKILL.md`

The skill expects these in the project it works on:

```bash
pnpm add @ui-sdk/react @ui-sdk/core motion allo-font nucleo-ui-essential-fill-duo-18
```

## What's inside

- `SKILL.md`: the build procedure, the rules that are never broken, the review checklist
- `references/`: ui-sdk, surfaces and colour, type and icons, layout, motion, interaction, copy, the slop catalogue, effects and demos
- `assets/`: `flow.tsx` (blur digit roll), `ink.ts` (graphite ink on WebGL2), `spring-ease.ts`, `redlines.tsx`

Watch this repo to hear when a rule lands.
