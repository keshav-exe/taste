// Every surface is a chamfer: all four corners cut flat at 45°. `corner-shape` carries borders,
// shadows and outlines along the cuts; without it the shape falls back to rounded corners.
// Nested chamfers are concentric: a cut inside a gap g is the outer cut − 0.59·g.

const GRAIN = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="140" height="140"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.95" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0.55 0"/></filter><rect width="140" height="140" filter="url(#n)"/></svg>`,
)}")`;

const SHAPE = `border-radius: var(--cut); corner-shape: bevel;`;

// The cuts are machined facets under a light from above: the two upper ones catch it, the two
// lower ones fall into shade, and pressing a part sinks its upper cuts out of the light.
const FACETS = `
  radial-gradient(circle at 0 0, rgb(255 255 255 / calc(0.55 + var(--cf-hv) * 0.45 - var(--cf-pr) * 0.4)), transparent calc(var(--cut) * 1.7)) border-box,
  radial-gradient(circle at 100% 0, rgb(255 255 255 / calc(0.55 + var(--cf-hv) * 0.45 - var(--cf-pr) * 0.4)), transparent calc(var(--cut) * 1.7)) border-box,
  radial-gradient(circle at 0 100%, var(--cf-facet-low), transparent calc(var(--cut) * 1.7)) border-box,
  radial-gradient(circle at 100% 100%, var(--cf-facet-low), transparent calc(var(--cut) * 1.7)) border-box`;

// A rim of brushed metal, brightest where the light lands on top. --cf-sheen turns it, so hover
// slides the highlights along the edge.
const METAL_RIM = `${FACETS},
  conic-gradient(from var(--cf-sheen), var(--cf-r-hi), var(--cf-r-mid) 14%, var(--cf-r-lo) 32%, var(--cf-r-mid) 50%, var(--cf-r-lo) 68%, var(--cf-r-mid) 86%, var(--cf-r-hi)) border-box`;

const METAL = `
  ${GRAIN} padding-box,
  radial-gradient(130% 95% at 18% -12%, var(--cf-m-light), transparent 62%) padding-box,
  linear-gradient(180deg, var(--cf-m-top), var(--cf-m-bot)) padding-box,
  ${METAL_RIM}`;

// Volt: black metal with colour caught in it. A cool light from the top left, the hue pooling up
// from the bottom right with a brighter streak inside it, a near-black body. The rim is silver
// that picks up the hue at the bottom. The hue comes from --cf-h-*, electric blue by default.
const VOLT = `
  ${GRAIN} padding-box,
  radial-gradient(75% 95% at 10% -15%, rgb(var(--cf-h-hi) / calc(0.3 + var(--cf-hv) * 0.14)), transparent 68%) padding-box,
  radial-gradient(38% 70% at 82% 112%, rgb(var(--cf-h-mid) / calc(0.55 + var(--cf-hv) * 0.25 + var(--cf-pr) * 0.2)), transparent 70%) padding-box,
  radial-gradient(110% 170% at 100% 130%, rgb(var(--cf-h-core) / calc(0.92 + var(--cf-hv) * 0.08)), transparent 68%) padding-box,
  radial-gradient(70% 110% at 25% 145%, rgb(var(--cf-h-deep) / 0.6), transparent 70%) padding-box,
  linear-gradient(180deg, var(--cf-body-top, #1b1e27), var(--cf-body-bot, #06070a)) padding-box,
  ${FACETS},
  conic-gradient(from var(--cf-sheen), rgb(255 255 255 / 0.8), rgb(var(--cf-h-hi) / 0.3) 14%, rgb(255 255 255 / 0.08) 32%, rgb(var(--cf-h-mid) / 0.55) 50%, rgb(255 255 255 / 0.08) 68%, rgb(var(--cf-h-hi) / 0.3) 86%, rgb(255 255 255 / 0.8)) border-box`;

// Secondary metal reflects the accent: on hover, blue light gathers along its bottom edge.
const METAL_BTN = `
  ${GRAIN} padding-box,
  radial-gradient(130% 95% at 18% -12%, var(--cf-m-light), transparent 62%) padding-box,
  linear-gradient(180deg, var(--cf-m-top), var(--cf-m-bot)) padding-box,
  radial-gradient(55% 45% at 50% 104%, rgb(var(--cf-h-mid) / calc(var(--cf-hv) * 0.75 + var(--cf-pr) * 0.2)), transparent 100%) border-box,
  ${METAL_RIM}`;

