// The part rules every look shares: how each ui-sdk part is built, read off the data-slot and
// state attributes it renders, with every value a --t-* token. look.ts sets the tokens and
// lays each preset's material over these, so the app's markup needs no classes.

// [selectors relative to the scope, declarations]. "&" is the scope element itself.
export type Rule = [string[], string];

export const RULES: Rule[] = [
  [["&"], "font-family: var(--t-font); font-size: var(--t-size); line-height: 1.5; color: var(--t-ink); -webkit-font-smoothing: antialiased; font-feature-settings: 'cv11', 'ss01';"],
  [["& :focus-visible"], "outline: 2px solid color-mix(in oklab, var(--t-accent) 50%, transparent); outline-offset: 2px;"],

  // Layout parts taste adds next to ui-sdk's: a card, its title and description, a figure.
  [['[data-slot="card"]'], "display: flex; flex-direction: column; gap: 14px; padding: var(--t-pad); border-radius: var(--t-radius); background: var(--t-surface-bg); box-shadow: var(--t-surface-shadow); backdrop-filter: var(--t-blur); -webkit-backdrop-filter: var(--t-blur); min-width: 0;"],
  [['[data-slot="card-title"]'], "margin: 0; font-size: calc(var(--t-size) * 1.15); line-height: 1.25; font-weight: var(--t-head-weight); letter-spacing: var(--t-tracking); text-wrap: balance;"],
  [['[data-slot="card-description"]', '[data-slot="caption"]'], "margin: 0; color: var(--t-muted); font-size: calc(var(--t-size) * 0.93); text-wrap: pretty;"],
  [['[data-slot="figure"]'], "font-size: calc(var(--t-size) * 2.25); line-height: 1.05; font-weight: var(--t-head-weight); letter-spacing: calc(var(--t-tracking) * 1.2); font-variant-numeric: tabular-nums;"],
  [['[data-slot="badge"]'], "display: inline-flex; align-items: center; gap: 4px; height: calc(var(--t-control) * 0.6); padding: 0 8px; border-radius: calc(var(--t-control) * 0.3 * var(--t-round)); background: var(--t-well); color: var(--t-ink); font-size: calc(var(--t-size) * 0.82); font-weight: 500; white-space: nowrap; font-variant-numeric: tabular-nums;"],
  [['[data-slot="badge"][data-tone="good"]'], "background: color-mix(in oklab, var(--t-good) 14%, transparent); color: var(--t-good);"],
  [['[data-slot="badge"][data-tone="bad"]'], "background: color-mix(in oklab, var(--t-bad) 14%, transparent); color: var(--t-bad);"],
  [['[data-slot="badge"][data-tone="accent"]'], "background: var(--t-accent); color: var(--t-on-accent);"],
  [['[data-slot="separator"]'], "flex: none; align-self: stretch; height: 1px; border: 0; margin: 0; background: var(--t-line);"],
  [['[data-slot="separator"][data-orientation="vertical"]'], "width: 1px; height: auto;"],
  [['[data-slot="kbd"]'], "display: inline-grid; place-items: center; min-width: 20px; height: 20px; padding: 0 5px; border-radius: 5px; background: var(--t-well); box-shadow: var(--t-field-edge); color: var(--t-muted); font-size: 11px; font-family: inherit;"],

  // Buttons. The default is secondary; data-variant picks primary, ghost or danger.
  [
    ['[data-slot="button"]', '[data-slot="menu-trigger"]', '[data-slot="popover-trigger"]', '[data-slot="calendar-previous"]', '[data-slot="calendar-next"]'],
    "all: unset; box-sizing: border-box; display: inline-flex; align-items: center; justify-content: center; gap: 8px; height: var(--t-control); padding: 0 calc(var(--t-control) * 0.42); border-radius: var(--t-ctl-radius); background: var(--t-ctl-bg); box-shadow: var(--t-ctl-shadow); color: var(--t-ink); font: inherit; font-weight: 500; white-space: nowrap; cursor: pointer; user-select: none; transition: background-color var(--t-dur-fast) var(--t-ease), box-shadow var(--t-dur-fast) var(--t-ease), scale var(--t-dur-fast) var(--t-ease), translate var(--t-dur-fast) var(--t-ease), opacity var(--t-dur-fast);",
  ],
  [['[data-slot="button"] svg', '[data-slot="menu-trigger"] svg', '[data-slot="toggle"] svg'], "width: 16px; height: 16px; flex: none;"],
  [['[data-slot="button"][data-variant="primary"]'], "background: var(--t-accent); color: var(--t-on-accent); box-shadow: var(--t-primary-shadow);"],
  [['[data-slot="button"][data-variant="ghost"]', '[data-slot="calendar-previous"]', '[data-slot="calendar-next"]'], "background: transparent; box-shadow: none;"],
  [['[data-slot="button"][data-variant="danger"]'], "color: var(--t-bad);"],
  [['[data-slot="button"][data-size="icon"]', '[data-slot="calendar-previous"]', '[data-slot="calendar-next"]'], "width: var(--t-control); padding: 0;"],
  [['[data-slot="button"][data-size="sm"]'], "height: calc(var(--t-control) * 0.8); padding: 0 calc(var(--t-control) * 0.32); font-size: calc(var(--t-size) * 0.93);"],
  [['[data-slot="button"][data-size="lg"]'], "height: calc(var(--t-control) * 1.18); padding: 0 calc(var(--t-control) * 0.55);"],
  [['[data-slot="button"][data-block]'], "display: flex; width: 100%;"],
  [
    ['[data-slot="button"]:active:not([data-disabled])', '[data-slot="menu-trigger"]:active', '[data-slot="toggle"]:active:not([data-disabled])'],
    "scale: var(--t-press-scale); translate: 0 var(--t-press-y);",
  ],
  [['[data-slot="button"][data-disabled]', '[data-slot="toggle"][data-disabled]'], "opacity: 0.5; cursor: not-allowed;"],

  // Fields.
  [['[data-slot="field"]'], "display: grid; gap: 6px; min-width: 0;"],
  [['[data-slot="field-label"]', '[data-slot="label"]', '[data-slot="select-label"]'], "font-weight: 500; font-size: calc(var(--t-size) * 0.93);"],
  [['[data-slot="field-description"]'], "color: var(--t-muted); font-size: calc(var(--t-size) * 0.86);"],
  [['[data-slot="field-error"]'], "color: var(--t-bad); font-size: calc(var(--t-size) * 0.86);"],
  [
    ['[data-slot="input"]', '[data-slot="textarea"]', '[data-slot="select-trigger"]'],
    "all: unset; box-sizing: border-box; width: 100%; min-width: 0; height: var(--t-control); padding: 0 12px; border-radius: var(--t-ctl-radius); background: var(--t-surface); box-shadow: var(--t-field-edge); color: var(--t-ink); font: inherit; transition: box-shadow var(--t-dur-fast) var(--t-ease);",
  ],
  [['[data-slot="textarea"]'], "height: auto; min-height: calc(var(--t-control) * 2.2); padding: 9px 12px; resize: vertical; white-space: pre-wrap;"],
  [['[data-slot="input"]::placeholder', '[data-slot="textarea"]::placeholder'], "color: var(--t-muted); opacity: 1;"],
  [
    ['[data-slot="input"]:focus', '[data-slot="textarea"]:focus', '[data-slot="select-trigger"]:focus-visible', '[data-slot="select-trigger"][data-open]'],
    "outline: none; box-shadow: inset 0 0 0 1px var(--t-accent), 0 0 0 3px color-mix(in oklab, var(--t-accent) 18%, transparent);",
  ],
  [['[data-slot="input"][data-invalid]', '[data-slot="textarea"][data-invalid]'], "box-shadow: inset 0 0 0 1px var(--t-bad), 0 0 0 3px color-mix(in oklab, var(--t-bad) 16%, transparent);"],
  [['[data-slot="select-trigger"]'], "display: flex; align-items: center; justify-content: space-between; gap: 8px; cursor: pointer;"],
  [['[data-slot="select-trigger"][data-placeholder]'], "color: var(--t-muted);"],
  [['[data-slot="select-trigger"] svg'], "width: 16px; height: 16px; color: var(--t-muted); flex: none;"],

  // Checkbox, radio, switch.
  [
    ['[data-slot="checkbox"]', '[data-slot="radio"]'],
    "all: unset; box-sizing: border-box; flex: none; display: inline-grid; place-items: center; width: 18px; height: 18px; border-radius: max(4px, calc(var(--t-ctl-radius) * 0.4)); background: var(--t-surface); box-shadow: inset 0 0 0 1.5px color-mix(in oklab, var(--t-muted) 60%, var(--t-line)); color: var(--t-on-accent); cursor: pointer; transition: background-color var(--t-dur-fast) var(--t-ease), box-shadow var(--t-dur-fast) var(--t-ease);",
  ],
  [['[data-slot="radio"]'], "border-radius: 50%;"],
  [['[data-slot="checkbox"][data-checked]', '[data-slot="checkbox"][data-indeterminate]', '[data-slot="radio"][data-checked]'], "background: var(--t-accent); box-shadow: inset 0 0 0 1px var(--t-accent);"],
  [['[data-slot="checkbox-indicator"]', '[data-slot="radio-indicator"]'], "display: grid; place-items: center; transition: opacity var(--t-dur-fast) var(--t-ease), scale var(--t-dur) var(--t-ease);"],
  [['[data-slot="checkbox-indicator"] svg'], "width: 12px; height: 12px;"],
  [['[data-slot="radio-indicator"]'], "width: 6px; height: 6px; border-radius: 50%; background: var(--t-on-accent);"],
  [
    ['[data-slot="checkbox-indicator"][data-starting-style]', '[data-slot="checkbox-indicator"][data-ending-style]', '[data-slot="radio-indicator"][data-starting-style]', '[data-slot="radio-indicator"][data-ending-style]'],
    "opacity: 0; scale: 0.5;",
  ],
  [
    ['[data-slot="switch"]'],
    "all: unset; box-sizing: border-box; flex: none; position: relative; display: inline-flex; align-items: center; width: calc(var(--t-control) * 0.6 + 14px); height: calc(var(--t-control) * 0.6); padding: 2px; border-radius: calc(var(--t-control) * 0.3 * var(--t-round)); background: color-mix(in oklab, var(--t-muted) 28%, var(--t-well)); box-shadow: inset 0 0 0 1px var(--t-line); cursor: pointer; transition: background-color var(--t-dur) var(--t-ease);",
  ],
  [['[data-slot="switch"][data-checked]'], "background: var(--t-accent); box-shadow: inset 0 0 0 1px var(--t-accent);"],
  [
    ['[data-slot="switch-thumb"]'],
    "display: block; width: calc(var(--t-control) * 0.6 - 4px); height: calc(var(--t-control) * 0.6 - 4px); border-radius: calc((var(--t-control) * 0.3 - 2px) * var(--t-round)); background: light-dark(#fff, color-mix(in oklab, var(--t-ink) 82%, var(--t-surface))); box-shadow: 0 1px 2px rgb(0 0 0 / 0.2), 0 0 0 0.5px rgb(0 0 0 / 0.06); transition: translate var(--t-dur) var(--t-ease), background-color var(--t-dur) var(--t-ease);",
  ],
  [['[data-slot="switch-thumb"][data-checked]'], "translate: 14px 0; background: var(--t-on-accent);"],

  // Slider, progress, meter.
  [['[data-slot="slider"]'], "display: grid; gap: 8px; min-width: 0;"],
  [['[data-slot="slider-control"]'], "position: relative; display: flex; align-items: center; height: calc(var(--t-control) * 0.6); touch-action: none; cursor: pointer;"],
  [['[data-slot="slider-track"]', '[data-slot="progress-track"]', '[data-slot="meter-track"]'], "position: relative; width: 100%; height: 6px; border-radius: calc(3px * var(--t-round)); background: var(--t-well); box-shadow: inset 0 0 0 1px var(--t-line);"],
  [['[data-slot="progress-track"]', '[data-slot="meter-track"]'], "overflow: hidden;"],
  [['[data-slot="slider-indicator"]', '[data-slot="progress-indicator"]', '[data-slot="meter-indicator"]'], "height: 100%; border-radius: inherit; background: var(--t-accent);"],
  [['[data-slot="progress-indicator"]', '[data-slot="meter-indicator"]'], "transition: width var(--t-dur-slow) var(--t-ease);"],
  [
    ['[data-slot="slider-thumb"]'],
    "top: 50%; width: 18px; height: 18px; translate: -50% -50%; border-radius: calc(9px * var(--t-round)); background: light-dark(#fff, color-mix(in oklab, var(--t-ink) 88%, var(--t-surface))); box-shadow: 0 0 0 1px var(--t-line), 0 1px 3px rgb(0 0 0 / 0.18); transition: scale var(--t-dur-fast) var(--t-ease);",
  ],
  [['[data-slot="slider-thumb"][data-dragging]'], "scale: 1.12;"],
  [['[data-slot="slider-value"]', '[data-slot="progress-value"]', '[data-slot="meter-value"]'], "color: var(--t-muted); font-size: calc(var(--t-size) * 0.86); font-variant-numeric: tabular-nums;"],
  [['[data-slot="progress"]', '[data-slot="meter"]'], "display: grid; grid-template-columns: 1fr auto; gap: 8px; align-items: baseline;"],
  [['[data-slot="progress-track"]', '[data-slot="meter-track"]'], "grid-column: 1 / -1;"],
  [['[data-slot="progress-label"]', '[data-slot="meter-label"]'], "font-weight: 500; font-size: calc(var(--t-size) * 0.93);"],

  // Tabs and segmented controls: a well with a raised thumb that slides to the choice.
  [
    ['[data-slot="tabs-list"]', '[data-slot="segmented-control"]'],
    "position: relative; isolation: isolate; display: inline-flex; gap: 2px; padding: 3px; border-radius: calc(var(--t-ctl-radius) + 3px); background: var(--t-well); box-shadow: inset 0 0 0 1px var(--t-line);",
  ],
  [
    ['[data-slot="tabs-tab"]', '[data-slot="segmented-control-item"]'],
    "all: unset; box-sizing: border-box; position: relative; z-index: 1; display: inline-flex; flex: 1; align-items: center; justify-content: center; gap: 6px; height: calc(var(--t-control) - 6px); padding: 0 12px; border-radius: var(--t-ctl-radius); color: var(--t-muted); font: inherit; font-weight: 500; font-size: calc(var(--t-size) * 0.93); white-space: nowrap; cursor: pointer; transition: color var(--t-dur-fast) var(--t-ease);",
  ],
  [['[data-slot="tabs-tab"][data-selected]', '[data-slot="segmented-control-item"][data-checked]'], "color: var(--t-ink);"],
  [['[data-slot="tabs-tab"]:hover', '[data-slot="segmented-control-item"]:hover'], "color: var(--t-ink);"],
  [
    ['[data-slot="tabs-indicator"]'],
    "position: absolute; z-index: 0; left: var(--active-tab-left); top: var(--active-tab-top); width: var(--active-tab-width); height: var(--active-tab-height); border-radius: var(--t-ctl-radius); background: var(--t-surface); box-shadow: var(--t-raised-shadow); transition: left var(--t-dur) var(--t-ease), width var(--t-dur) var(--t-ease);",
  ],
  [
    ['[data-slot="segmented-control-indicator"]'],
    "position: absolute; z-index: 0; left: var(--segmented-control-indicator-left); top: var(--segmented-control-indicator-top); width: var(--segmented-control-indicator-width); height: var(--segmented-control-indicator-height); border-radius: var(--t-ctl-radius); background: var(--t-surface); box-shadow: var(--t-raised-shadow); transition: left var(--t-dur) var(--t-ease), width var(--t-dur) var(--t-ease);",
  ],
  [['[data-slot="tabs-panel"]'], "outline: none; transition: opacity var(--t-dur) var(--t-ease);"],
  [['[data-slot="tabs-panel"][data-starting-style]'], "opacity: 0;"],

  // Toggles.
  [['[data-slot="toggle-group"]'], "display: inline-flex; gap: 2px; padding: 3px; border-radius: calc(var(--t-ctl-radius) + 3px); background: var(--t-surface-bg); box-shadow: var(--t-surface-shadow);"],
  [
    ['[data-slot="toggle"]'],
    "all: unset; box-sizing: border-box; display: inline-grid; place-items: center; width: calc(var(--t-control) - 6px); height: calc(var(--t-control) - 6px); border-radius: var(--t-ctl-radius); color: var(--t-muted); cursor: pointer; transition: background-color var(--t-dur-fast) var(--t-ease), color var(--t-dur-fast) var(--t-ease), scale var(--t-dur-fast) var(--t-ease), translate var(--t-dur-fast) var(--t-ease);",
  ],
  [['[data-slot="toggle"]:hover'], "color: var(--t-ink);"],
  [['[data-slot="toggle"][data-pressed]'], "background: var(--t-well); color: var(--t-ink); box-shadow: inset 0 0 0 1px var(--t-line);"],

  // Popups: menus, selects, popovers, tooltips. They open from where you pointed.
  [
    ['[data-slot="menu-content"]', '[data-slot="select-content"]', '[data-slot="popover-content"]'],
    "box-sizing: border-box; min-width: max(180px, var(--anchor-width)); max-height: var(--available-height); overflow: auto; margin: 0; padding: 4px; border: 0; border-radius: min(var(--t-radius), calc(var(--t-ctl-radius) + 6px)); background: var(--t-popup-bg); box-shadow: var(--t-popup-shadow); backdrop-filter: var(--t-blur); -webkit-backdrop-filter: var(--t-blur); color: var(--t-ink); font: inherit; outline: none; transform-origin: var(--transform-origin); transition: opacity var(--t-dur) var(--t-ease), scale var(--t-dur) var(--t-ease);",
  ],
  [['[data-slot="popover-content"]'], "padding: var(--t-pad); max-width: 320px;"],
  [
    ['[data-slot="menu-content"][data-starting-style]', '[data-slot="menu-content"][data-ending-style]', '[data-slot="select-content"][data-starting-style]', '[data-slot="select-content"][data-ending-style]', '[data-slot="popover-content"][data-starting-style]', '[data-slot="popover-content"][data-ending-style]'],
    "opacity: 0; scale: 0.96;",
  ],
  [
    ['[data-slot="menu-item"]', '[data-slot="menu-checkbox-item"]', '[data-slot="menu-radio-item"]', '[data-slot="select-item"]'],
    "display: flex; align-items: center; gap: 8px; height: calc(var(--t-control) * 0.88); padding: 0 10px; border-radius: max(2px, calc(min(var(--t-radius), calc(var(--t-ctl-radius) + 6px)) - 4px)); font-size: calc(var(--t-size) * 0.95); cursor: default; outline: none; user-select: none;",
  ],
  [['[data-slot="menu-item"] svg', '[data-slot="select-item"] svg'], "width: 15px; height: 15px; color: var(--t-muted); flex: none;"],
  [
    ['[data-slot="menu-item"][data-highlighted]', '[data-slot="menu-checkbox-item"][data-highlighted]', '[data-slot="menu-radio-item"][data-highlighted]', '[data-slot="select-item"][data-highlighted]'],
    "background: var(--t-well);",
  ],
  [['[data-slot="menu-item"][data-variant="danger"]', '[data-slot="menu-item"][data-variant="danger"] svg'], "color: var(--t-bad);"],
  [['[data-slot="menu-item"][data-disabled]', '[data-slot="select-item"][data-disabled]'], "opacity: 0.45;"],
  [['[data-slot="select-item-indicator"]', '[data-slot="menu-item-indicator"]'], "margin-left: auto; color: var(--t-accent); display: inline-grid;"],
  [
    ['[data-slot="tooltip-content"]'],
    "margin: 0; padding: 5px 8px; border: 0; border-radius: max(4px, calc(var(--t-ctl-radius) * 0.7)); background: var(--t-ink); color: var(--t-canvas); font: inherit; font-size: calc(var(--t-size) * 0.85); font-weight: 500; box-shadow: 0 4px 12px -4px rgb(0 0 0 / 0.3); transform-origin: var(--transform-origin); transition: opacity var(--t-dur-fast) var(--t-ease), scale var(--t-dur-fast) var(--t-ease);",
  ],
  [['[data-slot="tooltip-content"][data-starting-style]', '[data-slot="tooltip-content"][data-ending-style]'], "opacity: 0; scale: 0.94;"],
  [['[data-slot="tooltip-content"][data-instant]'], "transition: none;"],

  // Dialogs.
  [['[data-slot="dialog-backdrop"]'], "position: fixed; inset: 0; background: light-dark(rgb(0 0 0 / 0.24), rgb(0 0 0 / 0.56)); transition: opacity var(--t-dur) var(--t-ease);"],
  [['[data-slot="dialog-backdrop"][data-starting-style]', '[data-slot="dialog-backdrop"][data-ending-style]'], "opacity: 0;"],
  [
    ['[data-slot="dialog-content"]'],
    "box-sizing: border-box; position: fixed; inset: 0; width: min(560px, calc(100vw - 32px)); height: fit-content; max-height: calc(100dvh - 64px); overflow: auto; margin: auto; padding: var(--t-pad); border: 0; border-radius: var(--t-radius); background: var(--t-surface); box-shadow: var(--t-popup-shadow); color: var(--t-ink); font: inherit; outline: none; transition: opacity var(--t-dur) var(--t-ease), scale var(--t-dur) var(--t-ease), translate var(--t-dur) var(--t-ease);",
  ],
  [['[data-slot="dialog-content"][data-starting-style]', '[data-slot="dialog-content"][data-ending-style]'], "opacity: 0; scale: 0.97; translate: 0 6px;"],
  [['[data-slot="dialog-title"]'], "margin: 0; font-size: calc(var(--t-size) * 1.15); font-weight: var(--t-head-weight); letter-spacing: var(--t-tracking);"],
  [['[data-slot="dialog-description"]'], "margin: 4px 0 0; color: var(--t-muted);"],

  // Calendar.
  [['[data-slot="calendar"]'], "display: grid; grid-template-columns: auto 1fr auto; align-items: center; row-gap: 8px; width: max-content; max-width: 100%;"],
  [['[data-slot="calendar-heading"]'], "margin: 0; text-align: center; font-size: var(--t-size); font-weight: var(--t-head-weight); letter-spacing: var(--t-tracking);"],
  [['[data-slot="calendar-grid"]'], "grid-column: 1 / -1; border-collapse: separate; border-spacing: 0 2px;"],
  [['[data-slot="calendar-weekday"]'], "height: 28px; padding: 0; color: var(--t-muted); font-size: calc(var(--t-size) * 0.82); font-weight: 500;"],
  [
    ['[data-slot="calendar-day"]'],
    "box-sizing: border-box; width: calc(var(--t-control) * 0.95); height: calc(var(--t-control) * 0.95); padding: 0; text-align: center; vertical-align: middle; border-radius: var(--t-ctl-radius); outline-offset: -2px; font-variant-numeric: tabular-nums; cursor: pointer; transition: background-color var(--t-dur-fast) var(--t-ease), color var(--t-dur-fast) var(--t-ease);",
  ],
  [['[data-slot="calendar-day"]:hover'], "background: var(--t-well);"],
  [['[data-slot="calendar-day"][data-outside]'], "color: var(--t-muted); opacity: 0.55;"],
  [['[data-slot="calendar-day"][data-today]'], "box-shadow: inset 0 0 0 1px var(--t-line); font-weight: 600;"],
  [['[data-slot="calendar-day"][data-unavailable]'], "color: var(--t-muted); text-decoration: line-through;"],
  [['[data-slot="calendar-day"][data-range-middle]', '[data-slot="calendar-day"][data-preview]'], "border-radius: 0; background: color-mix(in oklab, var(--t-accent) 12%, transparent); color: var(--t-ink);"],
  [['[data-slot="calendar-day"][data-selected]:not([data-range-middle])'], "background: var(--t-accent); color: var(--t-on-accent);"],
  [['[data-slot="calendar-day"][data-range-start]:not([data-range-end])'], "border-start-end-radius: 0; border-end-end-radius: 0;"],
  [['[data-slot="calendar-day"][data-range-end]:not([data-range-start])'], "border-start-start-radius: 0; border-end-start-radius: 0;"],

  // Avatars and tables.
  [
    ['[data-slot="avatar"]'],
    "flex: none; display: inline-grid; place-items: center; width: var(--t-control); height: var(--t-control); overflow: hidden; border-radius: calc(var(--t-control) * 0.5 * var(--t-round)); background: var(--t-well); box-shadow: inset 0 0 0 1px var(--t-line); color: var(--t-muted); font-weight: 600; font-size: calc(var(--t-size) * 0.86);",
  ],
  [['[data-slot="avatar-image"]'], "width: 100%; height: 100%; object-fit: cover;"],
  [['[data-slot="table"]'], "width: 100%; border-collapse: collapse; font-variant-numeric: tabular-nums;"],
  [['[data-slot="table"] th'], "height: calc(var(--t-control) * 0.9); padding: 0 8px; text-align: start; color: var(--t-muted); font-weight: 500; font-size: calc(var(--t-size) * 0.86); border-bottom: 1px solid var(--t-line);"],
  [['[data-slot="table"] td'], "height: calc(var(--t-control) * 1.2); padding: 0 8px; border-bottom: 1px solid var(--t-line);"],
  [['[data-slot="table"] tr:last-child td'], "border-bottom: 0;"],
  [['[data-slot="table"] th:first-child', '[data-slot="table"] td:first-child'], "padding-inline-start: 0;"],
  [['[data-slot="table"] th:last-child', '[data-slot="table"] td:last-child'], "padding-inline-end: 0;"],
];

export const HOVER: Rule[] = [
  [['[data-slot="button"]:hover:not([data-disabled])', '[data-slot="menu-trigger"]:hover'], "background: var(--t-well);"],
  [['[data-slot="button"][data-variant="primary"]:hover:not([data-disabled])'], "background: color-mix(in oklab, var(--t-accent) 88%, var(--t-on-accent));"],
  [['[data-slot="calendar-previous"]:hover', '[data-slot="calendar-next"]:hover'], "background: var(--t-well);"],
];

/** Rules under a scope selector; "&" is the scope element. */
export function scoped(rules: Rule[], scope: string): string {
  const sel = (rel: string) => (rel === "&" ? scope : rel.startsWith("& ") ? `${scope} ${rel.slice(2)}` : `${scope} ${rel}`);
  return rules.map(([sels, body]) => `${sels.map(sel).join(",\n")} {\n  ${body.split("; ").join(";\n  ").replace(/;?$/, ";")}\n}`).join("\n\n");
}
