import Link from "next/link";
import { IconEyeOpenFillDuo18 } from "nucleo-ui-essential-fill-duo-18";
import type { ReactNode } from "react";
import { getStars } from "@/lib/github";
import { NPM_URL, REPO_URL } from "@/lib/install";
import { cn } from "@/lib/utils";
import { GitHubMark, StoreNav } from "./nav";

// The library's frame: the header bar, the 1200px column, and a footer that ends the page
// on the wordmark set large.

export function Column({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("mx-auto w-full max-w-300 px-4 sm:px-8", className)}>{children}</div>;
}

/** The bar sticks in the flow, so the page starts right under it. */
export async function Header() {
  return <StoreNav stars={await getStars()} />;
}

const FOOT = [
  { href: "/#styles", label: "Styles" },
  { href: "/studio", label: "Studio" },
  { href: NPM_URL, label: "npm", external: true },
];

export function Footer() {
  return (
    <footer className="mt-40 overflow-hidden border-t border-(--hair)">
      <Column className="flex flex-wrap items-center gap-x-6 gap-y-3 pt-8">
        <Link href="/" className="ft flex items-center gap-2 text-[16px] font-semibold tracking-[-0.02em] text-(--ink)">
          <span className="duo" style={{ color: "var(--vivid-blue)" }}>
            <IconEyeOpenFillDuo18 width={18} height={18} />
          </span>
          taste
        </Link>
        <nav aria-label="Footer" className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[14px] text-(--ink3) sm:ml-auto">
          {FOOT.map((l) =>
            l.external ? (
              <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className="transition-colors hover:text-(--ink)">
                {l.label}
              </a>
            ) : (
              <Link key={l.href} href={l.href} className="transition-colors hover:text-(--ink)">
                {l.label}
              </Link>
            ),
          )}
          <span aria-hidden className="h-4 w-px bg-(--hair)" />
          <a href={REPO_URL} target="_blank" rel="noreferrer" aria-label="GitHub" className="transition-colors hover:text-(--ink)">
            <GitHubMark size={17} />
          </a>
        </nav>
      </Column>

      <Column>
        <p aria-hidden className="ft mt-10 mb-6 text-[clamp(120px,44vw,540px)] leading-[0.78] font-semibold tracking-[-0.06em] text-(--ink) select-none sm:mt-14">
          taste
        </p>
      </Column>

      <Column className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 pt-2 pb-8 text-[13px] text-(--ink4)">
        <span>MIT License</span>
        <span>
          Built by{" "}
          <a href="https://kshv.me" className="text-(--ink3) transition-colors hover:text-(--ink)">
            Keshav
          </a>
        </span>
      </Column>
    </footer>
  );
}

/** A preview's stage: neutral, pressed one step into the page, the scene centred on it. */
export function Stage({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("stage flex items-center justify-center overflow-hidden rounded-ctl-14 px-4", className)}>{children}</div>;
}
