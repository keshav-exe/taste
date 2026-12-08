"use client";

import { Flow } from "@/components/flow";
import { INSTALL, REPO_URL } from "@/lib/install";
import { SegmentedControl, SegmentedControlItem } from "@ui-sdk/react/segmented-control";
import { Switch } from "@ui-sdk/react/switch";
import { ArrowRight, Bell, Check, CheckCircle2, FileText, Info, PenLine, Plus, Search, Sparkles, TriangleAlert, UserPlus, Wand2, Zap } from "lucide-react";
import {
  IconBookOpenFillDuo18,
  IconCheckFillDuo18,
  IconChevronRightFillDuo18,
  IconFiles2FillDuo18,
  IconInboxArrowDownFillDuo18,
  IconMagicWandFillDuo18,
  IconMagnifierFaceWorriedFillDuo18,
  IconMsgsFillDuo18,
  IconPen3FillDuo18,
  IconPlusFillDuo18,
  IconRefresh2FillDuo18,
  IconSparkle3FillDuo18,
  IconTagFillDuo18,
  IconTriangleWarningFillDuo18,
  IconUserLaptopFillDuo18,
} from "nucleo-ui-essential-fill-duo-18";
import { createContext, useContext, useState, type PointerEvent, type ReactNode } from "react";
import { FILES } from "./files";
import { Fresh, Ic, M, SH, STEP, Slop, Taste, TILE_B, TilePanel, at, useNarrow, useStep } from "./parts";

// Each section is the same component three ways: last year's generated UI (Inter, Plus
// Jakarta, indigo gradients), what a model builds today out of the box (shadcn cards,
// Geist, zinc, a muted line under every title), and the version with taste (Allo,
// Nucleo duotone, colour only in icons and meaning). The page sells the skill, so its
// own sections are the demo.

/** Trail's icon hues, a step darker on white so they hold up off the graphite. */
export const HUE = {
  orange: "light-dark(oklch(0.68 0.19 52), oklch(0.76 0.19 52))",
  blue: "light-dark(oklch(0.6 0.2 255), oklch(0.7 0.19 255))",
  green: "light-dark(oklch(0.64 0.19 148), oklch(0.79 0.21 148))",
  violet: "light-dark(oklch(0.58 0.22 298), oklch(0.68 0.22 298))",
  red: "light-dark(oklch(0.6 0.22 27), oklch(0.67 0.23 27))",
};

const ease = "transition-colors duration-150";

/** The install action, shared by every section that offers it: it copies the command. */
export const Install = createContext<{ copy: () => void; copied: boolean }>({ copy: () => {}, copied: false });

/* ------------------------------------------------------------------ Hero */

// The slop hero's right column is a blob or a "preview" card that describes the product.
// The taste hero drops it under the copy and shows the product itself: an agent's diff
// with the skill's comment hanging off the line it fixed.

const PREVIEW = [
  { Icon: CheckCircle2, tone: "var(--o-emerald)", title: "Consistent spacing", note: "8px grid" },
  { Icon: TriangleAlert, tone: "var(--o-amber-icon)", title: "1 contrast issue", note: "muted-foreground" },
  { Icon: Info, tone: "var(--o-blue)", title: "2 suggestions", note: "Non-blocking" },
];

// The hero's boxes on each look, for the 1056px grid and the 336px phone column.
type B = [number, number, number, number];
type Looks = { a24: B; a26: B; b: B };
const HERO: Record<"wide" | "narrow", { card: [number, number]; tasteH: number; pad: number; eyebrow: Looks; title: Looks; size: { a24: number; a26: number; b: number }; sub: Looks; subSize: number; btn: Looks; link: Looks; checks: number; product: Looks; wand: [number, number] }> = {
  wide: {
    card: [1056, 420],
    tasteH: 420,
    pad: 40,
    eyebrow: { a24: [40, 44, 272, 28], a26: [40, 52, 252, 26], b: [40, 36, 264, 28] },
    title: { a24: [40, 92, 470, 132], a26: [40, 98, 480, 140], b: [40, 80, 900, 54] },
    size: { a24: 38, a26: 42, b: 46 },
    sub: { a24: [40, 236, 440, 76], a26: [40, 206, 440, 80], b: [40, 146, 620, 52] },
    subSize: 16,
    btn: { a24: [40, 326, 178, 44], a26: [40, 304, 132, 40], b: [40, 214, 128, 36] },
    link: { a24: [228, 326, 124, 44], a26: [182, 304, 124, 40], b: [176, 214, 170, 36] },
    checks: 384,
    product: { a24: [584, 40, 432, 340], a26: [600, 56, 400, 300], b: [40, 278, 976, 200] },
    wand: [120, 96],
  },
  narrow: {
    card: [336, 640],
    tasteH: 566,
    pad: 20,
    eyebrow: { a24: [20, 24, 272, 28], a26: [20, 24, 252, 26], b: [20, 20, 264, 28] },
    title: { a24: [20, 68, 296, 150], a26: [20, 64, 296, 116], b: [20, 64, 296, 76] },
    size: { a24: 32, a26: 34, b: 34 },
    sub: { a24: [20, 228, 296, 100], a26: [20, 192, 296, 104], b: [20, 150, 296, 96] },
    subSize: 15,
    btn: { a24: [20, 344, 170, 44], a26: [20, 312, 132, 40], b: [20, 262, 128, 40] },
    link: { a24: [198, 344, 118, 44], a26: [160, 312, 124, 40], b: [156, 262, 160, 40] },
    checks: 400,
    product: { a24: [20, 432, 296, 188], a26: [20, 376, 296, 244], b: [20, 322, 296, 224] },
    wand: [44, 64],
  },
};

