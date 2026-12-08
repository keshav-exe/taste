"use client";

import { REPO_URL } from "@/lib/install";
import { Accordion, AccordionHeader, AccordionItem, AccordionPanel, AccordionTrigger } from "@ui-sdk/react/accordion";
import { SegmentedControl, SegmentedControlItem } from "@ui-sdk/react/segmented-control";
import { ArrowRight, ChevronDown, Layers, MessageSquareQuote, Sparkles } from "lucide-react";
import { IconCheckFillDuo18, IconEyeOpenFillDuo18, IconLayers3FillDuo18, IconMsgsFillDuo18, IconPlusFillDuo18 } from "nucleo-ui-essential-fill-duo-18";
import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type ComponentType, type ReactNode } from "react";
import { HUE, Install } from "./cells";
import { Fresh, Ic, M, SH, STEP, Slop, Taste, TILE_B, TilePanel, at, useEra, useNarrow, useStep } from "./parts";

// The rest of a landing page, each piece three ways like the sections above it: the nav,
// the eyebrow-and-subtitle section heads, two more feature cards, the FAQ and the footer.
// The slop sides carry the copy tells too: em dashes, "it's not just X, it's Y", emoji,
// Title Case, hype verbs. The taste side says what happens, plainly.

const ease = "transition-colors duration-150";
type Lucide = ComponentType<{ size?: number }>;
type Duo = ComponentType<{ width?: number; height?: number }>;

/* ------------------------------------------------------------------ Nav */

// Taste: the graphite toolbar from Shotput and Clove, floating at the top of the page,
// with links that lift when pointed at and one raised action.

export function Nav() {
  const { copy } = useContext(Install);
  const narrow = useNarrow();
  return (
    <>
      <Slop step={STEP.type} era="y24" className="sf flex items-center px-2">
        <span className="grid size-8 place-items-center rounded-[10px] text-white" style={{ background: "linear-gradient(135deg, #6366f1, #a855f7)" }}>
          <Sparkles size={16} />
        </span>
        <span className="sh ml-2.5 text-[17px] text-(--ink)">Taste</span>
        <span className="ml-12 flex gap-8 text-[14px] font-medium text-(--s-gray)" hidden={narrow}>
          {["Features", "Pricing", "Testimonials", "Blog"].map((l) => (
            <span key={l}>{l}</span>
          ))}
        </span>
        <button type="button" onClick={copy} className="ml-auto flex h-10 items-center gap-1.5 rounded-full px-5 text-[14px] font-semibold text-white shadow-[0_8px_20px_-6px_rgb(99_70_229/0.55)]" style={{ background: "linear-gradient(135deg, #6366f1, #a855f7)" }}>
          Get Started <ArrowRight size={15} />
        </button>
      </Slop>
      <Slop step={STEP.type} era="y26" className="sf flex items-center px-2">
        <span className="grid size-7 place-items-center rounded-md bg-(--o-primary) text-[13px] font-semibold text-(--o-primary-fg)">k</span>
        <span className="ml-2 text-[15px] font-semibold tracking-[-0.02em] text-(--o-fg)">taste</span>
        <span className="ml-10 flex gap-6 text-[14px] text-(--o-muted-fg)" hidden={narrow}>
          {["Features", "Pricing", "Docs", "Changelog"].map((l) => (
            <span key={l}>{l}</span>
          ))}
        </span>
        <span className="mr-2 ml-auto flex h-9 items-center px-3 text-[14px] font-medium text-(--o-fg)">Sign in</span>
        <button type="button" onClick={copy} className="flex h-9 items-center rounded-md bg-(--o-primary) px-4 text-[14px] font-medium text-(--o-primary-fg)">
          Get started
        </button>
      </Slop>
      {/* Taste: the nav lives outside the board (TasteNav) so it can stay with you as you scroll. */}
    </>
  );
}

/**
 * The taste nav. At the top of the page it sits in the open, wordmark and links spread to the
 * content's edges with no card. Scroll and it gathers in from both sides into the graphite
 * toolbar from Shotput and Clove, the card fading up under it. It fades in with the type
 * beat of the pass, since the board's own nav slot only holds the slop navs.
 */
