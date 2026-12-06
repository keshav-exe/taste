# Recipes

Load this after [SKILL.md](SKILL.md) when you are about to write a figure in MDX that can import `@/registry/default`, or in a React page.

Every snippet is markdown children inside the tag: the form the docs .mdx tab shows. Where a prop is a plain value (`value="67%"`, `days="ok ok down"`), it stays a prop.

Other hosts do not take this JSX:

- **Comark:** copy the matching `::graph-*` block from https://mdxcn.dev/llms.txt `## Comark`. The body takes the same markdown children.
- **Knap:** copy the matching `graph_*` filter from `## Knap`.
- **README, GitHub, Linear, PR comments, any `.md` with no renderer:** copy the fenced ASCII from `## MDX`.

Copy a pair. Swap the labels for the user's names, keep the structure. Two graphs per section, prose between them. Never add a third.

## Refactor

Old path, new path, then the weeks. You're moving auth checks out of the route handlers and into middleware. Show the request path before and after, then the plan week by week, with the current week highlighted.

```tsx
import { GraphFlow } from "@/registry/default/graph-flow/graph-flow"
import { GraphTimeline } from "@/registry/default/graph-timeline/graph-timeline"

<GraphFlow title="AUTH">

request → handler → *session util*

request → **middleware** → handler

</GraphFlow>

<GraphTimeline title="PLAN">

- w1: extract session helper
- **w2: move checks to middleware**
- *w3: delete the old util*

</GraphTimeline>
```

## Incident

What happened, and which days took the hit. Latency spiked, you rolled back a feature flag, and the postmortem isn't written yet. The timeline tells the story, and the uptime strip shows the two days users actually noticed.

```tsx
import { GraphTimeline } from "@/registry/default/graph-timeline/graph-timeline"
import { GraphUptime } from "@/registry/default/graph-uptime/graph-uptime"

<GraphTimeline title="INCIDENT">

- 14:02: p95 crossed 800ms
- **14:11: rolled back the cache flag**
- *14:40: write the postmortem*

</GraphTimeline>

<GraphUptime
  title="API"
  from="Aug 14"
  to="Aug 27"
  days="ok ok ok ok ok degraded ok ok down down ok ok ok ok"
/>
```

## Pick one

A matrix, then the sizes if they matter. You're choosing between two job queues. Lead with what each one supports, and only add bundle sizes if size is part of the decision.

```tsx
import { GraphCompare } from "@/registry/default/graph-compare/graph-compare"
import { GraphRank } from "@/registry/default/graph-rank/graph-rank"

<GraphCompare title="QUEUE" accent="BullMQ">

| | BullMQ | SQS |
| --- | --- | --- |
| in-process | yes | no |
| retries | yes | yes |
| ops | redis | aws |
| local | yes | no |

</GraphCompare>

<GraphRank title="INSTALL">

- 48 bullmq
- 31 ioredis
- 120 aws sdk

</GraphRank>
```

## Pull request

What moved, and what the numbers did. A pull request summary with the files that changed and how coverage moved. A reviewer should understand the change before opening the diff.

```tsx
import { GraphDiff } from "@/registry/default/graph-diff/graph-diff"
import { GraphSlope } from "@/registry/default/graph-slope/graph-slope"

<GraphDiff title="FILES" palette="duo">

- auth.ts: +new
- session.ts: moved
- legacy-auth.ts: -gone

</GraphDiff>

<GraphSlope title="COVERAGE" fromLabel="main" toLabel="this pr">

- auth: 41 → 88
- billing: 72 → 74
- docs: 11 → 40

</GraphSlope>
```

## This week

Overlapping work, then the board counts. A Monday stand-up note. The chart lays out the week's overlapping work, and the counts show what's in review, what's blocked, and what already shipped.

```tsx
import { GraphGantt } from "@/registry/default/graph-gantt/graph-gantt"
import { GraphStat } from "@/registry/default/graph-stat/graph-stat"

<GraphGantt title="THIS WEEK" columns={20} ticks="mon wed fri" stage="patch">

- rfc: 0 0.4 1
- **patch**: 0.35 0.8 0.55
- review: 0.7 1 0

</GraphGantt>

<GraphStat title="BOARD">

- 4 in review
- 2 blocked
- **9 shipped**

</GraphStat>
```

## Migration

How far the job is, and the count behind it. A data backfill that's still running. The meter shows how far along it is, and the second figure gives the row count with a sparkline of recent progress.

```tsx
import { GraphMeter } from "@/registry/default/graph-meter/graph-meter"
import { GraphKpi } from "@/registry/default/graph-kpi/graph-kpi"

<GraphMeter title="ROWS" value="67%" caption="users table" />

<GraphKpi
  title="MIGRATED"
  value="1.2M"
  label="of 1.8M rows"
  hint="67%"
  data="2 3 3 5 8 9 11 12 14 16 18 21"
/>
```