export function Hero() {
  const { copy, copied } = useContext(Install);
  const P = HERO[useNarrow() ? "narrow" : "wide"];
  const [CW, CH] = P.card;
  return (
    <M
      step={STEP.gradients}
      mid="cell-hero"
      a24={{ ...at([0, 0, CW, CH]), borderRadius: 28, backgroundColor: "var(--s-indigo-50)", boxShadow: SH.none }}
      a26={{ ...at([0, 0, CW, CH]), borderRadius: 12, backgroundColor: "var(--o-card)", boxShadow: SH.card }}
      b={{ ...at([0, 0, CW, P.tasteH]), borderRadius: 16, backgroundColor: "var(--card)", boxShadow: SH.float }}
      className="overflow-clip"
    >
      <Slop step={STEP.gradients} era="y24" className="pointer-events-none">
        <div className="absolute inset-0" style={{ backgroundImage: "radial-gradient(var(--s-indigo-200) 1px, transparent 1.2px)", backgroundSize: "18px 18px", maskImage: "radial-gradient(ellipse 70% 80% at 30% 40%, black, transparent)" }} />
      </Slop>
      <Slop step={STEP.gradients} era="y26" className="pointer-events-none">
        <div
          className="absolute inset-0 opacity-70"
          style={{
            backgroundImage: "linear-gradient(to right, var(--o-border) 1px, transparent 1px), linear-gradient(to bottom, var(--o-border) 1px, transparent 1px)",
            backgroundSize: "24px 24px",
            maskImage: "radial-gradient(ellipse 60% 70% at 70% 40%, black 10%, transparent 75%)",
          }}
        />
      </Slop>

      {/* Eyebrow → a changelog link that says what's new */}
      <M
        step={STEP.eyebrow}
        a24={{ ...at(P.eyebrow.a24), borderRadius: 14, backgroundColor: "var(--s-indigo-100)", boxShadow: "0 0 0 1px var(--s-indigo-200)" }}
        a26={{ ...at(P.eyebrow.a26), borderRadius: 13, backgroundColor: "var(--o-card)", boxShadow: "0 0 0 1px var(--o-border)" }}
        b={{ ...at(P.eyebrow.b), borderRadius: 14, backgroundColor: "var(--card)", boxShadow: "0 0 0 1px var(--hair)" }}
      >
        <Slop step={STEP.eyebrow} era="y24" className="sf flex items-center justify-center gap-1.5 text-[11px] font-bold tracking-[0.14em] text-(--s-indigo) uppercase">
          <span className="text-[13px]">🚀</span> Introducing Taste <Ic slop={Sparkles} taste={IconSparkle3FillDuo18} size={13} />
        </Slop>
        <Slop step={STEP.eyebrow} era="y26" className="sf flex items-center gap-2 pr-3 pl-1 text-[12px] font-medium whitespace-nowrap text-(--o-fg)">
          <span className="flex items-center gap-1 rounded-full bg-(--o-muted) px-2 py-0.5 text-[11px]">
            <Ic slop={Sparkles} taste={IconSparkle3FillDuo18} size={11} /> New
          </span>
          Introducing taste 1.0
          <Ic slop={ArrowRight} taste={IconChevronRightFillDuo18} size={12} className="ml-auto text-(--o-muted-fg)" />
        </Slop>
        <Taste step={STEP.eyebrow}>
          <a href="https://ui-sdk.dev/docs" target="_blank" rel="noopener" className={`ft group flex size-full items-center gap-2 rounded-[14px] pr-2.5 pl-1 text-[12.5px] font-medium whitespace-nowrap text-(--ink2) hover:bg-(--well) ${ease}`}>
            <span className="rounded-full bg-(--accent-soft) px-2 py-0.5 text-[11.5px] text-(--accent) tabular-nums">v1.0</span>
            Built for ui-sdk
            <span className="duo ml-auto text-(--ink4) transition-transform duration-200 group-hover:translate-x-0.5">
              <IconChevronRightFillDuo18 width={13} height={13} />
            </span>
          </a>
        </Taste>
      </M>

      {/* Headline */}
      <M step={STEP.copy} mid="hero-title" a24={at(P.title.a24)} a26={at(P.title.a26)} b={at(P.title.b)}>
        <Slop step={STEP.copy} era="y24">
          <p className="sh leading-[1.15] text-(--ink)" style={{ width: P.title.a24[2], fontSize: P.size.a24 }}>
            Supercharge Your AI Agent With <span className="grad-text">Designer‑Level Taste</span>
          </p>
        </Slop>
        <Slop step={STEP.copy} era="y26">
          <p className="sh leading-[1.1] text-(--o-fg)" style={{ width: P.title.a26[2], fontSize: P.size.a26 }}>Design skills that make your agent&apos;s UI beautiful</p>
        </Slop>
        <Taste step={STEP.copy}>
          <h1 className="ft leading-[1.08] font-semibold tracking-[-0.035em] text-balance text-(--ink)" style={{ width: P.title.b[2], fontSize: P.size.b }}>Design taste for coding agents.</h1>
        </Taste>
      </M>

      {/* Sub-title */}
      <M step={STEP.copy} a24={at(P.sub.a24)} a26={at(P.sub.a26)} b={at(P.sub.b)}>
        <Slop step={STEP.copy} era="y24">
          <p className="sf sl text-(--s-gray)" style={{ width: P.sub.a24[2], fontSize: P.subSize - 1 }}>Unlock stunning, pixel-perfect interfaces — in seconds. It&apos;s not just a skill, it&apos;s a game-changer. 🚀</p>
        </Slop>
        <Slop step={STEP.copy} era="y26">
          <p className="sf sl text-(--o-muted-fg)" style={{ width: P.sub.a26[2], fontSize: P.subSize }}>Taste gives your coding agent a complete design system — so everything it builds looks polished and professional.</p>
        </Slop>
        <Taste step={STEP.copy}>
          <p className="ft leading-[1.5] text-pretty text-(--ink3)" style={{ width: P.sub.b[2], fontSize: P.subSize }}>Rules and a review your agent runs on its own UI.</p>
        </Taste>
      </M>

      {/* Primary button */}
      <M
        step={STEP.buttons}
        mid="hero-btn"
        a24={{ ...at(P.btn.a24), borderRadius: 12, boxShadow: "0 10px 24px -6px rgb(99 70 229 / 0.55), 0 0 0 0 transparent" }}
        a26={{ ...at(P.btn.a26), borderRadius: 8, boxShadow: "0 1px 2px rgb(0 0 0 / 0.08), 0 0 0 0 transparent" }}
        b={{ ...at(P.btn.b), borderRadius: 10, boxShadow: "0 0 0 0 transparent, 0 0 0 0 transparent" }}
      >
        <Slop step={STEP.buttons} era="y24" className="sf overflow-clip rounded-[inherit] bg-(--s-indigo)">
          <div className="grad absolute inset-0" style={{ background: "var(--s-grad)" }} />
          <button type="button" onClick={copy} className="relative flex size-full items-center justify-center gap-2 text-[14.5px] font-semibold text-white">
            Get Started Free <Ic slop={ArrowRight} taste={IconChevronRightFillDuo18} size={15} />
          </button>
        </Slop>
        <Slop step={STEP.buttons} era="y26" className="sf rounded-[inherit] bg-(--o-primary)">
          <button type="button" onClick={copy} className="flex size-full items-center justify-center gap-2 text-[14px] font-medium text-(--o-primary-fg)">
            Get started <Ic slop={ArrowRight} taste={IconChevronRightFillDuo18} size={15} />
          </button>
        </Slop>
        <Taste step={STEP.buttons}>
          <button type="button" onClick={copy} className="gbtn ft size-full rounded-[10px] text-[13.5px] font-medium">
            {copied ? "Copied" : "Copy install"}
          </button>
        </Taste>
      </M>

      {/* Secondary button → a quiet link to proof */}
      <M
        step={STEP.buttons}
        mid="hero-link"
        a24={{ ...at(P.link.a24), borderRadius: 12, boxShadow: "0 0 0 1px var(--s-border)" }}
        a26={{ ...at(P.link.a26), borderRadius: 8, boxShadow: "0 0 0 1px var(--o-border)" }}
        b={{ ...at(P.link.b), borderRadius: 10, boxShadow: "0 0 0 1px transparent" }}
      >
        <Slop step={STEP.buttons} era="y24" className="sf flex items-center justify-center rounded-[inherit] bg-(--card) text-[14.5px] font-semibold text-(--ink)">
          Learn More
        </Slop>
        <Slop step={STEP.buttons} era="y26" className="sf flex items-center justify-center rounded-[inherit] bg-(--o-card) text-[14px] font-medium text-(--o-fg)">
          Book a demo
        </Slop>
        <Taste step={STEP.buttons}>
          <a href={REPO_URL} target="_blank" rel="noopener" className="ft group flex size-full items-center gap-1 px-2 text-[13.5px] font-medium text-(--ink2)">
            <span className={`underline decoration-(--ink4) decoration-1 underline-offset-4 group-hover:decoration-(--ink2) ${ease}`}>Read the docs</span>
            <span className="duo text-(--ink3) transition-transform duration-200 group-hover:translate-x-0.5">
              <IconChevronRightFillDuo18 width={13} height={13} />
            </span>
          </a>
        </Taste>
      </M>

      <Slop step={STEP.buttons} era="y24" className="sf bottom-auto! flex items-center gap-3.5 text-[12px] text-(--s-gray)" style={{ top: P.checks, paddingLeft: P.pad }}>
        {["No credit card required", "Cancel anytime"].map((t) => (
          <span key={t} className="flex items-center gap-1">
            <Ic slop={Check} taste={IconCheckFillDuo18} size={12} className="text-(--s-green)" />
            {t}
          </span>
        ))}
      </Slop>

      {/* The blob, or the preview card, becomes the product */}
      <M
        step={STEP.blob}
        a24={{ ...at(P.product.a24), borderRadius: 28, backgroundColor: "var(--s-indigo)", boxShadow: "0 0 0 1px transparent, 0 24px 48px -16px rgb(124 58 237 / 0.5)" }}
        a26={{ ...at(P.product.a26), borderRadius: 12, backgroundColor: "var(--o-card)", boxShadow: "0 0 0 1px var(--o-border), 0 16px 40px -14px rgb(0 0 0 / 0.14)" }}
        b={{ ...at(P.product.b), borderRadius: 12, backgroundColor: "var(--code)", boxShadow: "0 0 0 1px var(--hair), 0 0 0 0 transparent" }}
        className="overflow-clip"
      >
        <Slop step={STEP.blob} era="y24" className="sf overflow-clip rounded-[inherit]">
          <div className="grad absolute inset-0" style={{ background: "linear-gradient(140deg, #6366f1, #a855f7 55%, #ec4899)" }} />
          <div className="grad absolute -top-10 -left-8 size-44 rounded-full bg-white/25 blur-2xl" />
          <div className="grad absolute -right-10 bottom-6 size-40 rounded-full bg-fuchsia-300/40 blur-2xl" />
          <div className="absolute left-1/2 -translate-x-1/2 text-white/90" style={{ top: P.wand[0] }}>
            <Ic slop={Wand2} taste={IconMagicWandFillDuo18} size={P.wand[1]} />
          </div>
          <div className="absolute top-5 right-5 flex items-center gap-1 rounded-full bg-white/20 px-3 py-1 text-[11px] font-semibold text-white ring-1 ring-white/30 backdrop-blur">
            <Ic slop={Sparkles} taste={IconSparkle3FillDuo18} size={12} /> AI-Powered
          </div>
          <div className="absolute bottom-5 left-5 rounded-2xl bg-white/20 px-4 py-3 text-white ring-1 ring-white/30 backdrop-blur-md">
            <div className="flex items-center gap-1.5 text-[19px] font-extrabold">
              <Ic slop={Zap} taste={IconSparkle3FillDuo18} size={17} /> +300%
            </div>
            <div className="text-[11px] font-medium text-white/80">Prettier UIs 🔥</div>
          </div>
        </Slop>
        <Slop step={STEP.blob} era="y26" className="sf">
          <div style={{ width: P.product.a26[2] }} className="flex items-center gap-3 border-b border-(--o-border) p-4">
            <span className="grid size-9 place-items-center rounded-lg border border-(--o-border) bg-(--o-muted) text-(--o-fg)">
              <Ic slop={Sparkles} taste={IconSparkle3FillDuo18} size={16} />
            </span>
            <div className="min-w-0">
              <div className="text-[14px] font-semibold text-(--o-fg)">Design review</div>
              <div className="truncate text-[12px] text-(--o-muted-fg)">pricing-card.tsx</div>
            </div>
            <span className="ml-auto rounded-full bg-(--o-emerald-bg) px-2 py-0.5 text-[11px] font-medium text-(--o-emerald)">Passed</span>
          </div>
          <div style={{ width: P.product.a26[2] }} className="flex flex-col gap-4 p-5">
            {PREVIEW.map((r) => (
              <div key={r.title} className="flex items-start gap-2.5">
                <span className="mt-0.5" style={{ color: r.tone }}>
                  <Ic slop={r.Icon} taste={IconCheckFillDuo18} size={15} />
                </span>
                <div>
                  <div className="text-[13px] font-medium text-(--o-fg)">{r.title}</div>
                  <div className="text-[12px] text-(--o-muted-fg)">{r.note}</div>
                </div>
              </div>
            ))}
          </div>
          <div style={{ width: P.product.a26[2] - 40 }} className="mx-5 flex items-center justify-between border-t border-(--o-border) pt-3 text-[12px] text-(--o-muted-fg)">
            <span>Reviewed in 12s</span>
            <span className="font-medium text-(--o-fg)">View details</span>
          </div>
        </Slop>
        <Taste step={STEP.blob} style={{ width: P.product.b[2], maskImage: P.card[0] > 500 ? "linear-gradient(to bottom, black 55%, transparent 71%)" : "none" }}>
          <Diff narrow={P.card[0] < 500} />
        </Taste>
      </M>
    </M>
  );
}

