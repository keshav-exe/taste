"use client";

import { Dialog, DialogBackdrop, DialogContent, DialogDescription, DialogTitle } from "@ui-sdk/react/dialog";
import { X } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
import { CopyButton } from "@/components/store/copy-command";
import { bySlug, type Slug } from "@/lib/catalogue";
import { REPO } from "@/lib/install";
import { decode, isPreset, PRESETS, resolve, type Config } from "@/lib/studio/config";
import { skillSlug, themeCss, withCopy } from "@/lib/studio/skill";
import { FileView } from "./file";

// Get Code: one command puts the preset, with your picks, where your agent reads it. The
// files it installs sit below, closed: you rarely need to read them, but you can.

const BACKDROP = "fixed inset-0 z-50 bg-[light-dark(rgb(0_0_0/0.24),rgb(0_0_0/0.56))] transition-opacity duration-200 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0";
const CONTENT =
  "fixed inset-0 z-50 m-auto h-fit max-h-[calc(100dvh-48px)] w-[min(640px,calc(100vw-24px))] overflow-y-auto rounded-[20px] bg-(--card) p-5 text-(--ink) shadow-[0_0_0_1px_var(--hair),0_24px_60px_-20px_rgb(0_0_0/0.4)] outline-none transition-[opacity,scale,translate] duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] data-[ending-style]:scale-[0.98] data-[ending-style]:opacity-0 data-[starting-style]:translate-y-1.5 data-[starting-style]:scale-[0.97] data-[starting-style]:opacity-0 [scrollbar-width:thin] sm:p-6";

function Shell({ open, onOpenChange, title, text, children }: { open: boolean; onOpenChange: (v: boolean) => void; title: string; text: string; children: ReactNode }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogBackdrop className={BACKDROP} />
      <DialogContent className={CONTENT}>
        <div className="flex items-start justify-between gap-4">
          <div className="grid gap-1">
            <DialogTitle className="m-0 text-[18px] font-semibold tracking-[-0.02em]">{title}</DialogTitle>
            <DialogDescription className="m-0 text-[14px] leading-[1.5] text-pretty text-(--ink3)">{text}</DialogDescription>
          </div>
          <button type="button" aria-label="Close" onClick={() => onOpenChange(false)} className="-mt-1 -mr-2 grid size-8 shrink-0 place-items-center rounded-[9px] text-(--ink3) transition-colors hover:bg-(--well) hover:text-(--ink)">
            <X size={16} />
          </button>
        </div>
        <div className="mt-5 grid gap-5 [&>*]:min-w-0">{children}</div>
      </DialogContent>
    </Dialog>
  );
}

function Command({ command }: { command: string }) {
  return (
    <div className="flex min-h-10 items-center gap-1 rounded-[12px] bg-(--well) pr-1 pl-3.5 shadow-[inset_0_0_0_1px_var(--hair)]">
      <code className="min-w-0 flex-1 overflow-x-auto py-2 font-mono text-[12px] whitespace-nowrap text-(--ink2) [scrollbar-width:none]">{command}</code>
      <CopyButton text={command} label="Copy command" />
    </div>
  );
}

const Label = ({ children }: { children: ReactNode }) => <span className="text-[13px] font-medium text-(--ink)">{children}</span>;