// Only the grain, always the top layer, blends; extra values past the last layer are ignored.
const BLEND = `background-blend-mode: soft-light${", normal".repeat(14)};`;

const DROP = `
  0 0 0 0.5px var(--cf-edge),
  0 1px 1px var(--cf-drop-near),
  0 calc(7px - var(--cf-pr) * 5px) calc(14px - var(--cf-pr) * 9px) -7px var(--cf-drop),
  inset 0 calc(var(--cf-pr) * 2px) calc(var(--cf-pr) * 5px) rgb(0 0 0 / calc(var(--cf-pr) * 0.2))`;

const WELL = `
  background: ${GRAIN} padding-box, linear-gradient(180deg, var(--cf-well), var(--cf-well-2)) padding-box;
  ${BLEND}
  border: 1px solid var(--cf-well-edge);
  box-shadow: inset 0 1px 2.5px var(--cf-well-shade), 0 1px 0 var(--cf-well-lip);`;

const FOCUS = `outline: 1.5px solid var(--cf-volt-ink); outline-offset: 2px;`;
const EASE = `cubic-bezier(0.22, 0.9, 0.24, 1)`;

export const CSS = `
@property --cf-hv { syntax: "<number>"; inherits: true; initial-value: 0; }
@property --cf-pr { syntax: "<number>"; inherits: true; initial-value: 0; }
@property --cf-sheen { syntax: "<angle>"; inherits: false; initial-value: 0deg; }

.cf {
  --cf-ink: light-dark(#0b0c0e, #f4f4f5);
  --cf-ink-2: light-dark(#53565e, #a6a9b1);
  --cf-ink-3: light-dark(#8a8d95, #6d7078);
  --cf-hair: light-dark(rgb(0 0 0 / 0.07), rgb(255 255 255 / 0.07));

  --cf-m-top: light-dark(#ffffff, #2a2b30);
  --cf-m-bot: light-dark(#eceef1, #18191c);
  --cf-m-light: light-dark(rgb(255 255 255 / 0.95), rgb(255 255 255 / 0.1));
  --cf-r-hi: light-dark(#ffffff, rgb(255 255 255 / 0.78));
  --cf-r-mid: light-dark(#d0d3d9, rgb(255 255 255 / 0.2));
  --cf-r-lo: light-dark(#a6abb3, rgb(255 255 255 / 0.06));
  --cf-edge: light-dark(rgb(16 18 24 / 0.12), rgb(0 0 0 / 0.7));
  --cf-drop-near: light-dark(rgb(16 18 24 / 0.08), rgb(0 0 0 / 0.5));
  --cf-drop: light-dark(rgb(16 18 24 / 0.2), rgb(0 0 0 / 0.75));

  --cf-well: light-dark(#e9ebee, #0d0e10);
  --cf-well-2: light-dark(#f3f4f6, #141518);
  --cf-well-edge: light-dark(rgb(0 0 0 / 0.07), rgb(255 255 255 / 0.05));
  --cf-well-shade: light-dark(rgb(0 0 0 / 0.12), rgb(0 0 0 / 0.65));
  --cf-well-lip: light-dark(rgb(255 255 255 / 1), rgb(255 255 255 / 0.05));

  --cf-facet-low: light-dark(rgb(16 18 24 / 0.3), rgb(0 0 0 / 0.7));

  --cf-h-hi: 170 196 255; --cf-h-mid: 120 170 255; --cf-h-core: 44 99 255; --cf-h-deep: 24 54 210;
  --cf-volt: #2c63ff;
  --cf-volt-ink: light-dark(#1f4fe0, #84a7ff);
  --cf-danger: light-dark(#d4283a, #ff6b78);
  --cf-danger-tint: light-dark(rgb(212 40 58 / 0.08), rgb(255 90 105 / 0.13));

  --cf-hl: light-dark(rgb(16 18 24 / 0.05), rgb(255 255 255 / 0.065));
  --cf-hl-press: light-dark(rgb(16 18 24 / 0.09), rgb(255 255 255 / 0.11));

  color: var(--cf-ink);
  -webkit-font-smoothing: antialiased;
}

:where(.cf-btn, .cf-trigger, .cf-item, .cf-sep, .cf-box, .cf-box-fill, .cf-switch, .cf-knob, .cf-seg, .cf-seg-item, .cf-seg-thumb, .cf-slider, .cf-slider-control, .cf-track, .cf-track-fill, .cf-thumb, .cf-row, .cf-item-check, .cf-item-icon, .cf-toolbar, .cf-tsep):where([data-slot]) { all: unset; }

.cf-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }

/* Buttons. 40px tall: cut 8. */
.cf-btn {
  --cut: 8px; ${SHAPE}
  --cf-sheen: -16deg;
  position: relative; box-sizing: border-box; border: 1px solid transparent;
  display: inline-flex; align-items: center; justify-content: center; gap: 8px;
  height: 40px; padding-inline: 14px 16px;
  font: inherit; font-size: 14px; font-weight: 500; letter-spacing: -0.012em; white-space: nowrap;
  cursor: pointer; user-select: none; -webkit-tap-highlight-color: transparent;
  scale: calc(1 - var(--cf-pr) * 0.035);
  box-shadow: ${DROP};
  transition: --cf-hv 180ms ease-out, --cf-pr 120ms ease-out, --cf-sheen 650ms ${EASE}, scale 160ms ${EASE}, color 160ms ease-out;
}
.cf-btn[data-icon] { width: 40px; padding: 0; }
.cf-btn:hover { --cf-hv: 1; --cf-sheen: 34deg; }
.cf-btn:active, .cf-btn[data-open] { --cf-pr: 1; }
.cf-btn:active { transition-duration: 180ms, 60ms, 650ms, 90ms, 160ms; }
.cf-btn:focus-visible { ${FOCUS} }
.cf-btn:disabled { opacity: 0.5; cursor: default; --cf-hv: 0; --cf-pr: 0; }
.cf-btn svg { flex-shrink: 0; }

.cf-metal { background: ${METAL_BTN}; ${BLEND} color: var(--cf-ink); }
.cf-metal > svg:first-child { color: var(--cf-volt-ink); }

.cf-volt {
  background: ${VOLT}; ${BLEND}
  color: #fff; text-shadow: 0 1px 1px rgb(0 0 0 / 0.45);
  --cf-edge: light-dark(rgb(0 2 12 / 0.4), rgb(0 0 0 / 0.75));
}
.cf-volt > svg { filter: drop-shadow(0 1px 1px rgb(0 0 0 / 0.4)); }
.cf-publish-icon { position: relative; display: grid; filter: drop-shadow(0 1px 1px rgb(0 0 0 / 0.4)); }
.cf-publish-icon > svg { grid-area: 1 / 1; transition: opacity 200ms ease-out, scale 260ms ${EASE}, translate 260ms ${EASE}; }
.cf-publish-icon > svg:last-child { opacity: 0; scale: 0.6; }
.cf-publish[data-state="busy"] .cf-publish-icon > svg:first-child { translate: 0 -2px; opacity: 0.55; }
.cf-publish[data-state="done"] .cf-publish-icon > svg:first-child { opacity: 0; scale: 0.6; }
.cf-publish[data-state="done"] .cf-publish-icon > svg:last-child { opacity: 1; scale: 1; }
.cf-publish[data-state="busy"] { cursor: progress; }

/* Toolbar tiles: flat ghosts in a metal bar. Pressed ones sink into a volt well. */
.cf-toolbar {
  --cut: 10px; ${SHAPE}
  --cf-sheen: -16deg;
  display: inline-flex; align-items: center; gap: 2px; padding: 4px; box-sizing: border-box; border: 1px solid transparent;
  background: ${METAL}; ${BLEND}
  box-shadow: ${DROP};
}
.cf-tile {
  --cut: 7px;
  width: 36px; height: 36px; background: transparent; box-shadow: none; border-color: transparent;
  color: var(--cf-ink-2);
  transition: background-color 140ms ease-out, color 140ms ease-out, scale 160ms ${EASE}, box-shadow 160ms ease-out;
}
.cf-tile:hover { background-color: var(--cf-hl); color: var(--cf-ink); }
.cf-tile:active { background-color: var(--cf-hl-press); }
.cf-tile[data-pressed] {
  background: ${VOLT}; ${BLEND}
  color: #fff;
  box-shadow: inset 0 1.5px 3px rgb(0 0 0 / 0.55), inset 0 -1px 0 rgb(160 190 255 / 0.35), 0 0 0 0.5px rgb(0 2 12 / 0.5);
}
.cf-tile[data-pressed] svg { filter: drop-shadow(0 1px 1px rgb(0 0 0 / 0.45)); }
.cf-tile[data-pressed]:active { scale: 0.94; }
.cf-tsep { width: 1px; height: 20px; margin-inline: 5px; background: repeating-linear-gradient(180deg, var(--cf-hair) 0 3px, transparent 3px 6px); background-color: transparent; }
.cf-toolbar .cf-tsep { background-image: repeating-linear-gradient(180deg, light-dark(rgb(0 0 0 / 0.18), rgb(255 255 255 / 0.2)) 0 3px, transparent 3px 6px); }

/* Tooltip: a small graphite chamfer, in both themes. */
.cf-tip {
  --cut: 6px; ${SHAPE}
  --cf-sheen: 0deg;
  margin: 0; box-sizing: border-box; border: 1px solid transparent;
  display: inline-flex; align-items: center; gap: 8px; max-width: 320px;
  padding: 6px 9px 6px 10px;
  font-family: inherit; font-size: 12.5px; font-weight: 500; letter-spacing: -0.005em; line-height: 16px; color: #f4f4f5;
  background:
    ${GRAIN} padding-box,
    radial-gradient(120% 120% at 15% -20%, rgb(255 255 255 / 0.1), transparent 60%) padding-box,
    linear-gradient(180deg, light-dark(#2b2c31, #393a40), light-dark(#17181b, #26272b)) padding-box,
    conic-gradient(from 0deg, rgb(255 255 255 / 0.42), rgb(255 255 255 / 0.1) 18%, rgb(255 255 255 / 0.04) 35%, rgb(255 255 255 / 0.12) 50%, rgb(255 255 255 / 0.04) 65%, rgb(255 255 255 / 0.1) 82%, rgb(255 255 255 / 0.42)) border-box;
  ${BLEND}
  box-shadow: 0 0 0 0.5px rgb(0 0 0 / 0.5), 0 6px 14px -6px rgb(0 0 0 / 0.45);
  transform-origin: var(--transform-origin);
  transition: opacity 140ms ease-out, scale 180ms ${EASE}, translate 180ms ${EASE};
  overflow-wrap: anywhere;
}
.cf-tip[data-starting-style] { opacity: 0; scale: 0.94; }
.cf-tip[data-side="top"][data-starting-style] { translate: 0 3px; }
.cf-tip[data-side="bottom"][data-starting-style] { translate: 0 -3px; }
.cf-tip[data-ending-style] { opacity: 0; transition-duration: 80ms; }
.cf-tip::before, .cf-tip::after { content: none !important; }
.cf-kbd {
  --cut: 3px; ${SHAPE}
  display: inline-flex; align-items: center; height: 18px; padding-inline: 5px; margin-inline-end: -3px;
  font-family: var(--font-mono, ui-monospace), ui-monospace, monospace; font-size: 11px; font-weight: 500; letter-spacing: 0.02em;
  color: rgb(255 255 255 / 0.72); background: rgb(255 255 255 / 0.08); box-shadow: inset 0 0 0 0.5px rgb(255 255 255 / 0.14);
}

/* Popups: a metal sheet, cut 11. Items sit 6px in, so their cut is 11 − 0.59·6 ≈ 7. */
.cf-pop {
  --cut: 11px; ${SHAPE}
  --cf-sheen: 0deg;
  margin: 0; box-sizing: border-box; border: 1px solid transparent; color: var(--cf-ink);
  font-family: inherit; font-size: 13.5px; letter-spacing: -0.01em;
  background:
    ${GRAIN} padding-box,
    radial-gradient(140% 60% at 15% -10%, var(--cf-m-light), transparent 60%) padding-box,
    linear-gradient(180deg, var(--cf-m-top), light-dark(#f6f7f9, #1c1d20)) padding-box,
    ${METAL_RIM};
  ${BLEND}
  box-shadow: 0 0 0 0.5px var(--cf-edge), 0 2px 4px var(--cf-drop-near), 0 18px 36px -12px var(--cf-drop);
  transform-origin: var(--transform-origin);
  transition: opacity 150ms ease-out, scale 200ms ${EASE}, translate 200ms ${EASE};
}
.cf-pop[data-starting-style] { opacity: 0; scale: 0.96; translate: 0 -4px; }
.cf-pop[data-side="top"][data-starting-style] { translate: 0 4px; }
.cf-pop[data-ending-style] { opacity: 0; scale: 0.98; transition-duration: 100ms; }
.cf-list { min-width: max(var(--anchor-width, 0px), 216px); max-width: 300px; max-height: min(var(--available-height, 340px), 340px); padding: 5px; overflow: auto; }

.cf-item {
  --cut: 7px; ${SHAPE}
  display: flex; align-items: center; gap: 10px; height: 34px; padding-inline: 8px 9px; box-sizing: border-box;
  cursor: default; user-select: none; color: var(--cf-ink); outline: none;
  transition: background-color 90ms ease-out, scale 140ms ${EASE};
}
.cf-item[data-highlighted] { background-color: var(--cf-hl); }
.cf-item:active { background-color: var(--cf-hl-press); scale: 0.985; }
.cf-item[data-disabled] { opacity: 0.45; }
.cf-item-icon { display: inline-flex; color: var(--cf-ink-3); transition: color 120ms ease-out; }
.cf-item[data-highlighted] .cf-item-icon { color: var(--cf-volt-ink); }
.cf-item-label { flex: 1; }
.cf-item [data-slot="menu-shortcut"] {
  --cut: 3px; ${SHAPE}
  margin-inline-start: auto; display: inline-flex; align-items: center; height: 18px; padding-inline: 5px;
  font: inherit; font-family: var(--font-mono, ui-monospace), ui-monospace, monospace; font-size: 10.5px; letter-spacing: 0.04em;
  color: var(--cf-ink-3); background: var(--cf-hl); box-shadow: inset 0 0 0 0.5px var(--cf-hair), inset 0 -1px 0 var(--cf-hair);
  transition: color 90ms ease-out, background-color 90ms ease-out;
}
.cf-item[data-highlighted] [data-slot="menu-shortcut"] { color: var(--cf-ink-2); background: var(--cf-hl-press); }
.cf-item[data-danger] { color: var(--cf-danger); }
.cf-item[data-danger] .cf-item-icon { color: currentColor; }
.cf-item[data-danger][data-highlighted] { background-color: var(--cf-danger-tint); }
.cf-item-name { flex: 1; }
.cf-item-check { display: inline-flex; color: var(--cf-volt-ink); margin-inline-start: 4px; }
.cf-item-check svg path { stroke-dasharray: 1; stroke-dashoffset: 0; }
.cf-item-check[data-starting-style] svg path { stroke-dashoffset: 1; }
.cf-sep { display: block; height: 1px; margin: 5px 9px; background: var(--cf-hair); }

/* Select trigger: a metal button that holds a file. */
.cf-trigger { width: 100%; justify-content: flex-start; gap: 10px; padding-inline: 8px 11px; }
.cf-trigger-name { flex: 1; text-align: start; }
.cf-chevron { color: var(--cf-ink-3); transition: rotate 260ms ${EASE}, color 160ms ease-out; }
.cf-trigger:hover .cf-chevron { color: var(--cf-ink-2); }
.cf-trigger[data-open] .cf-chevron { rotate: 180deg; color: var(--cf-volt-ink); }
.cf-trigger::after { content: none !important; }

/* Middle truncation. */
.cf-mid { position: relative; display: block; min-width: 0; overflow: hidden; white-space: pre; }

/* File icons: a black sheet with its top-right corner folded over, each kind in its own hue:
   PDFs red, Keynote yellow, archives green. Hovering the row lifts the sheet into the light. */
.cf-file {
  --cut: 6px;
  --cf-sheen: 0deg; --cf-hv: 0; --cf-pr: 0;
  position: relative; flex-shrink: 0; display: inline-grid; place-items: end center; box-sizing: border-box; border: 0.75px solid transparent;
  width: 21px; height: 26px; padding-bottom: 3.5px;
  border-radius: 2px var(--cut) 2px 2px; corner-shape: round bevel round round;
  font-family: var(--font-mono, ui-monospace), ui-monospace, monospace; font-size: 6px; font-weight: 600; letter-spacing: 0.04em; text-transform: uppercase;
  background: ${VOLT}; ${BLEND} color: rgb(255 255 255 / 0.92);
  box-shadow: 0 0 0 0.5px rgb(0 2 12 / 0.4), 0 1px 1.5px var(--cf-drop-near);
  --cf-body-top: #23262f; --cf-body-bot: rgb(var(--cf-h-deep));
  transition: --cf-hv 220ms ease-out;
}
.cf-file::before {
  content: ""; position: absolute; top: -0.75px; right: -0.75px; width: var(--cut); height: var(--cut);
  background: linear-gradient(225deg, transparent 50%, rgb(var(--cf-h-hi)) 50%);
  border-bottom-left-radius: 1.5px;
  filter: drop-shadow(-0.5px 0.5px 0.5px rgb(0 0 0 / 0.35));
}
.cf-file[data-kind="pdf"] { --cf-h-hi: 255 170 170; --cf-h-mid: 255 110 110; --cf-h-core: 226 38 52; --cf-h-deep: 140 10 28; }
.cf-file[data-kind="key"] { --cf-h-hi: 255 232 150; --cf-h-mid: 255 205 70; --cf-h-core: 232 165 0; --cf-h-deep: 150 92 0; }
.cf-file[data-kind="zip"] { --cf-h-hi: 170 245 195; --cf-h-mid: 90 225 140; --cf-h-core: 18 170 88; --cf-h-deep: 0 100 52; }
.cf-row:hover .cf-file, .cf-item[data-highlighted] .cf-file { --cf-hv: 1; }

/* File list. Rows are 52px; the hairline starts at the name, past the chip. */
.cf-files {
  --cut: 12px; ${SHAPE}
  --cf-sheen: 0deg; --cf-hv: 0; --cf-pr: 0;
  box-sizing: border-box; border: 1px solid transparent; padding: 5px; width: 100%;
  background:
    ${GRAIN} padding-box,
    radial-gradient(120% 50% at 15% -10%, var(--cf-m-light), transparent 60%) padding-box,
    linear-gradient(180deg, var(--cf-m-top), light-dark(#f7f8f9, #1b1c1f)) padding-box,
    ${METAL_RIM};
  ${BLEND}
  box-shadow: 0 0 0 0.5px var(--cf-edge), 0 1px 1px var(--cf-drop-near), 0 14px 30px -14px var(--cf-drop);
  list-style: none; margin: 0;
}
.cf-row {
  --cut: 8px; ${SHAPE}
  position: relative; display: flex; align-items: center; gap: 12px; width: 100%; height: 52px; padding-inline: 11px 12px; box-sizing: border-box;
  font-size: 14px; letter-spacing: -0.012em; cursor: default; outline: none;
  transition: background-color 120ms ease-out, scale 140ms ${EASE};
}
.cf-row:hover { background-color: var(--cf-hl); }
.cf-row:active { background-color: var(--cf-hl-press); scale: 0.99; }
.cf-row:focus-visible { box-shadow: inset 0 0 0 1.5px var(--cf-volt-ink); }
.cf-files li + li .cf-row::before {
  content: ""; position: absolute; top: 0; left: 45px; right: 12px; height: 1px; background: var(--cf-hair);
  transition: opacity 120ms ease-out;
}
.cf-files li:has(.cf-row:hover) + li .cf-row::before, .cf-files li + li .cf-row:hover::before { opacity: 0; }
.cf-row-name { flex: 1; }
.cf-row-date { flex-shrink: 0; color: var(--cf-ink-3); font-size: 13px; font-variant-numeric: tabular-nums; }

/* Fields */
.cf-field { display: inline-flex; align-items: center; gap: 10px; cursor: pointer; user-select: none; font-size: 14px; letter-spacing: -0.012em; }
.cf-label { color: var(--cf-ink); }

/* Checkbox: an 18px well, cut 4. Checked, a volt chip pours in and the tick draws. */
.cf-box {
  --cut: 4px; ${SHAPE}
  position: relative; flex-shrink: 0; width: 18px; height: 18px; box-sizing: border-box; cursor: pointer;
  ${WELL}
  transition: scale 160ms ${EASE}, border-color 140ms ease-out;
}
.cf-field:hover .cf-box { border-color: light-dark(rgb(0 0 0 / 0.16), rgb(255 255 255 / 0.12)); }
.cf-field:active .cf-box { scale: 0.88; }
.cf-box:focus-visible { ${FOCUS} }
.cf-box-fill {
  --cut: 4px; ${SHAPE}
  --cf-sheen: 0deg; --cf-hv: 0; --cf-pr: 0;
  position: absolute; inset: -1px; display: grid; place-items: center; box-sizing: border-box; border: 0.75px solid transparent;
  background: ${VOLT}; ${BLEND} color: #fff;
  box-shadow: 0 0 0 0.5px rgb(0 2 12 / 0.4), 0 1px 2px rgb(0 0 0 / 0.18);
  transition: opacity 140ms ease-out, scale 200ms ${EASE};
}
.cf-box-fill[data-unchecked] { opacity: 0; scale: 0.6; }
.cf-box-check { filter: drop-shadow(0 1px 0.5px rgb(0 0 0 / 0.45)); }
.cf-box-check path { stroke-dasharray: 1; stroke-dashoffset: 0; transition: stroke-dashoffset 220ms ${EASE} 50ms; }
.cf-box-fill[data-unchecked] .cf-box-check path { stroke-dashoffset: 1; transition-delay: 0ms; transition-duration: 80ms; }

/* Switch: a 44 × 24 well, cut 6. The knob sits 3px in, so cut 6 − 0.59·3 ≈ 4. */
.cf-switch {
  --cut: 6px; ${SHAPE}
  position: relative; isolation: isolate; flex-shrink: 0; width: 44px; height: 24px; box-sizing: border-box; cursor: pointer;
  ${WELL}
}
.cf-switch::before {
  content: ""; position: absolute; inset: -1px; z-index: -1; border: 1px solid transparent; box-sizing: border-box;
  --cut: 6px; ${SHAPE}
  --cf-sheen: 0deg; --cf-hv: 0; --cf-pr: 0;
  background: ${VOLT}; ${BLEND}
  box-shadow: inset 0 1.5px 3px rgb(0 0 0 / 0.5), 0 0 0 0.5px rgb(0 2 12 / 0.4);
  opacity: 0; transition: opacity 200ms ease-out;
}
.cf-switch[data-checked]::before { opacity: 1; }
.cf-switch:focus-visible { ${FOCUS} }
.cf-knob {
  --cut: 4px; ${SHAPE}
  --cf-sheen: -16deg;
  position: absolute; top: 2px; left: 2px; width: 18px; height: 18px; box-sizing: border-box; border: 1px solid transparent;
  background: ${METAL}; ${BLEND}
  --cf-m-top: light-dark(#ffffff, #f1f2f4); --cf-m-bot: light-dark(#eef0f3, #c9ccd2);
  --cf-r-hi: #ffffff; --cf-r-mid: light-dark(#d0d3d9, #b7bbc2); --cf-r-lo: light-dark(#a6abb3, #8c9098);
  box-shadow: 0 0 0 0.5px rgb(0 0 0 / 0.16), 0 1px 1px rgb(0 0 0 / 0.14), 0 3px 5px -2px rgb(0 0 0 / 0.25);
  transition: translate 300ms ${EASE}, width 180ms ${EASE}, --cf-sheen 500ms ${EASE};
}
.cf-knob[data-checked] { translate: 20px 0; --cf-sheen: 30deg; }
.cf-field:active .cf-knob { width: 22px; }
.cf-field:active .cf-knob[data-checked] { translate: 16px 0; }

/* Segmented: a well, cut 8, with a metal tile (cut 6) that slides. */
.cf-seg {
  --cut: 8px; ${SHAPE}
  position: relative; isolation: isolate; display: flex; padding: 3px; box-sizing: border-box; height: 38px;
  ${WELL}
}
.cf-seg-thumb {
  --cut: 6px; ${SHAPE}
  --cf-sheen: 0deg;
  position: absolute; z-index: -1; box-sizing: border-box; border: 1px solid transparent;
  top: var(--segmented-control-indicator-top); left: var(--segmented-control-indicator-left);
  width: var(--segmented-control-indicator-width); height: var(--segmented-control-indicator-height);
  background: ${METAL}; ${BLEND}
  box-shadow: 0 0 0 0.5px var(--cf-edge), 0 1px 1px var(--cf-drop-near), 0 3px 6px -3px var(--cf-drop);
  transition: left 320ms ${EASE}, width 320ms ${EASE}, scale 140ms ${EASE};
}
.cf-seg-thumb::after {
  content: ""; position: absolute; left: 50%; bottom: 3px; width: 12px; height: 2px; translate: -50% 0;
  background: linear-gradient(90deg, rgb(var(--cf-h-deep)), rgb(var(--cf-h-mid)));
  border-radius: 1px; box-shadow: 0 0.5px 0 rgb(255 255 255 / 0.6), inset 0 0.5px 0 rgb(0 0 0 / 0.25);
  transition: width 260ms ${EASE};
}
.cf-seg:has(.cf-seg-item[data-checked]:active) .cf-seg-thumb { scale: 0.96; }
.cf-seg:has(.cf-seg-item[data-checked]:active) .cf-seg-thumb::after { width: 18px; }
.cf-seg-item {
  flex: 1; display: grid; place-items: center; padding-inline: 14px; font-size: 13.5px; font-weight: 500; letter-spacing: -0.01em;
  color: var(--cf-ink-3); cursor: pointer; user-select: none; transition: color 160ms ease-out;
  --cut: 6px; ${SHAPE}
}
.cf-seg-item { transition: color 160ms ease-out, background-color 160ms ease-out; }
.cf-seg-item:not([data-checked]):hover { color: var(--cf-ink-2); background-color: var(--cf-hl); }
.cf-seg-item[data-checked] { color: var(--cf-ink); }
.cf-seg-item:focus-visible { ${FOCUS} outline-offset: 0; }

/* Slider: an 8px well. The thumb is a metal chamfer with a volt notch. */
.cf-slider-field { display: grid; gap: 10px; }
.cf-slider-head { display: flex; align-items: baseline; justify-content: space-between; font-size: 14px; letter-spacing: -0.012em; }
.cf-slider-value { color: var(--cf-ink-2); font-variant-numeric: tabular-nums; font-size: 13.5px; }
.cf-slider { display: block; width: 100%; }
.cf-slider-value { transition: color 160ms ease-out; }
.cf-slider-field:has([data-dragging]) .cf-slider-value { color: var(--cf-volt-ink); }
.cf-scale { display: flex; justify-content: space-between; height: 6px; margin-top: -13px; padding-inline: 1px; }
.cf-scale > i { width: 1px; height: 4px; background: var(--cf-ink-3); opacity: 0.45; transition: background-color 200ms ease-out, opacity 200ms ease-out; }
.cf-scale > i[data-major] { height: 6px; }
.cf-scale > i[data-on] { background: var(--cf-ink-2); opacity: 1; }
.cf-slider-control { display: flex; align-items: center; height: 26px; cursor: pointer; touch-action: none; }
.cf-track {
  --cut: 3px; ${SHAPE}
  position: relative; flex: 1; height: 8px; box-sizing: border-box;
  ${WELL}
}
.cf-track-fill {
  --cut: 3px; ${SHAPE}
  --cf-sheen: 0deg; --cf-hv: 0; --cf-pr: 0;
  position: absolute; top: -1px; bottom: -1px; left: -1px; box-sizing: border-box; border: 0.75px solid transparent;
  width: calc(var(--slider-indicator-size) + 1px);
  background:
    ${GRAIN},
    linear-gradient(180deg, rgb(170 196 255 / 0.35), transparent 60%),
    linear-gradient(90deg, #0a0c13, #172660 55%, var(--cf-volt));
  ${BLEND}
  box-shadow: inset 0 1px 1.5px rgb(0 0 0 / 0.35);
}
.cf-thumb {
  --cut: 5px; ${SHAPE}
  --cf-sheen: -16deg;
  position: absolute; top: 50%; left: var(--slider-thumb-position);
  width: 18px; height: 24px; box-sizing: border-box; border: 1px solid transparent; translate: -50% -50%;
  background: ${METAL}; ${BLEND}
  --cf-m-top: light-dark(#ffffff, #f1f2f4); --cf-m-bot: light-dark(#eef0f3, #c9ccd2);
  --cf-r-hi: #ffffff; --cf-r-mid: light-dark(#d0d3d9, #b7bbc2); --cf-r-lo: light-dark(#a6abb3, #8c9098);
  box-shadow: 0 0 0 0.5px rgb(0 0 0 / 0.16), 0 1px 1px rgb(0 0 0 / 0.14), 0 calc(4px - var(--cf-pr) * 2px) calc(8px - var(--cf-pr) * 4px) -3px rgb(0 0 0 / 0.3);
  cursor: grab; scale: calc(1 - var(--cf-pr) * 0.06);
  transition: scale 160ms ${EASE}, --cf-pr 120ms ease-out, --cf-sheen 500ms ${EASE};
}
.cf-thumb::after {
  content: ""; position: absolute; left: 50%; top: 50%; width: 2px; height: 8px; translate: -50% -50%;
  background: var(--cf-volt); border-radius: 1px; box-shadow: inset 0 1px 0 rgb(160 190 255 / 0.6);
  transition: height 160ms ${EASE};
}
.cf-slider-control:hover .cf-thumb { --cf-sheen: 30deg; }
.cf-thumb[data-dragging] { --cf-pr: 1; cursor: grabbing; }
.cf-thumb[data-dragging]::after { height: 10px; }
.cf-thumb:has(:focus-visible) { ${FOCUS} }

@media (prefers-reduced-motion: reduce) {
  .cf-pop[data-starting-style], .cf-tip[data-starting-style] { scale: 1; translate: 0 0; }
  .cf-knob, .cf-seg-thumb { transition-duration: 0ms; }
}
`;