export function TasteNav({ visible, narrow }: { visible: boolean; narrow: boolean }) {
  const { copy, copied } = useContext(Install);
  const [docked, setDocked] = useState(false);
  useEffect(() => {
    const sentinel = document.getElementById("nav-sentinel");
    if (!sentinel) return;
    const io = new IntersectionObserver(([entry]) => setDocked(!entry.isIntersecting));
    io.observe(sentinel);
    return () => io.disconnect();
  }, []);
  const open = narrow ? "min(336px, calc(100vw - 32px))" : "min(1056px, calc(100vw - 64px))";
  const dock = narrow ? "min(360px, calc(100vw - 16px))" : "min(720px, calc(100vw - 24px))";

  return (
    <nav
      aria-label="Primary"
      data-docked={docked || undefined}
      inert={!visible}
      className="tnav ft"
      style={{ ["--open-w" as string]: open, ["--dock-w" as string]: dock, opacity: visible ? 1 : 0, pointerEvents: visible ? undefined : "none" }}
    >
      <span aria-hidden className="tnav-card plaque" />
      <a href="#top" className="tnav-mark relative mr-auto flex items-center gap-2 text-[14.5px] font-semibold tracking-[-0.02em]">
        <span className="duo" style={{ color: "oklch(0.7 0.19 255)" }}>
          <IconEyeOpenFillDuo18 width={17} height={17} />
        </span>
        taste
      </a>
      {!narrow && (
        <>
          <a href="#changes" className="tnav-link">
            What it changes
          </a>
          <a href="#get" className="tnav-link">
            Install
          </a>
          <a href="#faq" className="tnav-link">
            Questions
          </a>
        </>
      )}
      <button type="button" onClick={copy} className="tnav-cta relative ml-1.5 flex h-9 w-[104px] items-center justify-center rounded-[9px] px-3 text-[13.5px] font-medium active:translate-y-px">
        {copied ? "Copied" : "Copy install"}
      </button>
    </nav>
  );
}

/* ------------------------------------------------------------------ Section heads */

// An uppercase eyebrow, a centred title and a subtitle that repeats it: the most common
// section head there is. The taste head says one thing, left-aligned and large, and lets
// the section below make the case.

type Head = { eyebrow: string; title24: string; sub24: string; badge: string; title26: string; sub26: string; title: string; sub?: string };

export function SectionHead({ h, id }: { h: Head; id?: string }) {
  const narrow = useNarrow();
  return (
    <div id={id} className="absolute inset-0">
      <Slop step={STEP.eyebrow} era="y24" className="sf text-center">
        <div className="text-[12px] font-bold tracking-[0.18em] text-(--s-indigo) uppercase">{h.eyebrow}</div>
        <p className="sh mt-3 leading-[1.15] text-(--ink)" style={{ fontSize: narrow ? 26 : 32 }}>
          {h.title24}
        </p>
        <p className="sl mx-auto mt-2 max-w-[680px] text-(--s-gray)" style={{ fontSize: narrow ? 14 : 15 }}>
          {h.sub24}
        </p>
      </Slop>
      <Slop step={STEP.eyebrow} era="y26" className="sf text-center">
        <span className="inline-flex h-6 items-center rounded-full border border-(--o-border) px-2.5 text-[12px] font-medium text-(--o-fg)">{h.badge}</span>
        <p className="sh mt-3 leading-[1.15] text-(--o-fg)" style={{ fontSize: narrow ? 28 : 34 }}>
          {h.title26}
        </p>
        <p className="sl mx-auto mt-2 max-w-[560px] text-(--o-muted-fg)" style={{ fontSize: narrow ? 15 : 16 }}>
          {h.sub26}
        </p>
      </Slop>
      <Taste step={STEP.eyebrow} className="ft flex flex-col justify-end pb-1">
        <h2 className="max-w-[22ch] leading-[1.08] font-semibold tracking-[-0.035em] text-balance text-(--ink)" style={{ fontSize: narrow ? 30 : 40 }}>
          {h.title}
        </h2>
        {h.sub && (
          <p className="mt-3 max-w-[64ch] leading-[1.5] text-pretty text-(--ink3)" style={{ fontSize: narrow ? 15 : 17 }}>
            {h.sub}
          </p>
        )}
      </Taste>
    </div>
  );
}

