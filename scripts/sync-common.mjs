#!/usr/bin/env node
// Copies common.md into every design skill between the markers. Not published.
// Run after editing common.md:  node scripts/sync-common.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const block = readFileSync(join(root, "common.md"), "utf8").trim();
const START = "<!-- common:start (from common.md, run scripts/sync-common.mjs) -->";
const END = "<!-- common:end -->";
const wrapped = `${START}\n${block}\n${END}`;

// Where the block goes when a file doesn't have it yet: before the first of these headings.
const anchors = { taste: "## Review checklist", "ink-taste": "## Never", "dew-taste": "## Never", "toplight-taste": "## Never", "chamfer-taste": "## Never", "mdxcn-taste": "## Never" };

for (const [skill, anchor] of Object.entries(anchors)) {
  const file = join(root, "skills", skill, "SKILL.md");
  let s = readFileSync(file, "utf8");
  const re = new RegExp(`${START.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}[\\s\\S]*?${END}`);
  if (re.test(s)) s = s.replace(re, () => wrapped);
  else {
    const i = s.indexOf(`\n${anchor}`);
    if (i < 0) throw new Error(`${skill}: no "${anchor}" heading to insert before`);
    s = `${s.slice(0, i + 1)}${wrapped}\n\n${s.slice(i + 1)}`;
  }
  writeFileSync(file, s);
  console.log("synced", skill);
}