export function GetCode({ open, onOpenChange, config, link, api, base, others }: { open: boolean; onOpenChange: (v: boolean) => void; config: Config; link: string; api: string; base: string; others: string[] }) {
  const slug = skillSlug(config.preset) as Slug;
  const skill = bySlug(slug)!;
  const name = PRESETS[config.preset].label;
  const md = useMemo(() => withCopy(base, config, link), [base, config, link]);
  const css = useMemo(() => themeCss(config), [config]);
  const mark = useMemo((): [number, number] => {
    const lines = md.split("\n");
    const from = lines.indexOf("## Your copy");
    const to = lines.findIndex((l, i) => i > from && l.startsWith("## "));
    return [from, to < 0 ? lines.length : to];
  }, [md]);
  const dir = `.agents/skills/${slug}`;

  return (
    <Shell open={open} onOpenChange={onOpenChange} title={`Get ${name}`} text={`${name} with your picks, as a skill your agent reads. It builds every screen in this look.`}>
      <div className="grid gap-2 [&>*]:min-w-0">
        <Label>Add it to your agent</Label>
        <Command command={`npx @kshv/taste add "${link}"`} />
        <details className="text-[13px] text-(--ink3)">
          <summary className="cursor-pointer list-none py-1 transition-colors hover:text-(--ink) [&::-webkit-details-marker]:hidden">With the skills CLI instead</summary>
          <div className="mt-1.5 grid gap-1.5 [&>*]:min-w-0">
            <Command command={`npx skills add ${REPO} --skill ${slug}`} />
            <Command command={`curl -fsSL ${api}/SKILL.md -o ${dir}/SKILL.md`} />
            <Command command={`curl -fsSL ${api}/theme.css -o ${dir}/assets/theme.css`} />
            <p className="text-[12.5px] text-(--ink4)">The curl lines swap in your SKILL.md and add your theme.css. Point them at wherever the first command installed the skill.</p>
          </div>
        </details>
        <p className="text-[12.5px] leading-[1.5] text-(--ink4)">{skill.needs}</p>
      </div>

      <div className="grid gap-2">
        <Label>What it installs</Label>
        <FileView name="SKILL.md" text={md} mark={mark} note="your picks marked" />
        <FileView name="assets/theme.css" text={css} note="every value, light and dark" />
        {others.length > 0 && <p className="text-[12.5px] text-(--ink4)">And {others.length} more as they ship: {others.join(", ")}.</p>}
      </div>

      <div className="grid gap-2">
        <Label>Then ask for a screen</Label>
        <ul className="overflow-hidden rounded-[12px] shadow-[inset_0_0_0_1px_var(--hair)]">
          {skill.asks.map((a, i) => (
            <li key={a} className={`flex items-center gap-3 py-1 pr-1 pl-3.5 ${i ? "border-t border-(--hair)" : ""}`}>
              <span className="min-w-0 flex-1 text-[13.5px] text-(--ink2)">{a}</span>
              <CopyButton text={a} label="Copy prompt" />
            </li>
          ))}
        </ul>
      </div>
    </Shell>
  );
}

/** A code, a studio link, or a preset name, to a config. */
export function parsePreset(input: string): Config | null {
  const s = input.trim().replace(/^--preset\s+/, "");
  if (!s) return null;
  if (!/^https?:\/\//.test(s)) return resolve(isPreset(s.toLowerCase()) ? s.toLowerCase() : s);
  try {
    const url = new URL(s);
    const t = url.searchParams.get("t");
    if (t) return decode(t);
    const p = /\/studio\/([a-z]+)/.exec(url.pathname)?.[1];
    return p ? resolve(p) : null;
  } catch {
    return null;
  }
}

export function OpenPreset({ open, onOpenChange, onOpen }: { open: boolean; onOpenChange: (v: boolean) => void; onOpen: (c: Config) => void }) {
  const [text, setText] = useState("");
  const [bad, setBad] = useState(false);
  const submit = () => {
    const c = parsePreset(text);
    if (!c) return setBad(true);
    onOpen(c);
    setText("");
    onOpenChange(false);
  };
  return (
    <Shell open={open} onOpenChange={onOpenChange} title="Open a preset" text="Paste a preset code or a studio link someone shared.">
      <form
        className="grid gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <div className="flex gap-2">
          <input
            autoFocus
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setBad(false);
            }}
            aria-label="Preset code or link"
            aria-invalid={bad || undefined}
            placeholder="--preset b27GcrRo"
            spellCheck={false}
            className="h-10 min-w-0 flex-1 rounded-[11px] bg-(--well) px-3 font-mono text-[13px] text-(--ink) shadow-[inset_0_0_0_1px_var(--hair)] outline-none placeholder:text-(--ink4) focus:shadow-[inset_0_0_0_1px_var(--accent),0_0_0_3px_var(--accent-ring)] aria-invalid:shadow-[inset_0_0_0_1px_var(--bad)]"
          />
          <button type="submit" disabled={!text.trim()} className="gbtn h-10 shrink-0 rounded-[11px] px-4 text-[14px] font-medium">
            Open
          </button>
        </div>
        {bad && (
          <p role="alert" className="text-[13px] text-(--bad)">
            That isn&apos;t a preset code or a studio link.
          </p>
        )}
      </form>
    </Shell>
  );
}