export const HEADS = {
  features: {
    eyebrow: "Features",
    title24: "Everything You Need To Build Beautiful UI ✨",
    sub24: "Powerful features designed to help your AI agent create stunning interfaces — in seconds, not hours.",
    badge: "Features",
    title26: "Everything your agent needs",
    sub26: "A thoughtfully crafted set of guidelines — so your agent builds polished, consistent interfaces every time.",
    title: "What it changes",
    sub: "Every rule came from a correction on a real design, and keeps the reason it was made.",
  },
  get: {
    eyebrow: "Get Started",
    title24: "Start Building Beautiful UI Today 🚀",
    sub24: "Join thousands of developers who've supercharged their workflow — and never looked back!",
    badge: "Install",
    title26: "Install in one command",
    sub26: "Free and open source. No account. No subscription — ever.",
    title: "Get it",
  },
  faq: {
    eyebrow: "FAQ",
    title24: "Got Questions? We've Got Answers! 💬",
    sub24: "Everything you need to know about Taste — and then some.",
    badge: "FAQ",
    title26: "Frequently asked questions",
    sub26: "Can't find what you're looking for? Reach out — we're here to help.",
    title: "Questions",
  },
} satisfies Record<string, Head>;

/* ------------------------------------------------------------------ Feature cards */

// On the slop sides all three cards share one skeleton, icon tile, title, description,
// which is exactly the tell. On the taste side each is a tile: the label on a soft shell,
// and a proof you can use in a white panel set 6px into it.

function FeatureShell({ mid, icons, hue, title, aside, s24, s26, children }: { mid: string; icons: [Lucide, Duo]; hue: string; title: string; aside?: ReactNode; s24: [string, string]; s26: [string, string]; children: ReactNode }) {
  const [L, D] = icons;
  return (
    <M
      step={STEP.number}
      mid={mid}
      a24={{ ...at([0, 10, 336, 296]), borderRadius: 18, backgroundColor: "var(--card)", boxShadow: SH.slopXl }}
      a26={{ ...at([0, 0, 336, 316]), borderRadius: 12, backgroundColor: "var(--o-card)", boxShadow: SH.card }}
      b={{ ...at([0, 0, 336, 316]), ...TILE_B }}
    >
      <M
        step={STEP.tile}
        a24={{ ...at([24, 24, 48, 48]), borderRadius: 13, color: "#fff", padding: 12 }}
        a26={{ ...at([24, 24, 40, 40]), borderRadius: 8, color: "var(--o-fg)", padding: 10 }}
        b={{ ...at([20, 16, 18, 18]), borderRadius: 4, color: hue, padding: 0 }}
      >
        <Slop step={STEP.tile} era="y24" className="overflow-clip rounded-[inherit] bg-(--s-indigo) shadow-[0_8px_16px_-6px_rgb(99_70_229/0.5)]">
          <div className="grad absolute inset-0" style={{ background: "var(--s-grad)" }} />
        </Slop>
        <Slop step={STEP.tile} era="y26" className="rounded-[inherit] border border-(--o-border) bg-(--o-muted)" />
        <Ic slop={L} taste={D} size={24} fill tasteClass="duo" />
      </M>
      <Slop step={STEP.number} era="y24" className="px-6 pt-[86px]">
        <p className="sh text-[18px] text-(--ink)">{s24[0]}</p>
        <p className="sf sl mt-1.5 text-[13.5px] text-(--s-gray)">{s24[1]}</p>
        <span className="sf mt-3 inline-flex items-center gap-1 text-[13.5px] font-semibold text-(--s-indigo)">
          Learn more <ArrowRight size={14} />
        </span>
      </Slop>
      <Slop step={STEP.number} era="y26" className="px-6 pt-[80px]">
        <p className="sh text-[16px] text-(--o-fg)">{s26[0]}</p>
        <p className="sf sl mt-1.5 text-[14px] text-(--o-muted-fg)">{s26[1]}</p>
        <div className="sf absolute right-6 bottom-6 left-6 flex items-center justify-between border-t border-(--o-border) pt-4 text-[13.5px] font-medium text-(--o-fg)">
          Learn more
          <ArrowRight size={15} />
        </div>
      </Slop>
      <Taste step={STEP.number} className="ft">
        <div className="absolute top-[13px] right-4 left-[46px] flex h-6 items-center justify-between">
          <span className="text-[14px] font-medium tracking-[-0.01em] text-(--ink)">{title}</span>
          {aside}
        </div>
        {children}
      </Taste>
    </M>
  );
}

