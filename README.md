# taste

Design taste for your coding agent.

ui-sdk gives an agent components that work: keyboard, focus, ARIA, forms, and no styles. taste is the layer on top that decides how they look and move. Works with any model that reads `SKILL.md`. The typeface, icon pack and design system stay yours.

Free and open source under the MIT license. Site: [taste.kshv.me](https://taste.kshv.me).

## Install

```bash
npx skills add keshav-exe/taste
```

That installs every skill below into Claude Code, Codex and the other agents the [skills CLI](https://github.com/vercel-labs/skills) supports. Add `--skill ink-taste` to take one.

Or use the package, which has no dependencies:

```bash
npx @kshv/taste add taste ink-taste
npx @kshv/taste add "https://taste.kshv.me/studio/chamfer?t=..."
```

In a terminal it asks where to install (this project or your user) and which agents to set up, with the ones your project already uses ticked. Each skill is written once to `.agents/skills/<name>` (`~/.agents/skills` for your user), the folder Codex, Cursor, OpenCode, Gemini CLI, GitHub Copilot and Amp read. Agents with their own folder get a link to it:

| Agent | Project | Your user (`-g`) |
| --- | --- | --- |
| Codex, Cursor, OpenCode, Gemini CLI, GitHub Copilot, Amp | `.agents/skills` | `~/.agents/skills` |
| Claude Code | `.claude/skills` (linked) | `~/.claude/skills` (linked) |
| Windsurf | `.windsurf/skills` (linked) | `~/.codeium/windsurf/skills` (linked) |
| Goose | `.goose/skills` (linked) | `~/.config/goose/skills` (linked) |
| Roo Code | `.roo/skills` (linked) | `~/.roo/skills` (linked) |

In scripts and CI it doesn't ask. Pass the answers as flags:

```bash
npx @kshv/taste add --all --agent claude,cursor --global --yes
```

`--agent` takes a comma-separated list (without it: the agents this project uses, else Claude Code). `-g` installs for your user. `-y` skips the questions and replaces an installed copy. `--copy` copies into agent folders instead of linking. `npx @kshv/taste list` shows what's in the package.

To pin the skills in a project's `package.json`, install the package and let the skills CLI link them into your agents:

```bash
npm i -D @kshv/taste
npx skills sync
```

To install by hand, copy a folder from [`skills/`](skills) into `.agents/skills` (or `~/.agents/skills`), and into `.claude/skills` for Claude Code.

To update, run the install again and say yes to replacing it (`--yes` in scripts), or `npx skills update`.

## Skills

| Skill | What it does |
| --- | --- |
| [`taste`](skills/taste) | The judgement behind all of it. A build procedure, the rules that are never broken, a review checklist, and a catalogue of 2024 and 2026 AI slop with the fix for each. Works with your own design system, or with a style below. |
| [`ink-taste`](skills/ink-taste) | Chrome made of one body of ink: navigation, menus and popovers that pour out of what you pointed at. Graphite in dark mode, paper in light. |
| [`dew-taste`](skills/dew-taste) | Liquid-glass beads in blue, green and red on calm white surfaces. Colour only ever arrives as a bead. |
| [`toplight-taste`](skills/toplight-taste) | Toolbars and docks lit from above, once. Machined controls, concentric radii, one coloured chip. |
| [`chamfer-taste`](skills/chamfer-taste) | Every corner cut at 45°. Brushed-metal controls lit from above, fields sunk into wells, and black volt glass for the one action that matters. |
| [`mdxcn-taste`](skills/mdxcn-taste) | Framed ASCII figures next to prose: timelines, diffs, tables, meters. Picks the form for the host (MDX, Comark, Knap, a README). |

Start with `taste`. Add a style skill when you want a look, not just judgement. A style owns the values (tokens, materials, components); `taste` still owns the procedure and the review.

Every design skill shares the same rules, kept in [`common.md`](common.md): minimal text, no eyebrows, taglines or card highlights, no decorative gradients, your icon pack and typeface, and named Tailwind utilities instead of arbitrary values. Edit it, then run `node scripts/sync-common.mjs`.

## With ui-sdk

```bash
pnpm add @ui-sdk/react @ui-sdk/core motion
```

The style skills build on ui-sdk parts (`Button`, `Switch`, `Slider`, `Menu`, `Select`, `Tooltip`) and never hand-roll a `role=`. Their code assets also use `motion`. `dew-taste` needs ui-sdk. `ink-taste` is plain React with ui-sdk for behaviour. `toplight-taste` wants Tailwind v4. `chamfer-taste` needs ui-sdk, and its cuts need `corner-shape` (Chrome 139+); other browsers get rounded corners.

## What's inside a skill

```
skills/<name>/
├── SKILL.md        the procedure, the rules and the review
├── references/     values and recipes, loaded when the task needs them
└── assets/         code to copy into your project, not to rewrite from memory
```

## Credits

`mdxcn-taste` is built on [mdxcn](https://github.com/shadcn-labs/mdxcn) from shadcn-labs. The copy here follows the registry as of December 2026; the latest is always at [mdxcn.dev/skill.md](https://mdxcn.dev/skill.md).

## This repo

The skills and the site live together, so the studio previews exactly what ships.

```
skills/            the skills, as npx skills add installs them
common.md          rules shared by every design skill (sync with scripts/sync-common.mjs)
packages/taste/    the @kshv/taste CLI; skills/ is copied in when it is packed
src/               taste.kshv.me: the catalogue and the studio (Next.js 16, Tailwind 4, ui-sdk)
```

Run the site:

```bash
pnpm install
pnpm dev
```

- `src/lib/catalogue.ts` lists every skill on the site, in reading order. A new skill is an entry there and a folder in `skills/`.
- `src/lib/studio/config.ts` holds each style's studio options and how a tune travels in the URL (`/studio/<style>?t=…`). `src/lib/studio/look.ts` compiles a tune to the preview CSS.
- `src/app/api/t/[code]/[file]` serves a tuned `SKILL.md` and the rest of the folder, which `npx @kshv/taste add "<studio link>"` installs.
- `src/lib/install.ts` holds the repo, the package and the install commands the buttons copy.

Publish the CLI from `packages/taste` with `npm publish`.

## License

MIT. See [LICENSE](LICENSE).
