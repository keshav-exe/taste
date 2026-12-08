import type { Metadata } from "next";
import Link from "next/link";
import { Column, Footer, Header } from "@/components/store/chrome";
import { CopyCommand } from "@/components/store/copy-command";
import { Faq } from "@/components/store/faq";
import { HowItWorks } from "@/components/store/how-it-works";
import { Showcase } from "@/components/store/showcase";
import { Layers, StyleCard } from "@/components/store/styles";
import { presetOf, SKILLS } from "@/lib/catalogue";
import { INSTALL, REPO_URL } from "@/lib/install";
import { DESCRIPTION, SITE_URL, TAGLINE } from "@/lib/site";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const C = ({ children }: { children: string }) => <code className="rounded-[6px] bg-(--well) px-1.5 py-0.5 font-mono text-[0.88em] text-(--ink2)">{children}</code>;

const FAQ = [
  {
    q: "What is taste?",
    a: "A small catalogue of UI styles for coding agents. Each style is a skill: a SKILL.md your agent reads before it writes interface code, with the references and components the style is built from. You pick a style, make it yours in the studio, and your agent builds in it.",
  },
  {
    q: "What does the studio change?",
    a: "The SKILL.md itself. Every option rewrites lines of the file, every rule can be switched off, and your own rules go at the top, where they win. You can also edit the file by hand. The preview shows the options that change the look; the file shows all of them.",
  },
  {
    q: "Where is my copy saved?",
    a: "In its link and in your browser. There's no account. Send the link to a teammate and they open the same copy, or install it straight from the link.",
  },
  {
    q: "Do I get updates to the style?",
    a: (
      <>
        Install from your studio link again: your options and rules are applied to the latest version of the style. A file you rewrote by hand stays exactly as you wrote it.
      </>
    ),
  },
  {
    q: "How does it work with ui-sdk?",
    a: "ui-sdk gives your agent components that handle keyboard, focus, ARIA and forms, with no styles at all. A taste style decides how they look, move and read. dew is built on ui-sdk; the others work in any React project, with ui-sdk as the recommended base.",
  },
  {
    q: "How is this different from a theme generator?",
    a: "A theme generator gives you CSS variables for components you already have. Your agent still decides the layout, the motion, the copy and which component to reach for, and it decides the same way it does for everyone. A taste style is a skill your agent reads before it writes UI. It carries the tokens too, then the materials, the components, how things move and read, and a review the agent runs on its own work.",
  },
  {
    q: "Is it a component library?",
    a: "No. taste adds nothing to your bundle. A style's components are source files your agent copies into the project when it builds in that style.",
  },
  {
    q: "What's the core skill?",
    a: (
      <>
        <C>taste</C> has no look of its own. It&apos;s the procedure, the rules that hold in any design system and the review, and every style loads it. Use it alone to keep your own design system and still ship work with taste.
      </>
    ),
  },
  {
    q: "Which agents does it support?",
    a: "Any agent that reads SKILL.md, including Claude Code, Codex, Cursor and OpenCode.",
  },
  {
    q: "Is it free?",
    a: "Yes. The styles are open source under the MIT license, and the studio is free to use.",
  },
];

const H2 = "text-[32px] leading-[1.1] font-semibold tracking-[-0.03em] text-balance text-(--ink) sm:text-[40px]";

