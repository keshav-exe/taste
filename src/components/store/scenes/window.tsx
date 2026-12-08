"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

// Every scene is a small product, drawn at one fixed size (W wide) in an app window, then
// scaled to whatever room it gets. Scaling keeps a phone showing the same screen, smaller.

export const W = 1120;
/** The height to reserve before a scene is measured; scenes take their content's height. */
export const H = 660;

export function Window({ title, actions, className, children }: { title: string; actions?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <div className="flex flex-col overflow-hidden rounded-[14px] bg-(--panel) shadow-(--lift-shadow)">
      <div className="relative flex h-10 shrink-0 items-center border-b border-(--hair) px-4">
        <span aria-hidden className="flex gap-1.5">
          {[0, 1, 2].map((i) => (
            <span key={i} className="size-2.5 rounded-full bg-(--well) shadow-[inset_0_0_0_1px_var(--hair)]" />
          ))}
        </span>
        <span className="absolute left-1/2 -translate-x-1/2 font-mono text-[12px] text-(--ink3)">{title}</span>
        {actions && <div className="ml-auto flex items-center">{actions}</div>}
      </div>
      <div className={cn("relative", className)}>{children}</div>
    </div>
  );
}

/** Scales a W-wide scene to the width it is given (never above 1×), and takes its scaled height. */
export function SceneFit({ children, className }: { children: ReactNode; className?: string }) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  // Unknown until measured: the server's HTML holds the space by aspect ratio and keeps the
  // scene hidden, so it never flashes at full size before it scales down.
  const [fit, setFit] = useState<{ k: number; h: number } | null>(null);
  useLayoutEffect(() => {
    const o = outer.current!;
    const i = inner.current!;
    const measure = () => setFit({ k: Math.min(1, o.clientWidth / W), h: i.offsetHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(o);
    ro.observe(i);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={outer} className={cn("relative w-full", className)} style={fit ? { height: fit.h * fit.k } : { aspectRatio: `${W} / ${H}`, maxHeight: H }}>
      <div ref={inner} className="absolute top-0 left-1/2 origin-top" style={{ width: W, translate: "-50% 0", scale: String(fit?.k ?? 1), visibility: fit ? undefined : "hidden" }}>
        {children}
      </div>
    </div>
  );
}
