# Chamfer recipes

Exact values, copied from `assets/styles.ts`. When the kit changes, update this file from it; never tune values per screen.

## Sizes and cuts

| Part | Size | Cut |
|---|---|---|
| Button | 40px tall, padding 14 / 16 | 8 |
| Icon button | 40 × 40 | 8 |
| Toolbar | 4px padding, 2px gap | 10 |
| Toolbar tile | 36 × 36 | 7 |
| Popup (menu, select) | 5px padding, min 216px wide, max 340px tall | 11 |
| Popup item | 34px tall | 7 |
| File list | 5px padding | 12 |
| File row | 52px tall | 8 |
| Tooltip | padding 6 / 9 / 6 / 10, 12.5px text | 6 |
| Kbd, menu shortcut | 18px tall | 3 |
| Checkbox | 18 × 18 | 4 |
| Switch | 44 × 24, knob 18 × 18 at 2px | 6, knob 4 |
| Segmented | 38px tall, 3px padding | 8, tile 6 |
| Slider track | 8px tall | 3 |
| Slider thumb | 18 × 24, volt notch 2 × 8 | 5 |

Nested cut = outer cut − 0.59 × gap.

## Tokens (`.cf`)

| Token | Light | Dark |
|---|---|---|
| `--cf-ink` | `#0b0c0e` | `#f4f4f5` |
| `--cf-ink-2` | `#53565e` | `#a6a9b1` |
| `--cf-ink-3` | `#8a8d95` | `#6d7078` |
| `--cf-hair` | `rgb(0 0 0 / 0.07)` | `rgb(255 255 255 / 0.07)` |
| `--cf-m-top` | `#ffffff` | `#2a2b30` |
| `--cf-m-bot` | `#eceef1` | `#18191c` |
| `--cf-m-light` | `rgb(255 255 255 / 0.95)` | `rgb(255 255 255 / 0.1)` |
| `--cf-r-hi` / `-mid` / `-lo` | `#fff` / `#d0d3d9` / `#a6abb3` | white at 0.78 / 0.2 / 0.06 |
| `--cf-edge` | `rgb(16 18 24 / 0.12)` | `rgb(0 0 0 / 0.7)` |
| `--cf-drop-near` | `rgb(16 18 24 / 0.08)` | `rgb(0 0 0 / 0.5)` |
| `--cf-drop` | `rgb(16 18 24 / 0.2)` | `rgb(0 0 0 / 0.75)` |
| `--cf-well` → `--cf-well-2` | `#e9ebee` → `#f3f4f6` | `#0d0e10` → `#141518` |
| `--cf-well-edge` | `rgb(0 0 0 / 0.07)` | `rgb(255 255 255 / 0.05)` |
| `--cf-well-shade` | `rgb(0 0 0 / 0.12)` | `rgb(0 0 0 / 0.65)` |
| `--cf-facet-low` | `rgb(16 18 24 / 0.3)` | `rgb(0 0 0 / 0.7)` |
| `--cf-volt` | `#2c63ff` | `#2c63ff` |
| `--cf-volt-ink` | `#1f4fe0` | `#84a7ff` |
| `--cf-danger` | `#d4283a` | `#ff6b78` |
| `--cf-hl` / `--cf-hl-press` | ink at 0.05 / 0.09 | white at 0.065 / 0.11 |

The volt hue is four RGB channel triplets, so a part can write `rgb(var(--cf-h-mid) / 0.55)`:

| Channel | Electric blue |
|---|---|
| `--cf-h-hi` | `170 196 255` |
| `--cf-h-mid` | `120 170 255` |
| `--cf-h-core` | `44 99 255` |
| `--cf-h-deep` | `24 54 210` |

To change the hue, set all four: a light tint, a mid, the core and a deep shade of the same hue.

## Layers

- **Facets**: four radial gradients on the border box, one per corner, each `calc(var(--cut) * 1.7)` across. Upper ones white at `0.55 + hv·0.45 − pr·0.4`; lower ones `--cf-facet-low`.
- **Metal**: grain (soft-light), a radial light at 18% −12%, a vertical `--cf-m-top → --cf-m-bot` gradient, then the facets and a conic rim turned by `--cf-sheen`.
- **Volt**: grain, a cool light at 10% −15% (`--cf-h-hi` at 0.3 + hv·0.14), the hue pooled at 82% 112% (`--cf-h-mid` at 0.55 + hv·0.25 + pr·0.2), the core at 100% 130%, the deep at 25% 145%, a `#1b1e27 → #06070a` body, then the facets and a silver-and-hue conic rim.
- **Well**: grain over `--cf-well → --cf-well-2`, a 1px `--cf-well-edge` border, `inset 0 1px 2.5px --cf-well-shade`, and a 1px lip of light below.
- **Drop**: `0 0 0 0.5px --cf-edge, 0 1px 1px --cf-drop-near, 0 (7 − pr·5)px (14 − pr·9)px −7px --cf-drop`, plus an inset shade of `pr·0.2` while pressed.

## Motion

| What | Duration | Ease |
|---|---|---|
| Hover (`--cf-hv`) | 180ms | ease-out |
| Press (`--cf-pr`) | 120ms in, 60ms out | ease-out |
| Sheen turn | 650ms | `cubic-bezier(0.22, 0.9, 0.24, 1)` |
| Press scale (to 0.965) | 160ms in, 90ms out | same |
| Switch knob, segmented tile | 300–320ms | same |
| Popup in / out | 200ms / 100ms | same / ease-out |
| Tooltip in / out | 180ms / 80ms | same / ease-out |
