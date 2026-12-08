# Toplight recipes

Exact values, copied from `assets/controls.css`. When that file changes, update this one from it; never tune per screen.

## Floating bar (`ctl-ink`)

| Token | Light (paper) | Dark (graphite) |
|---|---|---|
| `--ctl-ink` fill | `#ffffff` | `#2b2c2f` |
| hover | `#fafafa` | `#333438` |
| text | `#09090b` | `#ffffff` |
| icons | `rgb(9 9 11 / 0.78)` | `rgb(255 255 255 / 0.88)` |
| edge, top → mid → bottom | black 5% → 7% → 13% | white 16% → 0 → 0 |
| shadow | `0 12px 28px -10px` black 16%, `0 2px 4px -1px` black 7%, `inset 0 -8px 12px -8px` black 4% | `0 14px 32px -10px` black 75%, `0 2px 4px -1px` black 50%, `inset 0 -8px 12px -8px` black 30% |
| dash | black 20% | white 24% |

The edge is a gradient on the border box under a solid padding box:

```css
background:
  linear-gradient(var(--ctl-fill), var(--ctl-fill)) padding-box,
  linear-gradient(to bottom, var(--ctl-ink-edge-top), var(--ctl-ink-edge-mid) 50%, var(--ctl-ink-edge-bottom)) border-box;
border: 1px solid transparent;
```

## Terminal pill (`ctl-well`)

| Token | Light | Dark |
|---|---|---|
| fill | `#f1f1f3` | `#1c1d1f` |
| hover | `#ececef` | `#202124` |
| rim, top → bottom | black 9% → 3% | white 14% → 4% |
| shadow | `inset 0 2px 3px` black 7%, `inset 0 -1px 0` white 90% | `inset 0 2px 4px` black 35%, `inset 0 -1px 0` white 5% |

## Selected chip (`ctl-selected`)

| Token | Light | Dark |
|---|---|---|
| fill | `oklch(0.62 0.2 252)` | `oklch(0.64 0.2 252)` |
| rim | white 30% → transparent at 60% | same |
| shadow | `0 1px 2px` black 16%, `inset 0 -4px 8px -4px` black 14% | `0 1px 2px` black 30%, `inset 0 -4px 8px -4px` black 18% |

## Grip (`ctl-handle`)

| Token | Light | Dark |
|---|---|---|
| fill | `#ebebed` | `#151618` |
| dots | `rgb(9 9 11 / 0.32)` | `rgb(244 244 245 / 0.42)` |

Size: the bar's height tall, `0.72 × height + 12px` wide, tucked `-12px` under the bar, 3px dots in a 2 × 3 grid with 3px gaps.

## Buttons

| Material | Light | Dark |
|---|---|---|
| primary | `#1b1c1f`, top stroke white 20% → 0 at 70%, `0 3px 6px` black 20%, inner light white 7% | `#f4f4f5`, ink `#09090b` |
| secondary | `#ffffff`, stroke black 6% top → 13% bottom, `0 3px 6px -1px` black 7% | `#1f2024`, stroke white 11% → 4%, ring black 55% |
| ghost | transparent, hover black 5%, pressed black 8% | hover white 7%, pressed white 11% |

## Sizes

| Size | Height | Radius | Text | Icon | Bar height | Cap | Open |
|---|---|---|---|---|---|---|---|
| sm | 28 | 8 | 13 | 14 | 34 | 11 | 17 |
| md | 32 | 10 | 13.5 | 16 | 40 | 14 | 20 |
| lg | 40 | 12 | 15 | 18 | 48 | 16 | 24 |

Terminal pill text is one size up: 13.5 / 15 / 16. Dashed divider: 60% of bar height, 6px clear each side.

## Focus

`0 0 0 2px var(--frame, Canvas), 0 0 0 4px var(--ctl-focus)`: a gap in the page colour, then a ring at 22% ink (28% in dark).