const CODE: { n: number; text: ReactNode; mark?: "add" | "del" }[] = [
  { n: 19, text: <>&lt;<K>p</K>&gt;Everything you need&lt;/<K>p</K>&gt;</>, mark: "del" },
  { n: 19, text: <>&lt;<K>Flow</K> value={"{"}price{"}"} /&gt;</>, mark: "add" },
  { n: 20, text: <>&lt;<K>BuyButton</K> /&gt;</> },
];
function K({ children }: { children: ReactNode }) {
  return <span className="text-(--accent)">{children}</span>;
}

function Diff({ narrow }: { narrow: boolean }) {
  return (
    <div className="relative font-mono text-[12px]">
      <div className="flex h-[30px] items-center gap-2 border-b border-(--hair) px-3.5 text-(--ink3)">
        <span className="text-(--ink2)">pricing-card.tsx</span>
        <span className="text-(--good)">+1</span>
        <span className="text-(--bad)">−1</span>
      </div>
      <div className="py-1.5">
        {CODE.map((l, i) => (
          <div key={i} className="flex h-[22px] items-center whitespace-pre" style={{ background: l.mark === "add" ? "var(--good-soft)" : l.mark === "del" ? "light-dark(oklch(0.6 0.2 27 / 0.07), oklch(0.7 0.17 25 / 0.1))" : undefined }}>
            <span className="w-10 pr-3 text-right text-(--ink4) tabular-nums">{l.n}</span>
            <span className="w-3" style={{ color: l.mark === "add" ? "var(--good)" : "var(--bad)" }}>
              {l.mark === "add" ? "+" : l.mark === "del" ? "−" : ""}
            </span>
            <span className="text-(--ink2)">{l.text}</span>
          </div>
        ))}
      </div>
      {/* The skill's note hangs off the line it changed on a hairline; on a phone it sits under the code */}
      {!narrow && <div className="absolute top-[47px] left-[250px] h-px w-[70px] bg-(--accent-ring)" />}
      {!narrow && <div className="absolute top-[45px] left-[246px] size-[5px] rounded-full bg-(--accent)" />}
      <div style={narrow ? { top: 118, left: 12, width: 272 } : { top: 10, left: 320, width: 296 }} className="ft absolute rounded-[10px] bg-(--card) px-3 py-2.5 shadow-[0_0_0_1px_var(--hair),0_1px_2px_rgb(0_0_0/0.05),0_8px_20px_-10px_rgb(0_0_0/0.25)]">
        <div className="flex items-center gap-1.5 text-[12px]">
          <span className="duo" style={{ color: HUE.blue }}>
            <IconMsgsFillDuo18 width={14} height={14} />
          </span>
          <span className="font-medium text-(--ink)">taste</span>
          <span className="text-(--ink4)">on line 19</span>
        </div>
        <p className="mt-1 text-[12.5px] leading-[1.45] text-(--ink2)">A muted line under the title explains nothing. Show the price, and roll it when it changes.</p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ Feature card */

// "Lightning-fast design upgrades" says nothing anyone can check. The taste card counts
// what the skill actually catalogues, by the section it shows up in, and the left accent
// border sweeps out into a ring round the card.

const TELLS = [
  { name: "Hero", y24: 8, y26: 6, list: "Eyebrow pill, gradient headline, the blob, Get started and Book a demo" },
  { name: "Feature", y24: 4, y26: 1, list: "Accent left border, icon in a tile, a NEW badge, a vague claim" },
  { name: "Alert", y24: 1, y26: 1, list: "A yellow box that warns about a warning" },
  { name: "Empty", y24: 1, y26: 1, list: "A dashed box and an icon in a circle" },
  { name: "Settings", y24: 1, y26: 1, list: "A sentence under every switch" },
  { name: "Stats", y24: 1, y26: 1, list: "Every number in its own card" },
];
const TELL_TOTAL = TELLS.reduce((s, t) => s + t.y24 + t.y26, 0);
const TELL_MAX = Math.max(...TELLS.map((t) => t.y24 + t.y26));

export function Feature() {
  const [hover, setHover] = useState<number | null>(null);
  const shown = useStep(STEP.number);
  const HW = 292;
  const HH = 92;
  const slot = HW / TELLS.length;
  const bw = slot - 16;
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const i = Math.floor(((e.clientX - r.left) / r.width) * TELLS.length);
    setHover(i >= 0 && i < TELLS.length ? i : null);
  };
  const t = hover === null ? null : TELLS[hover];
  const value = t ? t.y24 + t.y26 : TELL_TOTAL;
  const caption = t ? t.list : "Each with its fix. Point at a section to see its tells";

  return (
    <M
      step={STEP.number}
      mid="cell-feature"
      a24={{ ...at([0, 10, 336, 296]), borderRadius: 18, backgroundColor: "var(--card)", boxShadow: SH.slopXl }}
      a26={{ ...at([0, 0, 336, 316]), borderRadius: 12, backgroundColor: "var(--o-card)", boxShadow: SH.card }}
      b={{ ...at([0, 0, 336, 316]), ...TILE_B }}
    >
      <M
        step={STEP.ring}
        a24={{ left: 0, top: 0, width: 4, height: "100%", borderRadius: "18px 0 0 18px", borderStyle: "solid", borderWidth: "0 0 0 4px", borderColor: "var(--s-indigo)", boxShadow: "0 0 0 0 transparent" }}
        a26={{ left: 0, top: 0, width: "100%", height: "100%", borderRadius: 12, borderStyle: "solid", borderWidth: 1, borderColor: "var(--o-border)", boxShadow: "0 0 0 0 transparent" }}
        b={{ left: 0, top: 0, width: "100%", height: "100%", borderRadius: 20, borderStyle: "solid", borderWidth: 1, borderColor: "transparent", boxShadow: "0 0 0 0 transparent" }}
        className="pointer-events-none z-10"
      />

      {/* Icon tile → a small glyph beside its label */}
      <M
        step={STEP.tile}
        mid="feat-tile"
        a24={{ ...at([24, 24, 48, 48]), borderRadius: 13, color: "#fff", padding: 12 }}
        a26={{ ...at([24, 24, 40, 40]), borderRadius: 8, color: "var(--o-fg)", padding: 10 }}
        b={{ ...at([20, 16, 18, 18]), borderRadius: 4, color: HUE.orange, padding: 0 }}
      >
        <Slop step={STEP.tile} era="y24" className="overflow-clip rounded-[inherit] bg-(--s-indigo) shadow-[0_8px_16px_-6px_rgb(99_70_229/0.5)]">
          <div className="grad absolute inset-0" style={{ background: "var(--s-grad)" }} />
        </Slop>
        <Slop step={STEP.tile} era="y26" className="rounded-[inherit] border border-(--o-border) bg-(--o-muted)" />
        <Ic slop={Search} taste={IconMagnifierFaceWorriedFillDuo18} size={24} fill tasteClass="duo" />
      </M>

      <Slop step={STEP.ring} era="y24" className="sf top-5! right-5! left-auto! h-6 w-[52px] overflow-clip rounded-full bg-(--s-indigo) text-[10.5px] font-bold tracking-[0.1em] text-white">
        <div className="grad absolute inset-0" style={{ background: "var(--s-grad)" }} />
        <span className="relative grid size-full place-items-center">NEW</span>
      </Slop>
      <Slop step={STEP.ring} era="y26" className="sf top-6! right-6! left-auto! grid h-[22px] w-[46px] place-items-center rounded-md bg-(--o-muted) text-[11.5px] font-medium text-(--o-fg)">
        New
      </Slop>

      <Slop step={STEP.number} era="y24" className="px-6 pt-[86px]">
        <h3 className="sh text-[18px] text-(--ink)">Lightning‑Fast Design Upgrades</h3>
        <p className="sf sl mt-1.5 text-[13.5px] text-(--s-gray)">Transform boring interfaces into breathtaking experiences — effortlessly. Wow your users and boost conversions!</p>
        <div className="sf mt-2.5 flex flex-col gap-1.5 text-[13px] font-medium text-(--ink2)">
          {["50+ Design Rules", "Works With Any Agent"].map((s) => (
            <span key={s} className="flex items-center gap-2">
              <span className="grid size-[18px] place-items-center rounded-full bg-(--s-green-100) text-(--s-green)">
                <Ic slop={Check} taste={IconCheckFillDuo18} size={11} />
              </span>
              {s}
            </span>
          ))}
        </div>
        <span className="sf mt-3 inline-flex items-center gap-1 text-[13.5px] font-semibold text-(--s-indigo)">
          Learn more <Ic slop={ArrowRight} taste={IconChevronRightFillDuo18} size={14} />
        </span>
      </Slop>
      <Slop step={STEP.number} era="y26" className="px-6 pt-[80px]">
        <h3 className="sh text-[16px] text-(--o-fg)">Catches common design issues</h3>
        <p className="sf sl mt-1.5 text-[14px] text-(--o-muted-fg)">Spots generic patterns in generated UI — and suggests cleaner, more intentional alternatives.</p>
        <div className="sf mt-5 flex items-baseline gap-2">
          <span className="sh text-[30px] text-(--o-fg)">{TELL_TOTAL}</span>
          <span className="text-[13px] text-(--o-muted-fg)">patterns covered</span>
        </div>
        <div className="sf absolute right-6 bottom-6 left-6 flex items-center justify-between border-t border-(--o-border) pt-4 text-[13.5px] font-medium text-(--o-fg)">
          View catalogue
          <Ic slop={ArrowRight} taste={IconChevronRightFillDuo18} size={15} className="text-(--o-muted-fg)" />
        </div>
      </Slop>

      <Taste step={STEP.number} className="ft">
        <div className="absolute top-[13px] right-4 left-[46px] flex h-6 items-center justify-between">
          <span className="text-[14px] font-medium tracking-[-0.01em] text-(--ink)">Slop tells</span>
          <span className="rounded-full bg-(--accent-soft) px-2 py-0.5 text-[12px] font-medium text-(--accent)">2024 and today</span>
        </div>
        <TilePanel className="px-4 pt-4">
          <div className="flex items-baseline gap-1.5 text-(--ink)">
            <Flow value={value} className="text-[40px] leading-none font-semibold tracking-[-0.035em] tabular-nums" />
            <span className="text-[17px] font-medium text-(--ink3)">{t ? `in the ${t.name.toLowerCase()}` : "fixed"}</span>
          </div>
          <div className="mt-2 h-9 text-[12.5px] leading-[1.4] text-pretty text-(--ink3)">
            <Fresh text={caption} />
          </div>
          <div className="mt-3 cursor-default" style={{ width: HW, height: HH + 22 }} onPointerMove={onMove} onPointerLeave={() => setHover(null)}>
            <svg key={String(shown)} width={HW} height={HH} className="overflow-visible">
              {TELLS.map((d, i) => {
                const h24 = (d.y24 / TELL_MAX) * HH;
                const h26 = (d.y26 / TELL_MAX) * HH;
                const lit = hover === i;
                const dim = hover !== null && !lit ? 0.45 : 1;
                const x = i * slot + 8;
                return (
                  <g key={d.name} className="rise" style={{ animationDelay: `${120 + i * 50}ms`, opacity: dim, transition: "opacity 140ms ease" }}>
                    <rect x={x} y={HH - h24 - h26} width={bw} height={Math.max(1.5, h26)} rx={2} fill={lit ? "var(--accent-ring)" : "var(--bar)"} style={{ transition: "fill 140ms ease" }} />
                    <rect x={x} y={HH - h24} width={bw} height={Math.max(1.5, h24)} rx={2} fill={lit ? "var(--accent)" : "var(--bar-strong)"} style={{ transition: "fill 140ms ease" }} />
                  </g>
                );
              })}
              <line x1={0} x2={HW} y1={HH + 0.5} y2={HH + 0.5} stroke="var(--hair)" strokeWidth={1} />
            </svg>
            <div className="mt-1.5 flex text-[11px] text-(--ink4)">
              {TELLS.map((d, i) => (
                <span key={d.name} className="text-center" style={{ width: slot, color: hover === i ? "var(--ink2)" : undefined }}>
                  {d.name}
                </span>
              ))}
            </div>
          </div>
        </TilePanel>
      </Taste>
    </M>
  );
}

/* ------------------------------------------------------------------ Alert */

// "Limited time offer!" in a yellow box is urgency about urgency. The taste version states
// the real terms, and the yellow left border travels into the one amber pill: it's free,
// and open source.

export function Alert() {
  const { copy, copied } = useContext(Install);
  return (
    <M
      step={STEP.gradients}
      mid="cell-alert"
      a24={{ ...at([0, 8, 336, 152]), borderRadius: 8, backgroundColor: "var(--s-yellow-50)", boxShadow: SH.none }}
      a26={{ ...at([0, 10, 336, 148]), borderRadius: 8, backgroundColor: "var(--o-amber-bg)", boxShadow: SH.none }}
      b={{ ...at([0, 0, 336, 200]), ...TILE_B }}
    >
      <Taste step={STEP.alert} className="ft">
        <div className="absolute top-[13px] right-4 left-5 flex h-6 items-center gap-2.5">
          <span className="duo" style={{ color: HUE.orange }}>
            <IconTagFillDuo18 width={16} height={16} />
          </span>
          <span className="text-[14px] font-medium tracking-[-0.01em] text-(--ink)">Price</span>
        </div>
        <TilePanel />
      </Taste>
      <M
        step={STEP.alert}
        mid="alert-bar"
        a24={{ ...at([0, 0, 4, 152]), borderRadius: "8px 0 0 8px", backgroundColor: "var(--s-yellow-400)", boxShadow: "inset 0 0 0 0 transparent" }}
        a26={{ ...at([0, 0, 336, 148]), borderRadius: 8, backgroundColor: "transparent", boxShadow: "inset 0 0 0 1px var(--o-amber-border)" }}
        b={{ ...at([230, 13, 90, 24]), borderRadius: 12, backgroundColor: "var(--amber-soft)", boxShadow: "inset 0 0 0 0 transparent" }}
      >
        <Taste step={STEP.alert} className="ft flex items-center justify-center gap-1 text-[12px] font-medium whitespace-nowrap text-(--amber) tabular-nums">
          Open source
        </Taste>
      </M>
      <Slop step={STEP.alert} era="y24" className="py-4 pr-4 pl-[48px]">
        <Ic slop={TriangleAlert} taste={IconTriangleWarningFillDuo18} size={20} className="absolute! top-[16px] left-[18px] text-(--s-yellow-600)" />
        <div className="sf text-[14.5px] font-semibold text-(--s-yellow-800)">⚠️ Limited Time Offer!</div>
        <p className="sf sl mt-0.5 text-[13px] text-(--s-yellow-700)">Hurry! Spots are filling up fast — don&apos;t miss out! ⏰</p>
        <button type="button" onClick={copy} className="sf mt-1 inline-flex items-center gap-1 text-[13px] font-semibold text-(--s-yellow-800) underline">
          Claim Your Free Copy <Ic slop={ArrowRight} taste={IconChevronRightFillDuo18} size={13} />
        </button>
      </Slop>
      <Slop step={STEP.alert} era="y26" className="sf py-3.5 pr-4 pl-11">
        <Ic slop={TriangleAlert} taste={IconTriangleWarningFillDuo18} size={16} className="absolute! top-[16px] left-4 text-(--o-amber-icon)" />
        <div className="text-[14px] font-medium tracking-[-0.01em] text-(--o-amber-fg)">Install taste to get started</div>
        <p className="sl mt-1 text-[13px] text-(--o-amber-fg) opacity-80">Add the skill to your agent and start building — it only takes a minute.</p>
        <button type="button" onClick={copy} className="mt-2.5 inline-flex h-8 items-center rounded-md border border-(--o-amber-border) bg-(--o-card) px-3 text-[13px] font-medium text-(--o-fg)">
          Install skill
        </button>
      </Slop>
      <Taste step={STEP.alert} className="ft">
        <div className="absolute top-[66px] left-5 text-(--ink)">
          <span className="text-[30px] leading-none font-semibold tracking-[-0.035em]">Free</span>
        </div>
        <p className="absolute top-[104px] right-5 left-5 text-[13px] leading-[1.4] text-(--ink3)">MIT license. Update with the same command.</p>
        <div className="absolute top-[144px] left-[14px] flex items-center gap-1.5">
          <button type="button" onClick={copy} className="gbtn h-8 w-[104px] rounded-[9px] px-3.5 text-[13px] font-medium">
            {copied ? "Copied" : "Copy install"}
          </button>
          <a href={REPO_URL} target="_blank" rel="noreferrer" className={`flex h-8 items-center rounded-[9px] px-3 text-[13px] font-medium text-(--ink2) hover:bg-(--well) ${ease}`}>
            View on GitHub
          </a>
        </div>
      </Taste>
    </M>
  );
}

/* ------------------------------------------------------------------ Empty state */

// A dashed box, an icon in a circle, and a paragraph about installing your first skill.
// The taste version is the first step itself: the install command, with the copy action at
// the end of the field. The circle shrinks into the field's icon.

export function Empty() {
  const { copy, copied } = useContext(Install);

  return (
    <M
      step={STEP.gradients}
      mid="cell-empty"
      a24={{ ...at([0, 0, 336, 168]), borderRadius: 14, borderWidth: 2, borderColor: "var(--s-border)", backgroundColor: "transparent", boxShadow: SH.none }}
      a26={{ ...at([0, 0, 336, 168]), borderRadius: 12, borderWidth: 1.5, borderColor: "var(--o-border)", backgroundColor: "transparent", boxShadow: SH.none }}
      b={{ ...at([0, 0, 336, 200]), ...TILE_B, borderWidth: 2, borderColor: "transparent" }}
      className="border-dashed"
    >
      <Slop step={STEP.tile} era="y24" className="text-center">
        <div className="sh absolute top-[54px] right-0 left-0 text-[16px] text-(--ink)">No Skills Installed Yet</div>
        <p className="sf sl absolute top-[77px] left-1/2 w-[284px] -translate-x-1/2 text-[12.5px] text-(--s-gray)">Get started by installing your first skill — and supercharge your agent! 🚀</p>
      </Slop>
      <Slop step={STEP.tile} era="y26" className="text-center">
        <div className="sh absolute top-[56px] right-0 left-0 text-[15px] text-(--o-fg)">No skills yet</div>
        <p className="sf sl absolute top-[79px] left-1/2 w-[284px] -translate-x-1/2 text-[13px] text-(--o-muted-fg)">Install your first skill to get started — it only takes a minute.</p>
      </Slop>

      <Taste step={STEP.tile} className="ft">
        <div className="absolute top-[13px] right-4 left-5 flex h-6 items-center gap-2.5">
          <span className="duo" style={{ color: HUE.blue }}>
            <IconInboxArrowDownFillDuo18 width={16} height={16} />
          </span>
          <span className="text-[14px] font-medium tracking-[-0.01em] text-(--ink)">Install it</span>
        </div>
        <TilePanel />

        <code className="absolute top-[62px] left-[14px] flex h-9 w-[308px] items-center rounded-[10px] bg-(--card) pr-3 pl-[38px] font-mono text-[11.5px] whitespace-nowrap text-(--ink) shadow-[0_0_0_1px_var(--hair),0_1px_2px_rgb(0_0_0/0.04)] select-all">
          {INSTALL}
        </code>
        <div className="absolute top-[116px] left-5 h-5 text-[12.5px] text-(--ink3)">
          <Fresh text={copied ? "Copied to your clipboard" : "Claude Code, Codex and more"} />
        </div>
        <div className="absolute top-[160px] left-5 flex items-center gap-4 text-[12.5px] text-(--ink2)">
          {[
            { label: "SKILL.md", icon: IconBookOpenFillDuo18, hue: HUE.blue },
            { label: "9 references", icon: IconFiles2FillDuo18, hue: HUE.violet },
            { label: "Updates", icon: IconRefresh2FillDuo18, hue: HUE.green },
          ].map((f) => (
            <span key={f.label} className="flex items-center gap-1.5">
              <span className="duo" style={{ color: f.hue }}>
                <f.icon width={14} height={14} />
              </span>
              {f.label}
            </span>
          ))}
        </div>
      </Taste>

      {/* Circle icon → the field's leading icon */}
      <M
        step={STEP.tile}
        mid="empty-icon"
        a24={{ ...at([146, 8, 40, 40]), borderRadius: 20, backgroundColor: "var(--s-indigo-100)", color: "var(--s-indigo)", padding: 12 }}
        a26={{ ...at([148, 12, 40, 40]), borderRadius: 20, backgroundColor: "var(--o-muted)", color: "var(--o-muted-fg)", padding: 11 }}
        b={{ ...at([26, 72, 16, 16]), borderRadius: 4, backgroundColor: "transparent", color: "var(--ink4)", padding: 0 }}
        className="pointer-events-none"
      >
        <Ic slop={UserPlus} taste={IconInboxArrowDownFillDuo18} size={20} fill tasteClass="duo" />
      </M>

      {/* Big button → a compact action at the field's end */}
      <M
        step={STEP.tile}
        mid="empty-btn"
        a24={{ ...at([96, 126, 140, 30]), borderRadius: 9, boxShadow: "0 4px 12px -2px rgb(79 70 229 / 0.45)" }}
        a26={{ ...at([109, 114, 118, 36]), borderRadius: 8, boxShadow: "0 1px 2px rgb(0 0 0 / 0.08)" }}
        b={{ ...at([258, 110, 62, 30]), borderRadius: 8, boxShadow: "0 0 0 0 transparent" }}
      >
        <Slop step={STEP.tile} era="y24" className="sf flex items-center justify-center rounded-[inherit] bg-(--s-indigo) text-[13px] font-semibold text-white">
          + Install Skill
        </Slop>
        <Slop step={STEP.tile} era="y26" className="sf flex items-center justify-center gap-1.5 rounded-[inherit] bg-(--o-primary) text-[13.5px] font-medium text-(--o-primary-fg)">
          <Ic slop={Plus} taste={IconPlusFillDuo18} size={15} /> Add skill
        </Slop>
        <Taste step={STEP.tile}>
          <button type="button" onClick={copy} className="gbtn ft size-full rounded-[8px] text-[12.5px] font-medium">
            {copied ? "Copied" : "Copy"}
          </button>
        </Taste>
      </M>
    </M>
  );
}

/* ------------------------------------------------------------------ Stats */

// Three cards that each repeat "from last month" fuse into one flush bar with seams.
// The comparison is said once, each figure gets the shape behind it, and hovering reads
// any point of it.

const DAYS = ["Oct 26", "Oct 27", "Oct 28", "Oct 29", "Oct 30", "Oct 31", "Nov 1", "Nov 2", "Nov 3", "Nov 4", "Nov 5", "Nov 6", "Nov 7", "Nov 8", "Nov 9", "Nov 10", "Nov 11", "Nov 12", "Nov 13", "Nov 14", "Nov 15", "Nov 16", "Nov 17", "Nov 18"];
const PER_DAY = [3, 4, 2, 0, 2, 0, 0, 1, 1, 2, 1, 0, 2, 0, 1, 2, 0, 2, 0, 0, 0, 0, 4, 0];
const cumulative = (xs: number[]) => xs.reduce<number[]>((a, x) => [...a, (a.at(-1) ?? 0) + x], []);
const CORRECTIONS = cumulative(PER_DAY);
const TELLS_BY_DAY = DAYS.map((d) => (d === "Nov 17" ? 16 : d === "Nov 18" ? 27 : 0));

type Stat = { slop: string; label: string; icons: [typeof Bell, typeof IconPen3FillDuo18]; series: number[]; names: string[]; num: number; delta: string; slopDelta: string };
const STATS: Stat[] = [
  { slop: "Total Corrections", label: "Corrections, kept with their why", icons: [PenLine, IconPen3FillDuo18], series: CORRECTIONS, names: DAYS, num: CORRECTIONS.at(-1)!, delta: "+6 this week", slopDelta: "+20.1%" },
  { slop: "Slop Patterns", label: "Slop tells, each with a fix", icons: [Search, IconMagnifierFaceWorriedFillDuo18], series: TELLS_BY_DAY, names: DAYS, num: 27, delta: "2 eras", slopDelta: "+12.4%" },
  { slop: "Lines of Guidance", label: "Lines your agent reads", icons: [FileText, IconBookOpenFillDuo18], series: FILES.map((f) => f[1]), names: FILES.map((f) => f[0]), num: FILES.reduce((s, f) => s + f[1], 0), delta: "10 files", slopDelta: "+8.3%" },
];
const SEG_W = 1056 / 3;
const CARD_W = (1056 - 32) / 3;

export function Stats() {
  const narrow = useNarrow();
  return (
    <>
      <Taste step={STEP.compare} className="ft pointer-events-none">
        <span className="absolute top-0 left-0.5 text-[13px] text-(--ink3)">Three weeks of corrections, since October 26</span>
      </Taste>
      <M step={STEP.merge} a={{ ...at(narrow ? [0, 24, 336, 372] : [0, 24, 1056, 124]), borderRadius: 12, opacity: 0, boxShadow: SH.none }} b={{ ...at(narrow ? [0, 24, 336, 372] : [0, 24, 1056, 124]), borderRadius: 16, opacity: 1, boxShadow: SH.float }} className="bg-(--card)" />
      {STATS.map((s, i) => (
        <StatCell key={s.label} s={s} i={i} />
      ))}
      {[1, 2].map((i) => (
        narrow ? (
          <M key={i} step={STEP.merge} a={{ ...at([168, 24 + i * 136 - 6, 0, 1]), opacity: 0 }} b={{ ...at([16, 24 + i * 124, 304, 1]), opacity: 1 }} className="bg-(--hair)" />
        ) : (
          <M key={i} step={STEP.merge} a24={{ ...at([i * 360 - 12, 86, 1, 0]), opacity: 0 }} a26={{ ...at([i * (CARD_W + 16) - 8, 86, 1, 0]), opacity: 0 }} b={{ ...at([i * SEG_W, 40, 1, 92]), opacity: 1 }} className="bg-(--hair)" />
        )
      ))}
    </>
  );
}

function StatCell({ s, i }: { s: Stat; i: number }) {
  const [hover, setHover] = useState<number | null>(null);
  const SW = useNarrow() ? 116 : 150;
  const SPH = 80;
  const min = Math.min(...s.series);
  const max = Math.max(...s.series);
  const last = s.series.length - 1;
  const px = (j: number) => (j / last) * SW;
  const py = (v: number) => SPH - 3 - ((v - min) / (max - min || 1)) * (SPH - 10);
  const line = s.series.map((v, j) => `${j ? "L" : "M"}${px(j).toFixed(1)},${py(v).toFixed(1)}`).join(" ");
  const area = `${line} L${SW},${SPH} L0,${SPH} Z`;
  const dot = hover ?? last;
  const narrow = useNarrow();
  const radius = (narrow ? ["16px 16px 0 0", "0", "0 0 16px 16px"] : ["16px 0 0 16px", "0", "0 16px 16px 0"])[i];
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setHover(Math.round(Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * last));
  };
  const [SlopIcon, TasteIcon] = s.icons;
  const shown = useStep(STEP.compare);

  return (
    <M
      step={STEP.merge}
      mid={`stat-${i}`}
      a24={{ ...at(narrow ? [0, 24 + i * 136, 336, 124] : [i * 360, 24, 336, 124]), borderRadius: 12, backgroundColor: "var(--card)", boxShadow: SH.slopSm }}
      a26={{ ...at(narrow ? [0, 24 + i * 136, 336, 124] : [i * (CARD_W + 16), 24, CARD_W, 124]), borderRadius: 12, backgroundColor: "var(--o-card)", boxShadow: SH.card }}
      b={{ ...at(narrow ? [0, 24 + i * 124, 336, 124] : [i * SEG_W, 24, SEG_W, 124]), borderRadius: radius, backgroundColor: "transparent", boxShadow: SH.none }}
    >
      <Slop step={STEP.compare} era="y24" className="px-5 pt-[18px]">
        <div className="sf text-[11px] font-semibold tracking-[0.09em] text-(--s-gray) uppercase">{s.slop}</div>
        <span className="absolute top-3.5 right-4 grid size-[34px] place-items-center rounded-full bg-(--s-indigo-100) text-(--s-indigo)">
          <Ic slop={SlopIcon} taste={TasteIcon} size={16} tasteClass="duo" />
        </span>
        <div className="sh mt-3 text-[26px] text-(--ink)">{s.num.toLocaleString("en-US")}</div>
        <div className="sf absolute right-5 bottom-[16px] left-5 flex items-center gap-1 text-[12px] text-(--s-gray)">
          <span className="font-semibold text-(--s-green)">↑ {s.slopDelta}</span>
          from last month
          <span className="ml-auto flex items-center gap-0.5 font-semibold text-(--s-indigo)">
            View Report <Ic slop={ArrowRight} taste={IconChevronRightFillDuo18} size={12} />
          </span>
        </div>
      </Slop>
      <Slop step={STEP.compare} era="y26" className="sf px-6 pt-5">
        <div className="flex items-center justify-between text-[14px] font-medium tracking-[-0.01em] text-(--o-fg)">
          {s.slop.charAt(0) + s.slop.slice(1).toLowerCase()}
          <Ic slop={SlopIcon} taste={TasteIcon} size={16} tasteClass="duo" className="text-(--o-muted-fg)" />
        </div>
        <div className="sh mt-3 text-[26px] text-(--o-fg)">{s.num.toLocaleString("en-US")}</div>
        <div className="mt-1 text-[12px] text-(--o-muted-fg)">
          <span className="font-medium text-(--o-emerald)">{s.slopDelta}</span> from last month
        </div>
      </Slop>
      <Taste step={STEP.compare} className="ft px-5 pt-[18px]">
        <div className="flex h-5 items-center gap-1.5 text-[13px] text-(--ink3)">
          <span className="duo" style={{ color: [HUE.red, HUE.orange, HUE.blue][i] }}>
            <TasteIcon width={14} height={14} />
          </span>
          <Fresh text={hover === null ? s.label : s.names[hover]} />
        </div>
        <div className="absolute bottom-[22px] left-5 flex items-center gap-2">
          <Flow value={hover === null ? s.num : s.series[hover]} format={(v) => v.toLocaleString("en-US")} className="text-[30px] leading-none font-semibold tracking-[-0.03em] text-(--ink) tabular-nums" />
          <span className="shrink-0 rounded-full bg-(--good-soft) px-1.5 py-[2px] text-[11.5px] font-medium text-(--good) tabular-nums" style={{ opacity: hover === null ? 1 : 0, transition: "opacity 200ms ease" }}>
            {s.delta}
          </span>
        </div>
        <div className="absolute top-[22px] right-5 cursor-crosshair" style={{ width: SW, height: SPH }} onPointerMove={onMove} onPointerLeave={() => setHover(null)}>
          <svg key={String(shown)} width={SW} height={SPH} className="overflow-visible">
            <path d={area} fill="var(--ink)" opacity={0.035} className="bloom" style={{ animationDelay: `${500 + i * 90}ms` }} />
            <path d={line} pathLength={1} fill="none" stroke="var(--ink4)" strokeWidth={1.4} strokeLinejoin="round" strokeLinecap="round" className="draw" style={{ animationDelay: `${140 + i * 90}ms` }} />
            {hover !== null && <line x1={px(hover)} x2={px(hover)} y1={0} y2={SPH} stroke="var(--hair)" strokeWidth={1} />}
            <circle cx={px(dot)} cy={py(s.series[dot])} r={3.2} fill="var(--accent)" stroke="var(--card)" strokeWidth={1.6} className="bloom" style={{ transition: "cx 160ms ease, cy 160ms ease", animationDelay: `${1000 + i * 90}ms`, animationDuration: "300ms" }} />
          </svg>
        </div>
      </Taste>
    </M>
  );
}

