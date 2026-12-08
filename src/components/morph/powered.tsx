"use client";

import { Flow } from "@/components/flow";
import { SegmentedControl, SegmentedControlIndicator, SegmentedControlItem } from "@ui-sdk/react/segmented-control";
import { Switch, SwitchThumb } from "@ui-sdk/react/switch";
import { ArrowRight, Boxes, Code2, Layers, ShieldCheck, Sparkles, Zap } from "lucide-react";
import { IconChevronRightFillDuo18, IconNodesFillDuo18 } from "nucleo-ui-essential-fill-duo-18";
import { useState } from "react";
import { HUE } from "./cells";
import { STEP, Slop, Taste, useNarrow } from "./parts";

// Powered by ui-sdk. ui-sdk ships the behaviour (keyboard, focus, ARIA, forms) and no
// styles at all, which is exactly the moment an agent falls back to its defaults. The
// taste side shows that moment: the same two live ui-sdk controls, sharing one state,
// styled the way an agent does out of the box and the way the skill tells it to.

const PLANS = [
  { id: "monthly", label: "Monthly", price: 12 },
  { id: "yearly", label: "Yearly", price: 10 },
] as const;
type Plan = (typeof PLANS)[number]["id"];

export function PoweredBy() {
  const narrow = useNarrow();
  const [plan, setPlan] = useState<Plan>("yearly");
  const [receipts, setReceipts] = useState(true);
  const price = PLANS.find((p) => p.id === plan)!.price;

  return (
    <>
      <Slop step={STEP.eyebrow} era="y24" className="sf text-center">
        <div className="text-[12px] font-bold tracking-[0.18em] text-(--s-indigo) uppercase">Powered By</div>
        <p className="sh mt-3 leading-[1.15] text-(--ink)" style={{ fontSize: narrow ? 26 : 32 }}>
          Built With Cutting‑Edge Technology 🚀
        </p>
        <p className="sl mx-auto mt-2 max-w-[600px] text-(--s-gray)" style={{ fontSize: narrow ? 14 : 15 }}>
          The most powerful stack in the industry — so you can focus on what matters most.
        </p>
        <div className={`mx-auto mt-8 flex flex-wrap justify-center gap-3 ${narrow ? "max-w-[336px]" : ""}`}>
          {[
            { label: "React", Icon: Code2 },
            { label: "ui-sdk", Icon: Layers },
            { label: "Tailwind", Icon: Zap },
            { label: "AI Agents", Icon: Sparkles },
          ].map(({ label, Icon }) => (
            <span key={label} className="flex h-11 items-center gap-2 rounded-2xl bg-(--card) px-4 text-[14px] font-semibold text-(--ink) shadow-[0_0_0_1px_var(--s-border),0_8px_20px_-10px_rgb(79_70_229/0.35)]">
              <span className="grid size-6 place-items-center rounded-lg text-white" style={{ background: "var(--s-grad)" }}>
                <Icon size={13} />
              </span>
              {label}
            </span>
          ))}
        </div>
      </Slop>

      <Slop step={STEP.eyebrow} era="y26" className="sf">
        <div className={`grid h-full gap-4 ${narrow ? "grid-rows-[auto_1fr]" : "grid-cols-[360px_1fr]"}`}>
          <div className="rounded-xl border border-(--o-border) bg-(--o-card) p-6">
            <span className="grid size-10 place-items-center rounded-lg border border-(--o-border) bg-(--o-muted) text-(--o-fg)">
              <Layers size={18} />
            </span>
            <p className="sh mt-5 text-[22px] text-(--o-fg)">Built on ui-sdk</p>
            <p className="sl mt-2 text-[14px] text-(--o-muted-fg)">taste is built on top of ui-sdk — a headless component library — so everything your agent builds is accessible by default.</p>
            <span className="mt-4 inline-flex items-center gap-1 text-[14px] font-medium text-(--o-fg)">
              Learn more <ArrowRight size={14} />
            </span>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {[
              { title: "Accessible", body: "ARIA, focus and keyboard support — out of the box.", Icon: ShieldCheck },
              { title: "Headless", body: "Unstyled primitives you can make your own.", Icon: Boxes },
              { title: "Framework-agnostic", body: "React, Vue, Svelte, Solid — your choice.", Icon: Code2 },
              { title: "Agent-ready", body: "Built for the next generation of AI tooling.", Icon: Sparkles },
            ].map(({ title, body, Icon }) => (
              <div key={title} className="rounded-xl border border-(--o-border) bg-(--o-card) p-4">
                <Icon size={16} className="text-(--o-muted-fg)" />
                <div className="mt-3 text-[14px] font-medium text-(--o-fg)">{title}</div>
                <div className="mt-1 text-[13px] leading-[1.5] text-(--o-muted-fg)">{body}</div>
              </div>
            ))}
          </div>
        </div>
      </Slop>

      <Taste step={STEP.eyebrow} className="ft">
        <div id="ui-sdk" className={`grid h-full gap-x-10 gap-y-6 ${narrow ? "grid-cols-1 content-start" : "grid-cols-[1fr_656px] items-center"}`}>
          <div>
            <a href="https://ui-sdk.dev/docs" target="_blank" rel="noopener" className="group inline-flex items-center gap-1.5 text-[13px] font-medium text-(--ink2)">
              <span className="duo" style={{ color: HUE.violet }}>
                <IconNodesFillDuo18 width={15} height={15} />
              </span>
              Powered by ui-sdk
              <span className="duo text-(--ink4) transition-transform duration-200 group-hover:translate-x-0.5">
                <IconChevronRightFillDuo18 width={13} height={13} />
              </span>
            </a>
            <h2 className="mt-3 leading-[1.08] font-semibold tracking-[-0.035em] text-balance text-(--ink)" style={{ fontSize: narrow ? 28 : 34 }}>
              ui-sdk handles the behaviour. taste handles the rest.
            </h2>
            <p className="mt-3 leading-[1.5] text-pretty text-(--ink3)" style={{ fontSize: narrow ? 15 : 16 }}>
              ui-sdk gives your agent accessible components with no styles at all. That blank slate is where agents fall back on their defaults. The skill tells yours how to finish them.
            </p>
          </div>

          <div className={`grid gap-3 ${narrow ? "grid-cols-1" : "grid-cols-2"}`}>
            <Demo title="ui-sdk, styled by default" note="Flat solid tabs, and the price just swaps">
              <SegmentedControl value={plan} onValueChange={(v) => v && setPlan(v as Plan)} aria-label="Billing, default styling" className="flex rounded-md bg-zinc-100 p-1 dark:bg-zinc-800">
                {PLANS.map((p) => (
                  <SegmentedControlItem key={p.id} value={p.id} className="h-8 flex-1 rounded-sm text-[13px] font-medium text-zinc-600 data-checked:bg-zinc-900 data-checked:text-white dark:text-zinc-300 dark:data-checked:bg-white dark:data-checked:text-zinc-900">
                    {p.label}
                  </SegmentedControlItem>
                ))}
              </SegmentedControl>
              <div className="mt-4 font-sans text-[28px] leading-none font-bold tracking-tight text-zinc-900 dark:text-zinc-50" style={{ fontFamily: "var(--font-geist)" }}>
                ${price}
                <span className="text-[14px] font-normal text-zinc-500">/mo</span>
              </div>
              <label className="mt-4 flex items-center justify-between text-[13px] text-zinc-600 dark:text-zinc-300" style={{ fontFamily: "var(--font-geist)" }}>
                Email me receipts
                <Switch checked={receipts} onCheckedChange={setReceipts} className="relative h-5 w-9 rounded-full bg-zinc-300 data-checked:bg-zinc-900 dark:bg-zinc-700 dark:data-checked:bg-white">
                  <SwitchThumb className="absolute top-0.5 left-0.5 block size-4 rounded-full bg-white data-checked:translate-x-4 dark:data-checked:bg-zinc-900" />
                </Switch>
              </label>
            </Demo>

            <Demo title="ui-sdk, with taste" note="A raised thumb in a well, and the digits roll" hue={HUE.blue}>
              <SegmentedControl value={plan} onValueChange={(v) => v && setPlan(v as Plan)} aria-label="Billing, with taste" className="relative flex h-9 rounded-[11px] bg-(--well) p-[3px] shadow-[inset_0_0_0_1px_var(--hair),inset_0_1px_2px_rgb(0_0_0/0.05)] isolate">
                <SegmentedControlIndicator className="seg-thumb" />
                {PLANS.map((p) => (
                  <SegmentedControlItem key={p.id} value={p.id} className="flex-1 rounded-[8px] text-[13px] font-medium text-(--ink3) transition-colors duration-150 hover:text-(--ink2) data-checked:text-(--ink)">
                    {p.label}
                  </SegmentedControlItem>
                ))}
              </SegmentedControl>
              <div className="mt-4 flex items-baseline gap-1 text-(--ink)">
                <Flow value={price} format={(v) => `$${v}`} className="text-[28px] leading-none font-semibold tracking-[-0.03em] tabular-nums" />
                <span className="text-[14px] text-(--ink3)">a month</span>
              </div>
              <label className="mt-4 flex items-center justify-between text-[13px] text-(--ink2)">
                Email me receipts
                <Switch checked={receipts} onCheckedChange={setReceipts} className="taste-switch relative h-6 w-10 rounded-full bg-(--well) shadow-[inset_0_0_0_1px_var(--hair)]">
                  <SwitchThumb className="taste-thumb absolute top-0.5 left-0.5 block size-5 rounded-full bg-white shadow-[0_0_0_0.5px_rgb(0_0_0/0.1),0_1px_2px_rgb(0_0_0/0.15),0_2px_6px_-2px_rgb(0_0_0/0.15)]" />
                </Switch>
              </label>
            </Demo>
          </div>
        </div>
      </Taste>
    </>
  );
}

function Demo({ title, note, hue, children }: { title: string; note: string; hue?: string; children: React.ReactNode }) {
  return (
    <div className="shell relative rounded-[20px] p-1.5">
      <div className="flex h-10 items-center gap-2 px-3.5 text-[13.5px] font-medium text-(--ink)">
        <span aria-hidden className="size-2 rounded-[3px]" style={{ background: hue ?? "var(--ink4)" }} />
        {title}
      </div>
      <div className="panel rounded-[14px] p-4">{children}</div>
      <p className="px-3.5 pt-2.5 pb-1.5 text-[12.5px] text-(--ink3)">{note}</p>
    </div>
  );
}
