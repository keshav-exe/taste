"use client";

import { ArrowUp } from "lucide-react";
import type { ReactNode } from "react";
import { INSTALL } from "@/lib/install";
import { CopyButton } from "./copy-command";
import { TasteDemo } from "./taste-demo";

// Three cards, each with the thing you'd see at that step: the command, the prompt and what
// the agent reads, then the diff its review leaves. The full before-and-after plays below.

function Card({ n, title, body, children }: { n: string; title: string; body: string; children: ReactNode }) {
  return (
    <li className="shell flex flex-col rounded-ctl-20 p-1.5">
      <div className="panel relative h-44 overflow-hidden rounded-ctl-14 font-mono text-[12px] leading-[1.7]">{children}</div>
      <div className="px-3 pt-4 pb-3">
        <p className="flex items-baseline gap-2.5">
          <span className="font-mono text-[12px] text-(--ink4) tabular-nums">{n}</span>
          <span className="text-[15.5px] font-semibold tracking-[-0.015em] text-(--ink)">{title}</span>
        </p>
        <p className="mt-1.5 text-[14px] leading-[1.55] text-pretty text-(--ink3)">{body}</p>
      </div>
    </li>
  );
}

const ok = "text-(--good)";
const dim = "text-(--ink4)";

function InstallDetail() {
  return (
    <div className="flex h-full flex-col p-3">
      <div className="flex items-center gap-1 rounded-ctl-10 bg-(--well) py-1 pr-1 pl-3">
        <code className="min-w-0 flex-1 truncate text-(--ink)">{INSTALL}</code>
        <CopyButton text={INSTALL} label="Copy command" className="size-7" />
      </div>
      <div className="mt-3 px-1 text-(--ink3)">
        <p>
          <span className={ok}>◇</span> Found 5 skills
        </p>
        {["taste", "ink-taste", "dew-taste"].map((s) => (
          <p key={s}>
            <span className={dim}>│</span> <span className="text-(--vivid-blue)">●</span> <span className="text-(--ink2)">{s}</span>
          </p>
        ))}
        <p className={dim}>│ …</p>
      </div>
    </div>
  );
}

function PromptDetail() {
  return (
    <div className="flex h-full flex-col p-3">
      <div className="flex items-center gap-2 rounded-ctl-12 py-1.5 pr-1.5 pl-3 font-sans text-[13px] text-(--ink) shadow-[0_0_0_1px_var(--hair),0_1px_2px_rgb(0_0_0/0.04)]">
        <span className="min-w-0 flex-1 truncate">Add a billing page to settings</span>
        <span className="grid size-6 shrink-0 place-items-center rounded-full bg-(--ink) text-(--panel)">
          <ArrowUp size={13} strokeWidth={2.4} />
        </span>
      </div>
      <div className="mt-3 px-1 text-(--ink3)">
        <p>
          <span className={ok}>●</span> Read <span className="text-(--ink2)">taste/SKILL.md</span>
        </p>
        <p>
          <span className={ok}>●</span> Read <span className="text-(--ink2)">app/globals.css</span>
        </p>
        <p>
          <span className={ok}>●</span> Write <span className="text-(--ink2)">billing/page.tsx</span> <span className={ok}>+86</span>
        </p>
      </div>
    </div>
  );
}

const DIFF = [
  { t: "-", s: "<Badge>✨ Billing & Payments</Badge>" },
  { t: "-", s: "<h2 className=\"bg-clip-text\">" },
  { t: "+", s: "<h2>Billing</h2>" },
  { t: "-", s: "<Button>Upgrade Now 🚀</Button>" },
  { t: "+", s: "<Button>Update card</Button>" },
] as const;

function ReviewDetail() {
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-9 shrink-0 items-center justify-between border-b border-(--hair) px-3.5">
        <span className="text-(--ink2)">page.tsx</span>
        <span>
          <span className="text-(--bad)">−3</span> <span className="text-(--good)">+2</span>
        </span>
      </div>
      <div className="py-1.5">
        {DIFF.map((l, i) => (
          <p
            key={i}
            className={
              l.t === "-"
                ? "truncate bg-[light-dark(oklch(0.6_0.2_27/0.07),oklch(0.7_0.17_25/0.1))] px-3.5 text-(--ink3)"
                : "truncate bg-[light-dark(oklch(0.62_0.17_150/0.09),oklch(0.75_0.17_150/0.12))] px-3.5 text-(--ink)"
            }
          >
            <span className={l.t === "-" ? "text-(--bad)" : ok}>{l.t === "-" ? "−" : "+"}</span> {l.s}
          </p>
        ))}
      </div>
    </div>
  );
}

export function HowItWorks() {
  return (
    <>
      <ol className="grid gap-3 md:grid-cols-3">
        <Card n="01" title="Install" body="Add the skills with one command. They work with Claude Code, Codex, Cursor and any agent that reads SKILL.md.">
          <InstallDetail />
        </Card>
        <Card n="02" title="Prompt" body="Ask for a screen. The agent reads the skill, then your tokens, and builds with your fonts and icons.">
          <PromptDetail />
        </Card>
        <Card n="03" title="Review" body="Before handing over, the agent checks the work against the skill and fixes what fails.">
          <ReviewDetail />
        </Card>
      </ol>
      <div className="mt-16">
        <TasteDemo />
      </div>
    </>
  );
}