// Each rule with the words of the correction that made it. Picking a rule shows the quote
// and the fix; nothing is hidden behind hover alone, so it works on a phone.
const QUOTES = [
  { rule: "No coloured glow around a card", said: "feels sloppy", fix: "A 1px ring, a pill, or one coloured element" },
  { rule: "No bounce on controls", said: "too bouncy, need a little mass to it", fix: "Critically damped springs, k 120 to 420" },
  { rule: "Hover never moves what hangs off it", said: "as if it's troubling", fix: "Reveal in place; panels stay anchored" },
  { rule: "Every number rolls", said: "wherever there's a number tick", fix: "The blur digit roll, in tabular figures" },
];

export function RulesCard() {
  const [pick, setPick] = useState(0);
  const q = QUOTES[pick];
  return (
    <FeatureShell
      mid="cell-rules"
      icons={[MessageSquareQuote, IconMsgsFillDuo18]}
      hue={HUE.green}
      title="Rules, with their why"
      aside={<span className="text-[12.5px] text-(--ink4) tabular-nums">{pick + 1} of {QUOTES.length}</span>}
      s24={["Expert Design Knowledge 🧠", "Leverage years of design expertise — distilled into powerful, easy-to-follow guidelines. Elevate every pixel!"]}
      s26={["Opinionated guidelines", "Clear, actionable rules that keep your agent's output consistent — across every component you ship."]}
    >
      <TilePanel className="flex flex-col p-1.5">
        <div className="h-[84px] px-3 pt-3">
          <div className="text-[17px] leading-[1.25] font-semibold tracking-[-0.02em] text-(--ink)">
            <Fresh text={`“${q.said}”`} />
          </div>
          <div className="mt-1.5 text-[13px] leading-[1.4] text-(--ink3)">
            <Fresh text={q.fix} />
          </div>
        </div>
        <div className="mx-3 h-px bg-(--hair)" />
        <div role="list" className="mt-1.5 flex flex-col">
          {QUOTES.map((r, i) => (
            <button
              key={r.rule}
              type="button"
              role="listitem"
              aria-current={pick === i}
              onClick={() => setPick(i)}
              onPointerEnter={(e) => e.pointerType === "mouse" && setPick(i)}
              className={`flex h-[36px] items-center gap-2.5 rounded-[9px] px-3 text-left text-[13px] font-medium ${ease} ${pick === i ? "bg-(--well) text-(--ink)" : "text-(--ink3)"}`}
            >
              <span className="duo shrink-0" style={{ color: pick === i ? HUE.green : "var(--ink4)", transition: "color 150ms ease" }}>
                <IconCheckFillDuo18 width={14} height={14} />
              </span>
              <span className="truncate">{r.rule}</span>
            </button>
          ))}
        </div>
      </TilePanel>
    </FeatureShell>
  );
}

