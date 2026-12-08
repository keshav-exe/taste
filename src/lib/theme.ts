"use client";

import { useEffect, useState } from "react";

// The page follows the system until you pick a side. The pick is a data-theme on <html>,
// which flips color-scheme, so every light-dark() token, the Toplight tokens and the
// glass beads follow it. A tiny script in the layout sets it before first paint.

export const THEME_KEY = "taste-theme";

/** Runs in <head> before paint, so a saved pick never flashes the other theme. */
export const THEME_SCRIPT = `try{var t=localStorage.getItem("${THEME_KEY}");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;

export function isDark() {
  const t = document.documentElement.dataset.theme;
  if (t === "dark") return true;
  if (t === "light") return false;
  return matchMedia("(prefers-color-scheme: dark)").matches;
}

/** Whether the page is dark right now, following both the system and the pick. */
export function useDark() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const read = () => setDark(isDark());
    read();
    const q = matchMedia("(prefers-color-scheme: dark)");
    q.addEventListener("change", read);
    const mo = new MutationObserver(read);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => {
      q.removeEventListener("change", read);
      mo.disconnect();
    };
  }, []);
  return dark;
}

export function setTheme(dark: boolean) {
  const t = dark ? "dark" : "light";
  // If the pick matches the system, forget it, so the page goes back to following it.
  const system = matchMedia("(prefers-color-scheme: dark)").matches;
  if (dark === system) {
    delete document.documentElement.dataset.theme;
    try {
      localStorage.removeItem(THEME_KEY);
    } catch {}
  } else {
    document.documentElement.dataset.theme = t;
    try {
      localStorage.setItem(THEME_KEY, t);
    } catch {}
  }
}
