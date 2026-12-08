#!/usr/bin/env node
// taste: install the skills in this package where your agent reads them.
// No dependencies. `npx @kshv/taste add ink-taste` copies skills/ink-taste into ./.claude/skills.
import { cpSync, existsSync, readFileSync, readdirSync, rmSync, mkdirSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SKILLS = path.join(ROOT, "skills");
const { version } = JSON.parse(readFileSync(path.join(ROOT, "package.json"), "utf8"));

/** Where each agent reads skills: [project folder, global folder]. */
const AGENTS = {
  claude: [".claude/skills", ".claude/skills"],
  codex: [".agents/skills", ".codex/skills"],
  agents: [".agents/skills", ".agents/skills"],
};

const HELP = `taste ${version}
Design taste for coding agents, on top of ui-sdk.

Usage
  npx @kshv/taste list
  npx @kshv/taste add <skill...> [options]
  npx @kshv/taste add --all [options]
  npx @kshv/taste add <studio link> [options]

Options
  -a, --agent <name>   claude (default), codex or agents. Repeat for several.
  -g, --global         install for your user (~/.claude/skills) instead of this project
      --all            install every skill
  -f, --force          overwrite a skill that is already installed
  -h, --help           show this
  -v, --version        show the version

Examples
  npx @kshv/taste add taste ink-taste
  npx @kshv/taste add --all -g
  npx @kshv/taste add dew-taste -a claude -a codex
  npx @kshv/taste add "https://taste.kshv.me/studio/dew-taste?t=..."

Prefer the skills CLI? npx skills add keshav-exe/taste
`;

function fail(message) {
  console.error(`taste: ${message}`);
  process.exit(1);
}

function readSkills() {
  return readdirSync(SKILLS, { withFileTypes: true })
    .filter((d) => d.isDirectory() && existsSync(path.join(SKILLS, d.name, "SKILL.md")))
    .map((d) => {
      const head = readFileSync(path.join(SKILLS, d.name, "SKILL.md"), "utf8");
      const raw = /^description:\s*(?:>-?\s*\n((?:\s+.*\n?)+)|(.*))/m.exec(head);
      const text = (raw?.[1] ?? raw?.[2] ?? "").replace(/\s+/g, " ").trim();
      const first = text.split(/(?<=\.)\s/)[0];
      return { name: d.name, summary: first.length > 90 ? `${first.slice(0, 89).trimEnd()}…` : first };
    });
}

function parse(argv) {
  const out = { cmd: undefined, names: [], agents: [], global: false, all: false, force: false };
  const args = [...argv];
  while (args.length) {
    const a = args.shift();
    if (a === "-h" || a === "--help") out.cmd = "help";
    else if (a === "-v" || a === "--version") out.cmd = "version";
    else if (a === "-g" || a === "--global") out.global = true;
    else if (a === "-f" || a === "--force") out.force = true;
    else if (a === "--all") out.all = true;
    else if (a === "-a" || a === "--agent") {
      const value = args.shift();
      if (!value) fail("--agent needs a name: claude, codex or agents");
      out.agents.push(value);
    } else if (a.startsWith("-")) fail(`unknown option ${a}. Run with --help.`);
    else if (!out.cmd) out.cmd = a;
    else out.names.push(a);
  }
  return out;
}

const opts = parse(process.argv.slice(2));

/** Where each requested agent keeps skills, for this project or for the user. */
function targets() {
  const agents = opts.agents.length ? opts.agents : ["claude"];
  for (const agent of agents) if (!AGENTS[agent]) fail(`unknown agent "${agent}". Use ${Object.keys(AGENTS).join(", ")}.`);
  const base = opts.global ? homedir() : process.cwd();
  return agents.map((agent) => path.join(base, AGENTS[agent][opts.global ? 1 : 0]));
}

/** Your copy of a style, tuned in the studio. The link names the style and carries your
 * changes; the site serves the whole folder with your SKILL.md in it. */
async function addFromStudio(link) {
  const url = new URL(link);
  const code = url.searchParams.get("t") ?? /\/studio\/([a-z0-9-]+)/.exec(url.pathname)?.[1] ?? /\/api\/t\/([^/]+)/.exec(url.pathname)?.[1];
  if (!code) fail(`${link} isn't a studio link. Copy it from Install in the studio.`);
  const res = await fetch(`${url.origin}/api/t/${code}/files.json`).catch(() => null);
  if (!res?.ok) fail(`couldn't download your copy from ${url.origin}.`);
  const { name, files } = await res.json();
  if (!/^[a-z0-9-]+$/.test(name ?? "") || !Array.isArray(files)) fail("that link didn't return a style.");
  for (const dir of targets()) {
    const dest = path.join(dir, name);
    if (existsSync(dest) && !opts.force) {
      console.log(`skip   ${name} is already in ${dir} (use --force to replace)`);
      continue;
    }
    rmSync(dest, { recursive: true, force: true });
    for (const f of files) {
      const out = path.resolve(dest, f.path);
      // Never write outside the skill's folder, whatever the server says.
      if (!out.startsWith(dest + path.sep)) fail(`refusing to write ${f.path}.`);
      mkdirSync(path.dirname(out), { recursive: true });
      writeFileSync(out, f.content);
    }
    console.log(`added  ${name}${url.searchParams.has("t") ? " (your copy)" : ""} -> ${dest}`);
  }
}

if (!opts.cmd || opts.cmd === "help") {
  process.stdout.write(HELP);
} else if (opts.cmd === "version") {
  console.log(version);
} else if (opts.cmd === "list" || opts.cmd === "ls") {
  const skills = readSkills();
  const width = Math.max(...skills.map((s) => s.name.length));
  for (const s of skills) console.log(`${s.name.padEnd(width)}  ${s.summary}`);
} else if (opts.cmd === "add" || opts.cmd === "install") {
  const links = opts.names.filter((n) => /^https?:\/\//.test(n));
  opts.names = opts.names.filter((n) => !links.includes(n));
  for (const link of links) await addFromStudio(link);
  if (links.length && !opts.names.length && !opts.all) process.exit(0);
  const available = readSkills();
  const names = opts.all ? available.map((s) => s.name) : opts.names;
  if (!names.length) fail("name a skill to add, or pass --all. `taste list` shows them.");
  for (const n of names) {
    if (!available.some((s) => s.name === n)) fail(`no skill called "${n}". Available: ${available.map((s) => s.name).join(", ")}`);
  }
  const agents = opts.agents.length ? opts.agents : ["claude"];
  for (const agent of agents) if (!AGENTS[agent]) fail(`unknown agent "${agent}". Use ${Object.keys(AGENTS).join(", ")}.`);

  const base = opts.global ? homedir() : process.cwd();
  for (const agent of agents) {
    const dir = path.join(base, AGENTS[agent][opts.global ? 1 : 0]);
    for (const name of names) {
      const dest = path.join(dir, name);
      if (existsSync(dest)) {
        if (!opts.force) {
          console.log(`skip   ${name} is already in ${dir} (use --force to replace)`);
          continue;
        }
        rmSync(dest, { recursive: true, force: true });
      }
      mkdirSync(dir, { recursive: true });
      cpSync(path.join(SKILLS, name), dest, { recursive: true });
      console.log(`added  ${name} -> ${dest}`);
    }
  }
} else {
  fail(`unknown command "${opts.cmd}". Run with --help.`);
}
