import "server-only";
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import type { Slug } from "./catalogue";

// Every style's files as they ship, read from skills/. The studio tunes
// SKILL.md; the rest (references, components) install as they are.

export type SkillFile = { path: string; lines: number };

const ROOT = path.join(process.cwd(), "skills");

function walk(slug: Slug) {
  const dir = path.join(ROOT, slug);
  const out: string[] = [];
  const go = (d: string) => {
    for (const name of readdirSync(d).sort()) {
      if (name.startsWith(".")) continue;
      const full = path.join(d, name);
      if (statSync(full).isDirectory()) go(full);
      else out.push(path.relative(dir, full));
    }
  };
  go(dir);
  // SKILL.md first, then references, then assets.
  const rank = (p: string) => (p === "SKILL.md" ? 0 : p.startsWith("references/") ? 1 : 2);
  return out.sort((a, b) => rank(a) - rank(b) || a.localeCompare(b));
}

const read = (slug: Slug, file: string) => readFileSync(path.join(ROOT, slug, file), "utf8");

export function skillFiles(slug: Slug): SkillFile[] {
  return walk(slug).map((p) => ({ path: p, lines: read(slug, p).split("\n").length }));
}

/** A style's SKILL.md as it ships. */
export function skillSource(slug: Slug): string {
  return read(slug, "SKILL.md");
}

/** Every file in a style, with its contents, for an install. */
export function skillTree(slug: Slug): { path: string; content: string }[] {
  return walk(slug).map((p) => ({ path: p, content: read(slug, p) }));
}
