"use client";

import { IconDarkLightFillDuo18 } from "nucleo-ui-essential-fill-duo-18";
import { useEffect, useRef, useState } from "react";
import { REPO_URL } from "@/lib/install";
import { setTheme, useDark } from "@/lib/theme";

// The header is the wordmark on the left and two buttons on the right: the repo with its stars, and the theme. The page
// under it goes soft through a progressive blur once you scroll, instead of meeting a line.

export function GitHubMark({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12 .5C5.65.5.5 5.65.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.36-3.87-1.36-.53-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}

/** Three blur steps, each masked to a band a little lower than the last. */
const BLUR = [
  [1, 0, 45],
  [3, 20, 70],
  [8, 40, 100],
] as const;

const compact = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });

/** The repo, with its stars in yellow. */
export function GitHubStars({ stars }: { stars: number | null }) {
  return (
    <a href={REPO_URL} target="_blank" rel="noreferrer" aria-label={stars === null ? "GitHub" : `GitHub, ${stars} stars`} className="bar-stars">
      <GitHubMark size={16} />
      {stars !== null && (
        <span className="bar-stars-count">
          <svg width="13" height="13" viewBox="0 0 16 16" aria-hidden>
            <path d="M8 1.2l2.05 4.3 4.7.6-3.45 3.25.88 4.65L8 11.75 3.82 14l.88-4.65L1.25 6.1l4.7-.6Z" fill="currentColor" />
          </svg>
          {compact.format(stars)}
        </span>
      )}
    </a>
  );
}

/** The site's light or dark. The studio preview follows it too. */
export function ThemeToggle() {
  const dark = useDark();
  return (
    <button type="button" onClick={() => setTheme(!dark)} aria-label={dark ? "Switch to light" : "Switch to dark"} className="bar-icon">
      <span className="duo block transition-[rotate] duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none" style={{ rotate: dark ? "180deg" : "0deg" }}>
        <IconDarkLightFillDuo18 width={18} height={18} />
      </span>
    </button>
  );
}

export function StoreNav({ stars }: { stars: number | null }) {
  const sentinel = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setScrolled(!e.isIntersecting));
    io.observe(sentinel.current!);
    return () => io.disconnect();
  }, []);

  return (
    <>
      <div ref={sentinel} aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-2" />
      <header className="bar sticky top-0 z-40" data-scrolled={scrolled || undefined}>
        <div aria-hidden className="bar-blur">
          {BLUR.map(([px, from, to]) => (
            <span key={px} style={{ backdropFilter: `blur(${px}px)`, WebkitBackdropFilter: `blur(${px}px)`, maskImage: `linear-gradient(to bottom, black ${from}%, transparent ${to}%)` }} />
          ))}
        </div>
        <div className="relative flex h-(--nav-h) items-center justify-between gap-1.5 px-3 sm:px-4">
          <a href="/" className="rounded-md px-1.5 py-1 text-sm font-medium tracking-tight text-(--ink) outline-offset-2 focus-visible:outline-2">
            taste <span className="opacity-55">by kshv</span>
          </a>
          <div className="flex items-center gap-1.5">
            <GitHubStars stars={stars} />
            <ThemeToggle />
          </div>
        </div>
      </header>
    </>
  );
}