// Step 0 of the skill, as a card: the agent finds the project's design system and asks
// before it designs anything. Pick an answer and the same two buttons redraw in that
// system, while the decisions stay put: one primary, a quiet secondary, a label that
// says what happens.
const SYSTEMS = [
  {
    id: "yours",
    label: "Yours",
    note: "Your tokens and components, taste on top",
    primary: "rounded-full bg-[light-dark(#0f766e,#2dd4bf)] px-4 text-[light-dark(#fff,#042f2e)]",
    secondary: "rounded-full px-3.5 text-(--ink2) shadow-[inset_0_0_0_1px_var(--hair)]",
  },
  {
    id: "refs",
    label: "References",
    note: "Your references' technique, made your own",
    primary: "rounded-[4px] bg-(--ink) px-4 text-(--card) tracking-[0.04em] uppercase text-[11.5px]",
    secondary: "rounded-[4px] px-3 text-(--ink2) tracking-[0.04em] uppercase text-[11.5px] underline underline-offset-4 decoration-(--ink4)",
  },
  {
    id: "house",
    label: "House style",
    note: "Graphite ink, Allo, and duotone icons",
    primary: "gbtn rounded-[9px] px-3.5",
    secondary: "rounded-[9px] px-3 text-(--ink2) hover:bg-(--well)",
  },
] as const;

export function SystemCard() {
  const [pick, setPick] = useState<(typeof SYSTEMS)[number]["id"]>("yours");
  const s = SYSTEMS.find((x) => x.id === pick)!;
  return (
    <FeatureShell
      mid="cell-system"
      icons={[Layers, IconLayers3FillDuo18]}
      hue={HUE.violet}
      title="Asks before it designs"
      s24={["Seamless Integration 🔌", "Works out of the box with your favorite frameworks — no setup required! It's not just a plugin, it's a superpower."]}
      s26={["Works with your stack", "Whether you use shadcn/ui, Tailwind, or your own components — taste fits right in."]}
    >
      <TilePanel className="flex flex-col p-4">
        <div className="flex items-center gap-1.5 text-[12px] text-(--ink4)">
          <span className="duo" style={{ color: HUE.blue }}>
            <IconMsgsFillDuo18 width={13} height={13} />
          </span>
          Your agent
        </div>
        <p className="mt-1 text-[13.5px] leading-[1.45] text-(--ink2)">I found tokens in globals.css and 12 components in components/ui. Whose design system should I follow?</p>
        <SegmentedControl value={pick} onValueChange={(v) => v && setPick(v as typeof pick)} aria-label="Design system to follow" className="relative mt-3 flex h-8 rounded-[10px] bg-(--well) p-[3px] shadow-[inset_0_0_0_1px_var(--hair)]">
          {SYSTEMS.map((x) => (
            <SegmentedControlItem
              key={x.id}
              value={x.id}
              className={`flex-1 rounded-[7px] text-[12.5px] font-medium text-(--ink3) ${ease} hover:text-(--ink2) data-checked:bg-(--card) data-checked:text-(--ink) data-checked:shadow-[0_0_0_0.5px_rgb(0_0_0/0.1),0_1px_2px_rgb(0_0_0/0.1)]`}
            >
              {x.label}
            </SegmentedControlItem>
          ))}
        </SegmentedControl>
        <div key={s.id} className="fresh mt-auto">
          <div className="flex items-center gap-1.5" aria-hidden>
            <span className={`flex h-8 items-center text-[13px] font-medium ${s.primary}`}>Save changes</span>
            <span className={`flex h-8 items-center text-[13px] font-medium ${s.secondary}`}>Cancel</span>
          </div>
          <p className="mt-2 text-[12.5px] text-(--ink3)">{s.note}</p>
        </div>
      </TilePanel>
    </FeatureShell>
  );
}

/* ------------------------------------------------------------------ FAQ */