export default function Home() {
  const ld = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "taste",
    description: DESCRIPTION,
    url: SITE_URL,
    itemListElement: SKILLS.map((s, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: { "@type": "SoftwareSourceCode", name: s.slug, description: s.pitch, url: presetOf(s.slug) ? `${SITE_URL}/studio/${presetOf(s.slug)}` : `${REPO_URL}/tree/main/skills/${s.slug}`, codeRepository: REPO_URL, license: "https://opensource.org/license/mit", isAccessibleForFree: true },
    })),
  };
  const styles = SKILLS.filter((s) => s.kind === "style");
  const core = SKILLS.find((s) => s.kind === "core")!;

  return (
    <>
      <Header />
      <main>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />

        <Column className="flex flex-col items-center pt-20 pb-14 text-center sm:pt-28 sm:pb-16">
          <h1 className="ft max-w-[760px] text-[44px] leading-[1.02] font-semibold tracking-[-0.045em] text-balance text-(--ink) sm:text-[68px]">{TAGLINE}</h1>
          <p className="mt-5 max-w-[540px] text-[17px] leading-[1.55] text-pretty text-(--ink3)">{DESCRIPTION}</p>
          <div className="mt-8 flex w-full max-w-[520px] flex-col items-stretch gap-2.5 sm:flex-row sm:items-center">
            <Link href="/studio" className="gbtn flex h-10 shrink-0 items-center justify-center rounded-ctl-12 px-4 text-[14px] font-medium">
              Open the studio
            </Link>
            <CopyCommand command={INSTALL} className="flex-1" />
          </div>
        </Column>

        <Column>
          <Showcase />
        </Column>

        <Column className="mt-36 grid gap-x-16 gap-y-8 lg:grid-cols-[340px_minmax(0,1fr)]">
          <div className="grid content-start gap-3">
            <h2 className={H2}>A theme is one layer. A style is all of them.</h2>
            <p className="text-[17px] leading-[1.55] text-pretty text-(--ink3)">
              Recolour shadcn and your agent still guesses at everything else, so every screen it builds looks like every other agent&apos;s. A style is a skill it reads before it writes UI, and it covers the parts a theme can&apos;t reach.
            </p>
          </div>
          <Layers />
        </Column>

        <Column className="mt-36">
          <div className="mb-10 grid gap-3">
            <h2 id="styles" className={`${H2} scroll-mt-24`}>
              Pick a style
            </h2>
            <p className="max-w-[600px] text-[17px] leading-[1.55] text-pretty text-(--ink3)">
              Every card below is built in its style, down to the chip and the hologram. Open one in the studio, change what doesn&apos;t fit your product, and install your copy.
            </p>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2">
            {styles.map((s) => (
              <StyleCard key={s.slug} skill={s} />
            ))}
            <li className="shell rounded-ctl-20 p-1.5">
              <a href={`${REPO_URL}/tree/main/skills/${core.slug}`} target="_blank" rel="noreferrer" className="panel group flex h-full flex-col rounded-ctl-14 p-5">
                <p className="flex items-baseline gap-2.5">
                  <span className="ft text-[20px] font-semibold tracking-[-0.03em] text-(--ink)">{core.name}</span>
                  <span className="text-[13px] text-(--ink4)">for your own design system</span>
                </p>
                <p className="mt-1 text-[14.5px] leading-[1.5] text-pretty text-(--ink3)">Already have a design system? Install the core alone. It brings the procedure and the review every style is built on, and uses your tokens.</p>
                <ul className="mt-4 grid gap-1.5 text-[13.5px] leading-[1.45] text-(--ink2)">
                  {core.rules.slice(0, 4).map((r) => (
                    <li key={r} className="flex gap-2.5">
                      <span aria-hidden className="mt-[0.6em] size-1 shrink-0 rounded-full bg-(--ink4)" />
                      {r}
                    </li>
                  ))}
                </ul>
                <span className="mt-auto pt-5 text-[13.5px] font-medium text-(--ink3) transition-colors group-hover:text-(--ink)">Read the skill →</span>
              </a>
            </li>
          </ul>
        </Column>

        <Column className="mt-36">
          <h2 id="how" className={H2}>
            How it works
          </h2>
          <div className="mt-10">
            <HowItWorks />
          </div>
        </Column>

        <Column className="mt-36 grid gap-x-16 gap-y-8 lg:grid-cols-[280px_minmax(0,1fr)]">
          <h2 id="faq" className={H2}>
            FAQ
          </h2>
          <Faq items={FAQ} />
        </Column>
      </main>
      <Footer />
    </>
  );
}
