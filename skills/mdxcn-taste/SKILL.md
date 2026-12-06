---
name: mdxcn-taste
description: >-
  The taste style for written work: puts a framed ASCII figure next to prose, and picks the right form for the host. In MDX that can
  register components, writes markdown children inside the tag. In Notion, Linear, GitHub or a
  README, pastes the official fenced ASCII from the docs .md tab. In a Comark app, writes a
  ::graph-* block. In a Knap template, pipes props through a graph_* filter. Never invents SVG,
  Mermaid, Recharts, canvas or homemade ASCII. Use when explaining a refactor, incident,
  postmortem, tradeoff, pull request, sprint, migration or decision; when writing a README or
  markdown doc; when the user mentions mdxcn, ASCII diagrams, framed charts, GraphFlow,
  GraphTimeline, Comark or Knap; or when a write-up would scan faster with a figure.
---

# mdxcn

**Load `taste` alongside this skill.** `taste` owns the procedure and the review; this skill owns figures in prose, built on [mdxcn](https://mdxcn.dev).

A figure is glyphs in a dashed frame with `+` corners and a `[ TITLE ]` on the top edge. The `frame` prop swaps the border: `box` (default), `corners`, `rule`, `none`. `none` drops it and the title sits above the figure.

The same figure ships in four forms. What you write depends on the host, so settle the host before anything else.

## 1. Pick the host

```
Can the file import React components (an MDX page, a React page)?
├── Yes → markdown children inside the tag (docs .mdx tab)
└── No → what renders the file?
    ├── Comark                              → ::graph-* block (llms.txt `## Comark`)
    ├── Knap                                → graph_* filter (llms.txt `## Knap`)
    ├── Notion, Linear, Docs, GitHub,
    │   README, PR comment, Slack           → fenced ASCII (docs .md tab, or llms.txt `## MDX`)
    └── Unsure                              → fetch https://mdxcn.dev/llms.txt and read the host's section
```

Why: each host renders a different thing. JSX in a README prints as text, and `::graph-*` on GitHub prints as text. A figure that doesn't render is worse than no figure.

Never draw your own ASCII. Copy the official fence, change the labels, keep the frame. Knap filters emit that fence (or a `::graph-*` block when the param is `comark`).

These have no fenced ASCII: Flow, Plot, Activity, Heatmap, Calendar, Timer, Countdown, Frame. On GitHub or a README, pick a graph that has one, or skip the figure. In Comark they all work except Frame. In Knap they emit `::graph-*` YAML, except Frame.

## 2. Install the source

mdxcn is not an npm package. The shadcn CLI copies the source into the project, and `motion` is the only dependency it adds. Imports land under `@/registry/default`. Skip this step for plain Markdown hosts.

If `registry/default/graph-frame` is missing:

```bash
pnpm dlx shadcn@latest add https://mdxcn.dev/r/all.json
```

For one component, replace `all` with its slug (`graph-timeline`, `quote`, …). To install by name, register the namespace once, then use `@mdxcn/<slug>`:

```bash
pnpm dlx shadcn@latest registry add @mdxcn=https://mdxcn.dev/r/{name}.json
pnpm dlx shadcn@latest add @mdxcn/graph-table
```

The Comark adapter is `graph-comark`, the Knap filters are `graph-knap`, and the MDX wrapper is `mdx`. All three are in `all.json`. Knap also needs `pnpm add knap`.

## 3. Procedure

1. **Does a figure earn it?** One sentence → no figure. A path, a night, a matrix, a diff, a set of numbers → yes.
2. **Pick at most two figures** from the chooser (section 4). Prefer a pair from [recipes.md](recipes.md). If the host is GitHub or a README, drop any pick with no fenced ASCII.
3. **Copy, don't compose.** MDX: the docs .mdx tab. Notion, Linear, README, GitHub: the docs .md tab. Comark: llms.txt `## Comark`. Knap: llms.txt `## Knap`. Swap the labels, keep the structure.
4. **Write the reply in this shape.** One to three sentences stating the claim, the figure, one to three sentences on what the second figure adds. Never lead with the figure.
5. **Run the rules** (section 8), then send.

The shape per host:

MDX:

```
<GraphTimeline title="NIGHT">

- 14:02: p95 crossed 800ms
- **14:11: rolled back the cache flag**
- *14:40: write the postmortem*

</GraphTimeline>
```

Comark (the body takes the same markdown):

```
::graph-timeline{title="NIGHT"}
- 14:02: p95 crossed 800ms
- **14:11: rolled back the cache flag**
- *14:40: write the postmortem*
::
```

Knap:

```
{{ night | graph_timeline:"NIGHT" }}
```

Plain Markdown (the shape only; copy the real fence from the docs .md tab):

````
```
+---------------- [ NIGHT ] ----------------+
|                                           |
| ●  14:02  p95 crossed 800ms               |
| │                                         |
| ●  14:11  rolled back the cache flag      |
| │                                         |
| ○  14:40  write the postmortem            |
|                                           |
+-------------------------------------------+
```
````

## 4. Chooser

Match the writing first. Match the data shape only if no writing row fits.

| The writing is               | Use                                              | Recipe       |
| ---------------------------- | ------------------------------------------------ | ------------ |
| A path or a refactor         | `GraphFlow`, then `GraphTimeline`                | Refactor     |
| An incident or postmortem    | `GraphTimeline`, then `GraphUptime`              | Incident     |
| Pick A vs B                  | `GraphCompare`, then `GraphRank` if size matters | Pick one     |
| What a PR changed            | `GraphDiff`, then `GraphSlope`                   | Pull request |
| Overlapping work this week   | `GraphGantt`, then `GraphStat`                   | This week    |
| A migration in flight        | `GraphMeter`, then `GraphKpi`                    | Migration    |
| One headline number          | `GraphKpi`, then `GraphStat`                     | —            |
| Nested files or an org       | `GraphTree`                                      | —            |
| An RFC or a launch list      | `GraphSheet`, then `GraphCheck`                  | —            |
| A decision or an ADR         | `Decision`, then `GraphScore`                    | —            |
| A roadmap or a sprint        | `GraphBoard`, then `GraphCheck`                  | —            |
| A code sample to explain     | `Annotate`, then `Terminal`                      | —            |
| An agent session             | `Chat`, then `GraphDiff`                         | —            |
| Setup: env vars, an API      | `Env`, `Endpoint`                                | —            |
| A procedure                  | `Steps`                                          | —            |
| Something someone else said  | `Quote`                                          | —            |
| Your own caveat or a warning | `Callout`                                        | —            |
| Questions people ask         | `Faq`                                            | —            |
| One release                  | `Changelog`                                      | —            |

| The data is                    | Use              | Not                        |
| ------------------------------ | ---------------- | -------------------------- |
| A handful of numbers, no axis  | `GraphSpark`     | Plot                       |
| A series that needs a y-scale  | `GraphPlot`      | Spark, Recharts            |
| One fill from 0 to 1           | `GraphMeter`     | Bullet                     |
| Actual vs a target             | `GraphBullet`    | Meter                      |
| Parts of a whole on one bar    | `GraphStack`     | a pie chart                |
| One share out of 100           | `GraphWaffle`    | Stack, Meter               |
| A short ranked list            | `GraphRank`      | Bars                       |
| A small filled / empty grid    | `GraphCells`     | Waffle, Activity           |
| Two small histograms           | `GraphBars`      | Rank                       |
| One headline + a trend         | `GraphKpi`       | Stat                       |
| Two to four numbers, no trend  | `GraphStat`      | KPI                        |
| Before → after numbers         | `GraphSlope`     | Bars                       |
| Elapsed time, how long ago     | `GraphTimer`     | Countdown                  |
| Time left until a date         | `GraphCountdown` | Timer                      |
| Status per day                 | `GraphUptime`    | Activity, Heatmap          |
| Daily counts over months       | `GraphActivity`  | Calendar, Uptime           |
| One month, a few marks         | `GraphCalendar`  | Activity                   |
| A labelled intensity grid      | `GraphHeatmap`   | Activity, Matrix           |
| Exact numbers on both axes     | `GraphMatrix`    | Heatmap, Compare           |
| A running total                | `GraphWaterfall` | Stack                      |
| Steps that drop off            | `GraphFunnel`    | Flow, Rank                 |
| Rows of numbers                | `GraphTable`     | Rank, Spark, Sheet         |
| Grouped table, section titles  | `GraphSheet`     | Table, Spec                |
| Punch list `[x]` / `[ ]`       | `GraphCheck`     | Timeline                   |
| From / bill-to / line items    | `GraphInvoice`   | Table                      |
| Label / value sheet            | `GraphSpec`      | Stat, Sheet                |
| Ratings out of five or ten     | `GraphScore`     | Bullet, Rank               |
| Keyboard shortcuts             | `Keys`           | Spec                       |
| A shell session                | `Terminal`       | a plain fence              |

Skip `GraphFrame` unless you are assembling a custom figure. If the chart already exists in the registry, use that one.

## 5. Grammar

In MDX, Comark block bodies and Knap `body` strings, every component reads the same Markdown. Always write it in preference to array props: it is shorter, it survives a copy to another host, and one table covers every component.

| Write                       | Means                                                     |
| --------------------------- | --------------------------------------------------------- |
| `**bold**`                  | now, chosen, the total, the row to read (gets the accent) |
| `*italic*`                  | next, rejected, an aside (recedes)                        |
| `- label: value`            | one row                                                   |
| `x — note`                  | a side note, reason or caption (muted)                    |
| `a → b → c`                 | a path (`->` works too)                                   |
| `- [x]` / `- [ ]`           | a box (Check); a nested list is sub-tasks                 |
| indented paragraph          | the item's body (blank lines between items)               |
| `### heading`               | a section, a column (Board), a question (Faq)             |
| table, last row `**Total**` | data; a bold or `Total` last row is the footer            |
| fence + `// (1)`            | a marked line; item 1 of the list after the fence explains it |
| `~~old~~ new`               | a rewrite (Diff)                                          |
| `ok*40`                     | a run of forty; works in any list of values               |

Full table: https://mdxcn.dev/docs/grammar.

`withMdxcn` upgrades plain Markdown into components, and the same Markdown still reads correctly on GitHub:

| Write                       | Becomes                                                      |
| --------------------------- | ------------------------------------------------------------ |
| `> [!WARNING]`              | `Callout` (NOTE, TIP, IMPORTANT, WARNING, CAUTION)           |
| `> …` then `> — Name, Where` | `Quote` (the comma splits name and source)                  |
| ```` ```console ````        | `Terminal` (also `sh`, `bash`, `zsh` fences with `$ ` prompts) |
| `text[^1]`                  | framed footnotes                                             |

## 6. Wiring (once per app)

Skip any host the app does not use.

**MDX.** `withMdxcn` keeps graphs working when a docs framework swaps `li`, `table` or `h3`: a graph reads its content by tag name, so a replaced `li` otherwise looks like an unknown component and the list comes out empty.

```tsx
// mdx-components.tsx
import type { MDXComponents } from "mdx/types"
import { withMdxcn } from "@/registry/default/mdx/mdx"
import { GraphTimeline } from "@/registry/default/graph-timeline/graph-timeline"

export function useMDXComponents(components: MDXComponents): MDXComponents {
  return withMdxcn({ ...components, GraphTimeline })
}
```

The options are `alerts`, `quotes`, `terminals` and `footnotes`, all on by default; pass `false` to switch one off.

**Comark** (after `all.json`):

```tsx
import { parseMarkdown } from "comark"
import { MarkdownDocument } from "@comark/react"
import { graphComponents } from "@/registry/default/graph-comark/graph-comark"

const doc = await parseMarkdown(source)

<MarkdownDocument components={graphComponents} value={doc.document} />
```

**Knap** (after `all.json`; the Knap CLI does not load these filters):

```tsx
import { createEngine, standardFilters } from "knap"
import { graphFilters } from "@/registry/default/graph-knap/graph-knap"

const engine = createEngine({ filters: { ...standardFilters, ...graphFilters } })
```

**Subset** (only some graphs copied):

```tsx
import { createGraphComponents } from "@/registry/default/graph-comark/graph-comark"
import { GraphTable } from "@/registry/default/graph-table/graph-table"

const graphComponents = createGraphComponents({ "graph-table": GraphTable })
```

```ts
import { createGraphFilters } from "@/registry/default/graph-knap/graph-knap"

const graphFilters = createGraphFilters(["graph_table", "graph_timeline"])
```

Imports follow `@/registry/default/graph-<name>/graph-<name>`, and the named export matches the folder. Never invent a barrel file.

## 7. Where to look when this skill isn't enough

| You need | Fetch |
| --- | --- |
| The chooser, every fence, every Comark block, every Knap filter | https://mdxcn.dev/llms.txt |
| Props for one component | https://mdxcn.dev/api/v1/components/<slug> (JSON), or https://mdxcn.dev/docs/<slug> |
| Every component, as JSON | https://mdxcn.dev/api/v1/components (OpenAPI at /openapi.json) |
| How agents write and read figures | https://mdxcn.dev/agents.md |
| This skill, current | https://mdxcn.dev/skill.md (and /skill/recipes.md) |

The API is read-only, needs no key and is limited to 1,000 GET requests an hour. Fetch the one component you need, not the whole catalog.

## 8. Rules

- At most two figures in a section. Prose between them. Never a gallery.
- Titles are one or two words, uppercase, no punctuation. Drawn as `[ TITLE ]`.
- Labels are lowercase and plain (`auth middleware`, not `AuthMiddleware Layer`).
- Copy markdown children, fences, `::graph-*` blocks and `graph_*` filters from recipes.md, the docs or llms.txt. Props are for plain values and for data that is already JavaScript. Never invent an API, an extra hue or a chart library.
- The default palette is one accent (`--graph-accent`). Use `palette="duo"` or `"multi"` only when a second or third series needs it. Never pass `palette` on Table, Sheet, Invoice, Spec, Stat, Tree or Frame.
- Unused rows recede at 0.4 opacity. Numbers use `tabular-nums` and sit right-aligned.
- Motion is already in the components (transform and opacity, 220ms, stagger on rows). Never add loops, pulses or CSS animation. They honour reduced motion.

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

- Draw SVG, Mermaid, Recharts or canvas.
- Invent ASCII art. Copy the official fence.
- Paste JSX into a README, GitHub, Linear or any file that cannot import components.
- Paste `::graph-*` into GitHub, Linear or a README. Those hosts get the fenced ASCII.
- Restyle the frame (extra borders, rounded cards, new corner marks). Use the `frame` prop.
- Dump every graph you know into one reply.
- Use a pie chart. Use Stack, or Waffle for one share of 100.