// What people ask before they install a skill, answered plainly: what's in the folder, what
// isn't (no components, no theme, no look to copy), and how to get it.
const FAQ: { q: string; a: string; q24: string }[] = [
  { q: "What do I actually get?", a: "A folder of Markdown your agent reads: SKILL.md and nine reference files, plus four small code files.", q24: "What's Included? 🎁" },
  { q: "Is it a UI kit or a component library?", a: "No. There are no components to install, no theme and no Figma file. It teaches your agent how to make design decisions in whatever it's building.", q24: "Is This A UI Kit?" },
  { q: "Will my product end up looking like yours?", a: "Only if you want it to. It asks first, then follows your design system or your references. The house style is there if you have neither.", q24: "Will It Match My Brand? 🎨" },
  { q: "So what does it change?", a: "How your agent decides: what to cut, where data sits, how things move, what the copy says, and how to fix each slop tell it would otherwise ship.", q24: "How Does It Work?" },
  { q: "What are the four code files?", a: "A digit roll for numbers that change, a spring easing for CSS, live redlines for before-and-after demos, and the graphite renderer for the house style. They're React, and optional.", q24: "What Code Is Included?" },
  { q: "Why ui-sdk?", a: "ui-sdk ships accessible behaviour with no styles, so your agent decides every pixel. The skill makes those decisions good. Already on Radix or Base UI? It works with those, and the decisions hold in any stack.", q24: "Why ui-sdk? 🤔" },
  { q: "Which agents does it work with?", a: "Anything that reads agent skills, like Claude Code and Codex, or any agent you point at SKILL.md.", q24: "Which AI Agents Are Supported? 🤖" },
  { q: "How do I install it?", a: "It's free and open source. Run npx skills add keshav-exe/taste, or copy a folder from skills/ into your agent's skills folder.", q24: "How Do I Install It? ⚡" },
  { q: "How do updates work?", a: "It lives on GitHub under the MIT license. Watch the repo, and run the install command again when a rule lands.", q24: "Do I Get Free Updates? 🔄" },
  { q: "Will it fill up my agent's context?", a: "No. SKILL.md is short, and your agent opens a reference only when the task needs it, like motion.md before it animates something.", q24: "Will It Slow Down My Agent? ⚡" },
];

/** The FAQ's height changes as answers open, so it reports it and the footer follows. */
export const FaqHeight = createContext<(h: number) => void>(() => {});

