# taste

The skill is called `kshv-taste`.

Design taste for your coding agent, from Keshav's corrections. It teaches how to decide, not what to look like, and works with your own design system or references. If you have none, it can use Keshav's house style: graphite ink controls, Allo, Nucleo duotone icons. Your agent builds behaviour on ui-sdk (or the primitives you already use) and applies the taste on top: colour only where it means something, springs with weight, hover that never moves, numbers that roll, and copy that says what happens. It includes a catalogue of 2024 and 2026 AI slop with the fix for each.

Free and open source under the MIT license.

## Install

```bash
npx skills add keshav-exe/taste-skill --skill kshv-taste
```

That works with Claude Code, Codex and the other agents the [skills CLI](https://github.com/vercel-labs/skills) supports. To install by hand, copy the `kshv-taste` folder into your agent's skills folder:

- Claude Code: `~/.claude/skills/kshv-taste`
- Codex: `~/.codex/skills/kshv-taste`
- Anything else: point your `AGENTS.md` at `kshv-taste/SKILL.md`

To update, run the install command again.

The code assets use `motion`. The house style also needs Allo and Nucleo, and new projects get ui-sdk for behaviour:

```bash
pnpm add @ui-sdk/react @ui-sdk/core motion allo-font nucleo-ui-essential-fill-duo-18
```

## What's inside

- `SKILL.md`: the build procedure, the rules that are never broken, the review checklist
- `references/`: ui-sdk, surfaces and colour, type and icons, layout, motion, interaction, copy, the slop catalogue, effects and demos
- `assets/`: `flow.tsx` (blur digit roll), `ink.ts` (graphite ink on WebGL2), `spring-ease.ts`, `redlines.tsx`

Watch this repo to hear when a rule lands.