/* ------------------------------------------------------------------ Settings */

// Every switch has a sentence under it explaining what it does. The taste version says
// what you'll actually get, and each toggle's track stretches into the choices the
// sentence was describing, its knob becoming the thumb.

const SEG = { x: 336 - 18 - 166, w: 166, h: 28 };
const ROWS = [
  {
    slop24: ["Auto-Install", "Every agent — set up instantly."],
    slop26: ["Install globally", "Available in every project — automatically."],
    label: "Agent",
    icon: IconUserLaptopFillDuo18,
    hue: HUE.blue,
    y: 62,
    levels: ["Claude", "Codex", "Other"],
    widths: [56, 52, 52],
    outcome: ["Copy the folder into ~/.claude/skills", "Copy the folder into ~/.agents/skills", "Point your AGENTS.md at SKILL.md"],
  },
  {
    slop24: ["Smart Updates", "Real-time rules — the moment they drop."],
    slop26: ["Automatic updates", "Get notified when new rules drop — instantly."],
    label: "Updates",
    icon: IconRefresh2FillDuo18,
    hue: HUE.green,
    y: 128,
    levels: ["Watch", "Releases", "Off"],
    widths: [54, 64, 42],
    outcome: ["GitHub tells you when a rule lands", "Only when a version is tagged", "Pull whenever you like"],
  },
];