export function Faq() {
  const narrow = useNarrow();
  const era = useEra();
  const taste = useStep(STEP.copy);
  const report = useContext(FaqHeight);
  const r24 = useRef<HTMLDivElement>(null);
  const r26 = useRef<HTMLDivElement>(null);
  const rTaste = useRef<HTMLDivElement>(null);
  const shown = taste ? "taste" : era;

  useLayoutEffect(() => {
    const el = (shown === "taste" ? rTaste : shown === "y24" ? r24 : r26).current;
    if (!el) return;
    const ro = new ResizeObserver(() => report(el.offsetHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, [shown, report]);

  const columns = narrow ? [FAQ] : [FAQ.filter((_, i) => i % 2 === 0), FAQ.filter((_, i) => i % 2 === 1)];

  return (
    <>
      <Slop step={STEP.copy} era="y24" className="sf">
        <div ref={r24} className="mx-auto flex w-full max-w-[720px] flex-col gap-3">
          {FAQ.map(({ q24 }) => (
            <div key={q24} className="flex h-[56px] items-center justify-between rounded-2xl bg-(--s-indigo-50) px-5 text-[15px] font-semibold text-(--ink) shadow-[0_0_0_1px_var(--s-indigo-100)]">
              {q24} <span className="grid size-7 shrink-0 place-items-center rounded-full bg-(--s-indigo-100) text-[18px] text-(--s-indigo)">+</span>
            </div>
          ))}
        </div>
      </Slop>
      <Slop step={STEP.copy} era="y26" className="sf">
        <div ref={r26}>
          <Accordion className="mx-auto w-full max-w-[720px] border-t border-(--o-border)">
            {FAQ.map(({ q, a }) => (
              <AccordionItem key={q} value={q} className="border-b border-(--o-border)">
                <AccordionHeader>
                  <AccordionTrigger className="group flex h-[56px] w-full items-center justify-between text-left text-[15px] font-medium text-(--o-fg)">
                    {q}
                    <span className="text-(--o-muted-fg) transition-transform duration-200 group-data-open:rotate-180">
                      <ChevronDown size={16} />
                    </span>
                  </AccordionTrigger>
                </AccordionHeader>
                <AccordionPanel className="pb-4 text-[14px] leading-[1.6] text-(--o-muted-fg)">{a} We&apos;re always here to help — just reach out!</AccordionPanel>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </Slop>
      {/* Taste: Shotput's question tiles. Each opens its answer in a panel set inside it. */}
      <Taste step={STEP.copy} className="ft">
        <div ref={rTaste} className={`grid items-start gap-3 ${narrow ? "grid-cols-1" : "grid-cols-2"}`}>
          {columns.map((col, c) => (
            <Accordion key={c} multiple className="marks flex flex-col gap-3">
              {col.map(({ q, a }) => (
                <AccordionItem key={q} value={q} className="shell rounded-[20px] p-1.5">
                  <AccordionHeader>
                    <AccordionTrigger className="group flex min-h-11 w-full items-center gap-2.5 rounded-[14px] px-3.5 py-2 text-left">
                      <span aria-hidden className="mark size-2 shrink-0 rounded-[3px] bg-current" />
                      <span className="min-w-0 flex-1 text-[15px] font-medium tracking-[-0.01em] text-(--ink)">{q}</span>
                      <span className="duo shrink-0 text-(--ink4) transition-[rotate,color] duration-200 ease-out group-hover:text-(--ink2) group-data-open:rotate-45 group-data-open:text-(--ink) motion-reduce:transition-none">
                        <IconPlusFillDuo18 width={15} height={15} />
                      </span>
                    </AccordionTrigger>
                  </AccordionHeader>
                  <AccordionPanel className="faq-panel overflow-clip">
                    <p className="panel rounded-[14px] px-4 py-3.5 text-[14.5px] leading-[1.5] text-pretty text-(--ink3)">{a}</p>
                  </AccordionPanel>
                </AccordionItem>
              ))}
            </Accordion>
          ))}
        </div>
      </Taste>
    </>
  );
}

/* ------------------------------------------------------------------ Footer */

export function PageFooter() {
  const narrow = useNarrow();
  return (
    <>
      <Slop step={STEP.copy} era="y24" className="sf">
        <div className={`grid gap-8 border-t border-(--s-border) pt-8 text-[13.5px] ${narrow ? "grid-cols-2 gap-y-6" : "grid-cols-4"}`}>
          {[
            ["Product", "Features", "Pricing", "Changelog"],
            ["Company", "About", "Blog", "Careers"],
            ["Resources", "Docs", "Community", "Support"],
            ["Legal", "Privacy", "Terms", "Cookies"],
          ].map(([h, ...ls]) => (
            <div key={h}>
              <div className="font-bold text-(--ink)">{h}</div>
              {ls.map((l) => (
                <div key={l} className="mt-2 text-(--s-gray)">
                  {l}
                </div>
              ))}
            </div>
          ))}
        </div>
        <div className={`mt-6 flex text-[13px] text-(--s-gray) ${narrow ? "flex-col gap-3" : "items-center justify-between"}`}>
          © 2026 Taste. All rights reserved. Made with 💜 — by developers, for developers.
          <span className="flex gap-4 font-medium">
            <span>Twitter</span>
            <span>GitHub</span>
          </span>
        </div>
      </Slop>
      <Slop step={STEP.copy} era="y26" className="sf">
        <div className={`flex border-t border-(--o-border) pt-8 text-[14px] text-(--o-muted-fg) ${narrow ? "flex-col gap-4" : "items-center justify-between"}`}>
          <span className="flex items-center gap-2">
            <span className="grid size-6 place-items-center rounded-md bg-(--o-primary) text-[12px] font-semibold text-(--o-primary-fg)">k</span>© 2026 taste. All rights reserved.
          </span>
          <span className="flex gap-6">
            <span>Privacy</span>
            <span>Terms</span>
            <span>Contact</span>
          </span>
        </div>
      </Slop>
      <Taste step={STEP.copy} className="ft">
        <div className="flex items-center gap-2 border-t border-(--hair) pt-6 text-[13.5px] text-(--ink3)">
          <span className="font-medium text-(--ink2)">taste</span>·
          <a href="https://kshv.me" className="underline decoration-(--ink4) underline-offset-4 hover:decoration-(--ink2)">
            Keshav
          </a>
          ·
          <a href={REPO_URL} target="_blank" rel="noreferrer" className="underline decoration-(--ink4) underline-offset-4 hover:decoration-(--ink2)">
            GitHub
          </a>
          ·<span>MIT</span>
        </div>
      </Taste>
    </>
  );
}
