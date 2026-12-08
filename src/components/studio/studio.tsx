"use client";

import { Check, Copy, Dices, Lock, FileText, FolderOpen, Link2, RotateCcw } from "lucide-react";
import { useCallback, useEffect, useReducer, useRef, useState, useSyncExternalStore } from "react";
import { DEFAULTS, encode, FIELDS, isDefault, PRESETS, shuffle, studioPath, decode, type Config, type FieldKey, type PresetId } from "@/lib/studio/config";
import { GitHubStars, ThemeToggle } from "@/components/store/nav";
import { cn } from "@/lib/utils";
import { Canvas } from "./canvas";
import { GetCode, OpenPreset } from "./code";
import { IconRow, Row } from "./sidebar";

// The studio: pick a base preset, then change anything (the same picks for every preset)
// and watch a whole product's worth of components follow. The config lives in the URL as an
// eight-character code; Get Code turns it into a skill your agent installs.

type Sources = Record<PresetId, { md: string; others: string[] }>;
type History = { past: Config[]; present: Config; future: Config[] };
type Action = { type: "set"; next: Config } | { type: "undo" } | { type: "redo" };

function reduce(h: History, a: Action): History {
  switch (a.type) {
    case "set":
      return a.next === h.present || encode(a.next) === encode(h.present) ? h : { past: [...h.past.slice(-99), h.present], present: a.next, future: [] };
    case "undo":
      return h.past.length ? { past: h.past.slice(0, -1), present: h.past[h.past.length - 1], future: [h.present, ...h.future] } : h;
    case "redo":
      return h.future.length ? { past: [...h.past, h.present], present: h.future[0], future: h.future.slice(1) } : h;
  }
}

const ICON_BTN = "grid size-8 place-items-center rounded-[9px] text-(--ink3) transition-colors outline-none hover:bg-(--well) hover:text-(--ink) focus-visible:ring-2 focus-visible:ring-(--accent-ring)";
const noop = () => () => {};
const QUIET = "flex h-8 items-center gap-1.5 rounded-[9px] px-2 text-[12.5px] text-(--ink3) transition-colors outline-none hover:bg-(--well) hover:text-(--ink) focus-visible:ring-2 focus-visible:ring-(--accent-ring)";

