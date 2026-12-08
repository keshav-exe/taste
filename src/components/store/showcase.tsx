"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { presetOf, SKILLS, type Slug } from "@/lib/catalogue";
import { cn } from "@/lib/utils";
import { DeployProvider } from "./deploy/model";
import { Scene } from "./scenes";

// The landing's centrepiece: one dashboard in every style. taste isn't a style, so it isn't
// here. The state lives above the scenes, so a traffic split or a running ship carries over,
// and the outgoing style fades out over the incoming one so the switch reads as one surface
// changing its look. The switcher rides the bottom of the viewport while the window shows.

const STYLES = SKILLS.filter((s) => s.slug !== "taste");
const EASE = [0.32, 0.72, 0, 1] as const;

export function Showcase() {
  const [slug, setSlug] = useState<Slug>(STYLES[0].slug);
  const reduce = useReducedMotion();
  const fade = reduce ? { duration: 0 } : { duration: 0.5, ease: EASE };
  return (
    <DeployProvider>
      <div className="grid">
        <AnimatePresence initial={false}>
          <motion.div
            key={slug}
            className="col-start-1 row-start-1"
            initial={{ opacity: 0, filter: "blur(6px)" }}
            animate={{ opacity: 1, filter: "blur(0px)", transitionEnd: { filter: "none" } }}
            exit={{ opacity: 0, filter: "blur(6px)", pointerEvents: "none" }}
            transition={fade}
          >
            <Scene slug={slug} />
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="pointer-events-none sticky bottom-4 z-30 mt-5 flex justify-center sm:bottom-6">
        <div role="group" aria-label="Style" className="dock pointer-events-auto flex max-w-full gap-0.5 overflow-x-auto rounded-full p-1 [scrollbar-width:none]">
          {STYLES.map((s) => (
            <button
              key={s.slug}
              type="button"
              aria-pressed={slug === s.slug}
              onClick={() => setSlug(s.slug)}
              className={cn(
                "relative shrink-0 rounded-full px-3.5 py-1.5 text-[13.5px] font-medium whitespace-nowrap transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-(--accent-ring) sm:px-4 sm:text-[14px]",
                slug === s.slug ? "text-(--background)" : "text-(--ink3) hover:text-(--ink)",
              )}
            >
              {slug === s.slug && <motion.span layoutId="style-pill" className="absolute inset-0 rounded-full bg-(--ink)" transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 500, damping: 40 }} />}
              <span className="relative">{s.name}</span>
            </button>
          ))}
          {presetOf(slug) && <span aria-hidden className="mx-1 my-2 w-px shrink-0 bg-(--hair)" />}
          {presetOf(slug) && <Link href={`/studio/${presetOf(slug)}`} className="shrink-0 rounded-full px-3.5 py-1.5 text-[13.5px] font-medium whitespace-nowrap text-(--ink) transition-colors duration-200 outline-none hover:bg-(--well) focus-visible:ring-2 focus-visible:ring-(--accent-ring) sm:px-4 sm:text-[14px]">
            Tune {STYLES.find((s) => s.slug === slug)!.name}
          </Link>}
        </div>
      </div>
    </DeployProvider>
  );
}