export function Settings() {
  const [pick, setPick] = useState<[number, number]>([0, 0]);
  const set = (i: number, j: number) => setPick((p) => (i ? [p[0], j] : [j, p[1]]));

  return (
    <M
      step={STEP.outcomes}
      mid="cell-settings"
      a24={{ ...at([0, 0, 336, 168]), borderRadius: 12, backgroundColor: "var(--card)", boxShadow: SH.slopSm }}
      a26={{ ...at([0, 0, 336, 168]), borderRadius: 12, backgroundColor: "var(--o-card)", boxShadow: SH.card }}
      b={{ ...at([0, 0, 336, 200]), ...TILE_B }}
    >
      <Slop step={STEP.outcomes} era="y24">
        <span className="absolute top-[14px] left-4 grid size-8 place-items-center rounded-[9px] bg-(--s-indigo-100) text-(--s-indigo)">
          <Ic slop={Bell} taste={IconRefresh2FillDuo18} size={16} tasteClass="duo" />
        </span>
        <div className="sh absolute top-[12px] left-[58px] text-[14.5px] text-(--ink)">Integration Settings</div>
        <div className="sf absolute top-[31px] left-[58px] text-[12px] text-(--s-gray)">Manage your integrations — all in one place.</div>
        <div className="absolute top-[56px] right-0 left-0 h-px bg-(--s-border)" />
        {ROWS.map((r, i) => (
          <div key={r.label} className="sf absolute left-4 w-[236px]" style={{ top: [58, 114][i] }}>
            <div className="text-[13.5px] font-semibold text-(--ink)">{r.slop24[0]}</div>
            <div className="sl text-[12px] text-(--s-gray)">{r.slop24[1]}</div>
          </div>
        ))}
      </Slop>
      <Slop step={STEP.outcomes} era="y26" className="sf">
        <div className="sh absolute top-[14px] left-4 text-[15px] text-(--o-fg)">Preferences</div>
        <div className="absolute top-[35px] left-4 text-[13px] text-(--o-muted-fg)">Configure how the skill is installed — your way.</div>
        <div className="absolute top-[58px] right-4 left-4 h-px bg-(--o-border)" />
        {ROWS.map((r, i) => (
          <div key={r.label} className="absolute left-4 w-[236px]" style={{ top: [66, 124][i] }}>
            <div className="text-[13.5px] font-medium text-(--o-fg)">{r.slop26[0]}</div>
            <div className="sl text-[12px] text-(--o-muted-fg)">{r.slop26[1]}</div>
          </div>
        ))}
      </Slop>
      <Taste step={STEP.outcomes} className="ft">
        <div className="absolute top-[13px] right-4 left-5 flex h-6 items-center gap-2.5">
          <span className="duo" style={{ color: HUE.violet }}>
            <IconInboxArrowDownFillDuo18 width={16} height={16} />
          </span>
          <span className="text-[14px] font-medium tracking-[-0.01em] text-(--ink)">Install</span>
        </div>
        <TilePanel />
        <div className="absolute top-[118px] right-5 left-5 h-px bg-(--hair)" />
        {ROWS.map((r, i) => (
          <div key={r.label}>
            <div className="absolute left-5 flex items-center gap-2 text-[14px] font-medium text-(--ink)" style={{ top: r.y + 5 }}>
              <span className="duo" style={{ color: r.hue }}>
                <r.icon width={16} height={16} />
              </span>
              {r.label}
            </div>
            <div className="absolute left-5 h-5 text-[12.5px] whitespace-nowrap text-(--ink3)" style={{ top: r.y + 32 }}>
              <Fresh text={r.outcome[pick[i]]} />
            </div>
          </div>
        ))}
      </Taste>

      {ROWS.map((r, i) => {
        const on = pick[i] !== 2;
        const slopY = [60, 116][i];
        const xs = r.widths.map((_, j) => 3 + r.widths.slice(0, j).reduce((a, b) => a + b, 0));
        return (
          <div key={r.label}>
            <M
              step={STEP.toggles}
              mid={`set-track-${i}`}
              a24={{ ...at([276, slopY + 4, 44, 24]), borderRadius: 12, backgroundColor: on ? "var(--s-indigo)" : "var(--s-border)", boxShadow: "inset 0 0 0 0 transparent" }}
              a26={{ ...at([284, slopY + 6, 36, 20]), borderRadius: 10, backgroundColor: on ? "var(--o-primary)" : "var(--o-border)", boxShadow: "inset 0 0 0 0 transparent" }}
              b={{ ...at([SEG.x, r.y, SEG.w, SEG.h]), borderRadius: 9, backgroundColor: "var(--well)", boxShadow: "inset 0 0 0 1px var(--hair)" }}
            />
            <M
              step={STEP.toggles}
              a24={{ ...at([276 + (on ? 22 : 2), slopY + 6, 20, 20]), borderRadius: 10 }}
              a26={{ ...at([284 + (on ? 18 : 2), slopY + 8, 16, 16]), borderRadius: 8 }}
              b={{ ...at([SEG.x + xs[pick[i]], r.y + 3, r.widths[pick[i]], SEG.h - 6]), borderRadius: 7 }}
              className="bg-white shadow-[0_0_0_0.5px_rgb(0_0_0/0.1),0_1px_2px_rgb(0_0_0/0.1),0_2px_6px_-2px_rgb(0_0_0/0.1)] dark:bg-[#34353b]!"
            />
            <Slop step={STEP.toggles} style={at([276, slopY + 4, 44, 24])}>
              <Switch checked={on} onCheckedChange={(next) => set(i, next ? 0 : 2)} aria-label={r.label} className="block size-full cursor-pointer" />
            </Slop>
            <Taste step={STEP.toggles} style={at([SEG.x, r.y, SEG.w, SEG.h])}>
              <SegmentedControl value={r.levels[pick[i]]} onValueChange={(v) => v && set(i, r.levels.indexOf(v))} aria-label={r.label} className="ft flex size-full p-[3px]">
                {r.levels.map((l, j) => (
                  <SegmentedControlItem
                    key={l}
                    value={l}
                    className={`relative shrink-0 rounded-[7px] text-[12.5px] font-medium text-(--ink3) hover:text-(--ink2) data-checked:text-(--ink) ${ease}`}
                    style={{ width: r.widths[j] }}
                  >
                    {l}
                  </SegmentedControlItem>
                ))}
              </SegmentedControl>
            </Taste>
          </div>
        );
      })}
    </M>
  );
}