/** "Style", "Style and Theme", "Style, Theme and Radius". */
const list = (names: string[]) => (names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`);
const labelOf = (k: FieldKey) => FIELDS.find((f) => f.key === k)!.label;
const shownLocks = (keys: Iterable<FieldKey>) => [...keys].filter((k) => k !== "iconStyle");

export function Studio({ preset, sources, stars }: { preset: PresetId; sources: Sources; stars: number | null }) {
  const [h, dispatch] = useReducer(reduce, DEFAULTS[preset], (present): History => ({ past: [], present, future: [] }));
  const config = h.present;
  const set = useCallback((next: Config) => dispatch({ type: "set", next }), []);
  const [locked, setLocked] = useState<Set<FieldKey>>(() => new Set(["preset"]));
  const [getting, setGetting] = useState(false);
  const [opening, setOpening] = useState(false);
  const [copied, setCopied] = useState(false);

  // A shared link opens its look. The URL is browser-only, so this runs after hydration.
  useEffect(() => {
    const t = new URLSearchParams(location.search).get("t");
    const c = t ? decode(t) : null;
    if (c) set(c);
  }, [set]);

  // The URL is the save file: the path names the preset, ?t= carries your picks.
  useEffect(() => {
    const next = studioPath(config);
    if (location.pathname + location.search !== next) window.history.replaceState(window.history.state, "", next);
    document.title = `${PRESETS[config.preset].label} · Studio · taste`;
  }, [config]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest("input, textarea, [contenteditable]")) return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        dispatch({ type: e.shiftKey ? "redo" : "undo" });
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);

  /** Picking a preset loads its shipped values, except the rows you locked, and says so. */
  const pick = (key: FieldKey, value: string) => {
    if (key !== "preset") return set({ ...config, [key]: value });
    const base = DEFAULTS[value as PresetId];
    const keep = [...locked].filter((k) => k !== "preset" && base[k] !== config[k]);
    const named = shownLocks(keep);
    set({ ...base, ...Object.fromEntries(keep.map((k) => [k, config[k]])) });
    if (named.length) say(`${PRESETS[value as PresetId].label} loaded. Kept your ${list(named.map(labelOf))}: ${named.length > 1 ? "they're" : "it's"} locked.`, keep);
  };
  const reroll = () => {
    set(shuffle(config, locked));
    if (locked.size) say(`Shuffled. ${list(shownLocks(locked).map(labelOf))} stayed put: locked.`, [...locked]);
  };
  const [toast, setToast] = useState<{ id: number; text: string; keys: FieldKey[] } | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const toastId = useRef(0);
  const say = (text: string, keys: FieldKey[]) => {
    clearTimeout(toastTimer.current);
    setToast({ id: ++toastId.current, text, keys });
    toastTimer.current = setTimeout(() => setToast(null), 4200);
  };
  useEffect(() => () => clearTimeout(toastTimer.current), []);
  const unlock = (keys: FieldKey[]) => {
    setLocked((l) => new Set([...l].filter((k) => !keys.includes(k))));
    setToast(null);
  };
  /** The icon row is the library and its style together, so they lock together. */
  const toggleLock = (key: FieldKey) =>
    setLocked((l) => {
      const n = new Set(l);
      const keys: FieldKey[] = key === "icons" ? ["icons", "iconStyle"] : [key];
      if (n.has(key)) keys.forEach((k) => n.delete(k));
      else keys.forEach((k) => n.add(k));
      return n;
    });

  // Only read when you copy or open Get Code, both after hydration.
  const origin = useSyncExternalStore(noop, () => location.origin, () => "");
  const code = encode(config);
  const link = `${origin}/studio/${config.preset}?t=${code}`;
  const command = `npx @kshv/taste add "${link}"`;
  const [shared, setShared] = useState(false);
  const copy = async (text: string, done: (v: boolean) => void) => {
    try {
      await navigator.clipboard.writeText(text);
      done(true);
      setTimeout(() => done(false), 1600);
    } catch {}
  };

  return (
    <div className="lg:grid lg:h-full lg:min-h-0 lg:grid-cols-[288px_minmax(0,1fr)]">
      <aside aria-label="Customise" className="flex flex-col border-(--hair) max-lg:border-b lg:min-h-0 lg:border-r">
        <div className="flex items-center gap-0.5 px-4 pt-4 pb-1">
          <h1 className="ft mr-auto truncate text-[17px] font-semibold tracking-[-0.02em] text-(--ink)">
            {isDefault(config) ? PRESETS[config.preset].label : `Your ${PRESETS[config.preset].label}`}
          </h1>
          {!isDefault(config) && (
            <button type="button" className={ICON_BTN} aria-label="Reset to the preset" title="Reset" onClick={() => set(DEFAULTS[config.preset])}>
              <RotateCcw size={15} />
            </button>
          )}
          <button type="button" className={ICON_BTN} aria-label="Shuffle" title="Shuffle the unlocked rows" onClick={reroll}>
            <Dices size={16} />
          </button>
        </div>
        <p className="px-4 pb-3 text-[13px] leading-[1.45] text-pretty text-(--ink3)">{PRESETS[config.preset].blurb}</p>

        <div className="grid content-start px-1.5 pb-3 max-lg:grid-cols-2 lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:[scrollbar-width:none] lg:[&::-webkit-scrollbar]:hidden">
          {FIELDS.map((f) =>
            f.key === "iconStyle" ? null : f.key === "icons" ? (
              <IconRow key={f.key} config={config} locked={locked.has("icons")} onPick={(icons, iconStyle) => set({ ...config, icons, iconStyle })} onLock={() => toggleLock("icons")} />
            ) : (
              <Row key={f.key} field={f} config={config} locked={locked.has(f.key)} onPick={(v) => pick(f.key, v)} onLock={() => toggleLock(f.key)} />
            ),
          )}
        </div>

        <div className="grid gap-2 border-t border-(--hair) p-3">
          <p className="px-1 text-[13px] font-medium text-(--ink)">Install your copy</p>
          <button
            type="button"
            onClick={() => copy(command, setCopied)}
            title={command}
            className="group flex h-10 min-w-0 items-center gap-2 rounded-[11px] bg-(--well) pr-1 pl-3 text-left shadow-[inset_0_0_0_1px_var(--hair)] transition-colors outline-none hover:shadow-[inset_0_0_0_1px_var(--ink4)] focus-visible:ring-2 focus-visible:ring-(--accent-ring)"
          >
            <code className="min-w-0 flex-1 truncate font-mono text-[12px] text-(--ink2)">
              <span className="text-(--ink4)">npx</span> @kshv/taste add {config.preset}
              {isDefault(config) ? "" : <span className="text-(--ink4)">?t={code}</span>}
            </code>
            <span className={cn("gbtn flex h-8 shrink-0 items-center gap-1.5 rounded-[8px] px-2.5 text-[12.5px] font-medium", copied && "!bg-(--good) !text-white")}>
              {copied ? <Check size={13} /> : <Copy size={13} />}
              {copied ? "Copied" : "Copy"}
            </span>
          </button>
          <p className="px-1 text-[12px] leading-[1.45] text-(--ink4)">Run it in your project. Your agent builds every screen in this look from then on.</p>
          <div className="-mx-0.5 flex flex-wrap items-center gap-0.5">
            <button type="button" className={QUIET} onClick={() => copy(link, setShared)}>
              {shared ? <Check size={13} /> : <Link2 size={13} />} {shared ? "Link copied" : "Share"}
            </button>
            <button type="button" className={QUIET} onClick={() => setGetting(true)}>
              <FileText size={13} /> Files
            </button>
            <button type="button" className={QUIET} onClick={() => setOpening(true)}>
              <FolderOpen size={13} /> Open code
            </button>
          </div>
        </div>
      </aside>

      <main className="relative min-w-0 max-lg:h-[78dvh] lg:h-full">
        <Canvas config={config} />
        <div className="absolute top-3 right-3 z-20 flex items-center gap-0.5 rounded-full bg-(--card) p-1 shadow-[0_0_0_1px_var(--hair),0_8px_24px_-12px_rgb(0_0_0/0.35)]">
          <GitHubStars stars={stars} />
          <ThemeToggle />
        </div>
        <div aria-live="polite" className="pointer-events-none absolute inset-x-0 bottom-5 z-20 flex justify-center px-4">
          {toast && (
            <div
              key={toast.id}
              role="status"
              className="pointer-events-auto flex max-w-[520px] animate-[toast-in_320ms_cubic-bezier(0.22,1,0.36,1)] items-center gap-3 rounded-[14px] bg-(--card) py-2 pr-2 pl-3.5 text-[13px] text-(--ink2) shadow-[0_0_0_1px_var(--hair),0_14px_36px_-12px_rgb(0_0_0/0.45)] motion-reduce:animate-none"
            >
              <Lock size={13} className="shrink-0 text-(--ink3)" />
              <span className="text-pretty">{toast.text}</span>
              <button type="button" onClick={() => unlock(toast.keys)} className="h-7 shrink-0 rounded-[8px] px-2.5 text-[12.5px] font-medium text-(--ink) transition-colors hover:bg-(--well)">
                Unlock
              </button>
            </div>
          )}
        </div>
      </main>

      <GetCode open={getting} onOpenChange={setGetting} config={config} link={link} api={`${origin}/api/t/${isDefault(config) ? config.preset : code}`} base={sources[config.preset].md} others={sources[config.preset].others} />
      <OpenPreset open={opening} onOpenChange={setOpening} onOpen={set} />
    </div>
  );
}
