#!/usr/bin/env node
// taste: install the skills in this package where your agents read them.
// No dependencies. Each skill is written once to .agents/skills/<name>, the shared folder
// most agents read, and linked into the folders of agents that read somewhere else.
import { cpSync, existsSync, lstatSync, mkdirSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { homedir, platform } from "node:os";
import path from "node:path";
import { emitKeypressEvents } from "node:readline";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
// Packed, the skills sit next to bin/. In the repo they are at the root (prepack copies them in).
const SKILLS = [path.join(ROOT, "skills"), path.resolve(ROOT, "../../skills")].find((p) => existsSync(p));
const { version } = JSON.parse(readFileSync(path.join(ROOT, "package.json"), "utf8"));
const HOME = homedir();
const CONFIG = process.env.XDG_CONFIG_HOME?.trim() || path.join(HOME, ".config");
const CLAUDE_HOME = process.env.CLAUDE_CONFIG_DIR?.trim() || path.join(HOME, ".claude");

/** The shared folder. In a project it is .agents/skills; for your user, ~/.agents/skills. */
const SHARED = ".agents/skills";

/**
 * Where each agent reads skills. Agents without `project` read the shared folder, in a project
 * and globally, so they need nothing of their own. The rest get a link to the shared copy.
 * Paths follow each agent's docs and the skills CLI (github.com/vercel-labs/skills, docs/agents.md).
 * `seen` marks a project that uses the agent; `home` marks the agent installed for your user.
 */
const AGENTS = [
  { id: "claude", name: "Claude Code", project: ".claude/skills", global: path.join(CLAUDE_HOME, "skills"), seen: [".claude", "CLAUDE.md"], home: [CLAUDE_HOME] },
  { id: "codex", name: "Codex", seen: [".codex", "AGENTS.md"], home: [process.env.CODEX_HOME?.trim() || path.join(HOME, ".codex")] },
  { id: "cursor", name: "Cursor", seen: [".cursor", ".cursorrules"], home: [path.join(HOME, ".cursor")] },
  { id: "opencode", name: "OpenCode", seen: [".opencode", "opencode.json"], home: [path.join(CONFIG, "opencode")] },
  { id: "gemini", name: "Gemini CLI", seen: [".gemini", "GEMINI.md"], home: [path.join(HOME, ".gemini")] },
  { id: "copilot", name: "GitHub Copilot", seen: [".github/copilot-instructions.md"], home: [path.join(HOME, ".copilot")] },
  { id: "amp", name: "Amp", seen: [], home: [path.join(CONFIG, "amp")] },
  { id: "windsurf", name: "Windsurf", project: ".windsurf/skills", global: path.join(HOME, ".codeium/windsurf/skills"), seen: [".windsurf", ".windsurfrules"], home: [path.join(HOME, ".codeium/windsurf")] },
  { id: "goose", name: "Goose", project: ".goose/skills", global: path.join(CONFIG, "goose/skills"), seen: [".goose", ".goosehints"], home: [path.join(CONFIG, "goose")] },
  { id: "roo", name: "Roo Code", project: ".roo/skills", global: path.join(HOME, ".roo/skills"), seen: [".roo"], home: [path.join(HOME, ".roo")] },
];
const ALIASES = { "claude-code": "claude", "gemini-cli": "gemini", "github-copilot": "copilot", "roo-code": "roo", agents: "universal", shared: "universal" };
const NAMES = Object.fromEntries(AGENTS.map((a) => [a.id, a.name]));
const SHARED_READERS = AGENTS.filter((a) => !a.project).map((a) => a.name);

const HELP = `taste ${version}
Design taste for coding agents, on top of ui-sdk.

Usage
  npx @kshv/taste add <skill...> [options]
  npx @kshv/taste add "<studio link>" [options]
  npx @kshv/taste add --all [options]
  npx @kshv/taste list

Each skill is written once to .agents/skills/<name>, which Codex, Cursor, OpenCode,
Gemini CLI, GitHub Copilot and Amp read. Claude Code, Windsurf, Goose and Roo Code get a
link to it in their own folder. In a terminal you pick the agents and the scope; in
scripts and CI the defaults below are used without asking.

Options
  -a, --agent <list>   agents to set up, comma-separated or repeated:
                       ${AGENTS.map((a) => a.id).join(", ")}, universal
                       default: the agents this project uses, else claude
  -g, --global         install for your user (~/.agents/skills) instead of this project
  -y, --yes            don't ask; use the defaults and replace an installed copy
      --copy           copy into agent folders instead of linking
      --all            install every skill in the package
  -f, --force          replace an installed copy (same as --yes for that question)
  -h, --help           show this
  -v, --version        show the version

Examples
  npx @kshv/taste add taste ink-taste
  npx @kshv/taste add "https://taste.kshv.me/studio/chamfer?t=..."
  npx @kshv/taste add --all -g -y
  npx @kshv/taste add dew-taste --agent claude,cursor,windsurf

Prefer the skills CLI? npx skills add keshav-exe/taste
`;

// ---------- output ----------

const tty = Boolean(process.stdin.isTTY && process.stdout.isTTY);
const color = process.stdout.isTTY && !process.env.NO_COLOR;
const paint = (code) => (s) => (color ? `\x1b[${code}m${s}\x1b[0m` : String(s));
const dim = paint("2");
const bold = paint("1");
const green = paint("32");
const cyan = paint("36");
const yellow = paint("33");

function fail(message) {
  console.error(`taste: ${message}`);
  process.exit(1);
}

/** A path as a person would type it: relative to here, or from ~. */
function show(p) {
  const rel = path.relative(process.cwd(), p);
  if (rel && !rel.startsWith("..") && !path.isAbsolute(rel)) return rel;
  return p.startsWith(HOME + path.sep) ? `~${p.slice(HOME.length)}` : p;
}

// ---------- prompts (plain readline, raw mode) ----------

/** One keypress loop that redraws a block of lines in place. */
function ask(render, onKey) {
  return new Promise((resolve) => {
    let lines = 0;
    const draw = (final) => {
      if (lines) process.stdout.write(`\x1b[${lines}A\x1b[0J`);
      const out = render(final);
      process.stdout.write(out + "\n");
      lines = out.split("\n").length;
    };
    const done = (value) => {
      process.stdin.off("keypress", handler);
      process.stdin.setRawMode(false);
      process.stdin.pause();
      draw(true);
      process.stdout.write("\x1b[?25h");
      resolve(value);
    };
    const handler = (_, key = {}) => {
      if (key.ctrl && key.name === "c") {
        process.stdout.write("\x1b[?25h\n");
        console.log(dim("Cancelled. Nothing was installed."));
        process.exit(130);
      }
      const result = onKey(key);
      if (result !== undefined) done(result);
      else draw(false);
    };
    emitKeypressEvents(process.stdin);
    process.stdin.setRawMode(true);
    process.stdin.resume();
    process.stdin.on("keypress", handler);
    process.stdout.write("\x1b[?25l");
    draw(false);
  });
}

function multiselect(question, options, picked) {
  let at = 0;
  const on = new Set(picked);
  let warn = false;
  return ask(
    (final) => {
      if (final) return `${green("✓")} ${question} ${dim(options.filter((o) => on.has(o.value)).map((o) => o.label).join(", "))}`;
      const rows = options.map((o, i) => {
        const box = on.has(o.value) ? green("◼") : dim("◻");
        const line = `${box} ${o.label}${o.hint ? dim(`  ${o.hint}`) : ""}`;
        return `${i === at ? cyan("›") : " "} ${line}`;
      });
      const help = warn ? yellow("Pick at least one.") : dim("↑↓ move · space toggle · a all · enter confirm");
      return [`${cyan("?")} ${bold(question)}`, ...rows, `  ${help}`].join("\n");
    },
    (key) => {
      warn = false;
      if (key.name === "up" || key.name === "k") at = (at - 1 + options.length) % options.length;
      else if (key.name === "down" || key.name === "j") at = (at + 1) % options.length;
      else if (key.name === "space") on.has(options[at].value) ? on.delete(options[at].value) : on.add(options[at].value);
      else if (key.name === "a") on.size === options.length ? on.clear() : options.forEach((o) => on.add(o.value));
      else if (key.name === "return") {
        if (on.size) return options.filter((o) => on.has(o.value)).map((o) => o.value);
        warn = true;
      }
    },
  );
}

function select(question, options) {
  let at = 0;
  return ask(
    (final) => {
      if (final) return `${green("✓")} ${question} ${dim(options[at].label)}`;
      const rows = options.map((o, i) => `${i === at ? cyan("›") : " "} ${i === at ? o.label : dim(o.label)}${o.hint ? dim(`  ${o.hint}`) : ""}`);
      return [`${cyan("?")} ${bold(question)}`, ...rows].join("\n");
    },
    (key) => {
      if (key.name === "up" || key.name === "k") at = (at - 1 + options.length) % options.length;
      else if (key.name === "down" || key.name === "j") at = (at + 1) % options.length;
      else if (key.name === "return") return options[at].value;
    },
  );
}

function confirm(question, fallback) {
  let value = fallback;
  return ask(
    (final) => (final ? `${value ? green("✓") : dim("–")} ${question} ${dim(value ? "yes" : "no")}` : `${cyan("?")} ${bold(question)} ${dim(value ? "(Y/n)" : "(y/N)")}`),
    (key) => {
      if (key.name === "y") return (value = true);
      if (key.name === "n") {
        value = false;
        return false;
      }
      if (key.name === "return") return value;
    },
  );
}

// ---------- arguments ----------

function parse(argv) {
  const out = { cmd: undefined, names: [], agents: [], global: false, all: false, force: false, yes: false, copy: false };
  const args = [...argv];
  while (args.length) {
    const a = args.shift();
    const [flag, inline] = a.startsWith("--") && a.includes("=") ? [a.slice(0, a.indexOf("=")), a.slice(a.indexOf("=") + 1)] : [a, undefined];
    if (flag === "-h" || flag === "--help") out.cmd = "help";
    else if (flag === "-v" || flag === "--version") out.cmd = "version";
    else if (flag === "-g" || flag === "--global") out.global = true;
    else if (flag === "-f" || flag === "--force") out.force = true;
    else if (flag === "-y" || flag === "--yes") out.yes = true;
    else if (flag === "--copy") out.copy = true;
    else if (flag === "--all") out.all = true;
    else if (flag === "-a" || flag === "--agent" || flag === "--agents") {
      const value = inline ?? args.shift();
      if (!value) fail(`--agent needs a name: ${AGENTS.map((x) => x.id).join(", ")}`);
      out.agents.push(...value.split(",").map((v) => v.trim().toLowerCase()).filter(Boolean));
    } else if (a.startsWith("-")) fail(`unknown option ${a}. Run with --help.`);
    else if (!out.cmd) out.cmd = a;
    else out.names.push(a);
  }
  return out;
}

function resolveAgents(ids) {
  const out = new Set();
  for (const raw of ids) {
    const id = ALIASES[raw] ?? raw;
    if (id === "universal") continue;
    if (!NAMES[id]) fail(`unknown agent "${raw}". Use ${AGENTS.map((a) => a.id).join(", ")} or universal.`);
    out.add(id);
  }
  return [...out];
}

/** Agents this project uses (or, globally, that are installed for your user). */
function detect(global) {
  return AGENTS.filter((a) => (global ? a.home.some((p) => existsSync(p)) : a.seen.some((p) => existsSync(path.join(process.cwd(), p))))).map((a) => a.id);
}

// ---------- sources ----------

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

/** Your copy of a style, tuned in the studio. The link names the style and carries your
 * changes; the site serves the whole folder with your SKILL.md in it. */
async function fromStudio(link) {
  let url;
  try {
    url = new URL(link);
  } catch {
    fail(`${link} isn't a link.`);
  }
  const code = url.searchParams.get("t") ?? /\/studio\/([a-z0-9-]+)/.exec(url.pathname)?.[1] ?? /\/api\/t\/([^/]+)/.exec(url.pathname)?.[1];
  if (!code) fail(`${link} isn't a studio link. Copy it from Install in the studio.`);
  const res = await fetch(`${url.origin}/api/t/${code}/files.json`).catch(() => null);
  if (!res?.ok) fail(`couldn't download your copy from ${url.origin}${res ? ` (${res.status})` : ""}.`);
  const { name, files } = await res.json();
  if (!/^[a-z0-9-]+$/.test(name ?? "") || !Array.isArray(files)) fail("that link didn't return a style.");
  return { name, note: url.searchParams.has("t") ? "your copy" : undefined, files };
}

// ---------- install ----------

/** Write one skill into dest, replacing what was there. */
function write(source, dest) {
  rmSync(dest, { recursive: true, force: true });
  if (source.files) {
    for (const f of source.files) {
      const out = path.resolve(dest, f.path);
      // Never write outside the skill's folder, whatever the server says.
      if (!out.startsWith(dest + path.sep)) fail(`refusing to write ${f.path}.`);
      mkdirSync(path.dirname(out), { recursive: true });
      writeFileSync(out, f.content);
    }
  } else {
    mkdirSync(path.dirname(dest), { recursive: true });
    cpSync(path.join(SKILLS, source.name), dest, { recursive: true });
  }
}

function present(p) {
  try {
    lstatSync(p);
    return true;
  } catch {
    return false;
  }
}

/** Point an agent's folder at the shared copy. Falls back to a copy where links fail (Windows without dev mode). */
function link(shared, dest, source, copy) {
  rmSync(dest, { recursive: true, force: true });
  mkdirSync(path.dirname(dest), { recursive: true });
  if (!copy) {
    try {
      const win = platform() === "win32";
      symlinkSync(win ? shared : path.relative(path.dirname(dest), shared), dest, win ? "junction" : "dir");
      return "linked";
    } catch {}
  }
  write(source, dest);
  return "copied";
}

// ---------- commands ----------

const opts = parse(process.argv.slice(2));
const interactive = tty && !opts.yes && !process.env.CI;

async function add() {
  const links = opts.names.filter((n) => /^https?:\/\//.test(n));
  const names = opts.names.filter((n) => !links.includes(n));
  const available = readSkills();
  if (opts.all) names.push(...available.map((s) => s.name).filter((n) => !names.includes(n)));
  if (!links.length && !names.length) fail("name a skill or paste a studio link, or pass --all. `taste list` shows the skills.");
  for (const n of names) if (!available.some((s) => s.name === n)) fail(`no skill called "${n}". Available: ${available.map((s) => s.name).join(", ")}`);

  const sources = names.map((name) => ({ name }));
  for (const l of links) sources.push(await fromStudio(l));

  if (interactive) console.log(`\n${bold("taste")} ${dim(version)}  ${sources.map((s) => s.name + (s.note ? dim(` (${s.note})`) : "")).join(", ")}\n`);

  let global = opts.global;
  if (interactive && !opts.global) {
    global = await select("Install for", [
      { value: false, label: "This project", hint: show(path.join(process.cwd(), SHARED)) },
      { value: true, label: "Your user, every project", hint: `~/${SHARED}` },
    ]);
  }

  const found = detect(global);
  let agents = resolveAgents(opts.agents);
  if (!opts.agents.length) {
    const defaults = found.length ? found : ["claude"];
    agents = interactive
      ? await multiselect(
          "Which agents?",
          AGENTS.map((a) => ({ value: a.id, label: a.name, hint: [found.includes(a.id) && "found", a.project ? "linked" : "reads .agents/skills"].filter(Boolean).join(" · ") })),
          defaults,
        )
      : defaults;
  }

  const base = global ? HOME : process.cwd();
  const shared = path.join(base, SHARED);
  const linked = AGENTS.filter((a) => a.project && agents.includes(a.id));
  const results = [];

  for (const source of sources) {
    const dest = path.join(shared, source.name);
    const extra = linked.map((a) => ({ agent: a, dest: path.join(global ? a.global : path.join(base, a.project), source.name) }));
    const there = [dest, ...extra.map((e) => e.dest)].filter(present);
    if (there.length) {
      const replace = opts.force || opts.yes || (interactive ? await confirm(`${source.name} is already in ${show(there[0])}. Replace it?`, true) : false);
      if (!replace) {
        results.push({ source, skipped: there[0] });
        continue;
      }
    }
    write(source, dest);
    const links = extra.map((e) => ({ ...e, how: link(dest, e.dest, source, opts.copy) }));
    results.push({ source, dest, links });
  }

  // Summary
  const readers = AGENTS.filter((a) => !a.project && agents.includes(a.id)).map((a) => a.name);
  console.log("");
  for (const r of results) {
    const title = bold(r.source.name) + (r.source.note ? dim(` (${r.source.note})`) : "");
    if (r.skipped) {
      console.log(`${yellow("–")} ${title} ${dim(`already in ${show(r.skipped)}, left as is. Add --force to replace it.`)}`);
      continue;
    }
    console.log(`${green("✓")} ${title}`);
    const rows = [[show(r.dest), readers.length ? readers.join(", ") : `shared folder (${SHARED_READERS.slice(0, 3).join(", ")} and others)`]];
    for (const l of r.links) rows.push([show(l.dest), `${l.agent.name} ${dim(`(${l.how})`)}`]);
    const width = Math.max(...rows.map((x) => x[0].length));
    for (const [p, who] of rows) console.log(`  ${p.padEnd(width)}  ${dim("→")} ${who}`);
  }
  if (results.some((r) => !r.skipped)) console.log(`\nNext: ask your agent to build a screen${global ? "" : " in this project"}.`);
}

if (!opts.cmd || opts.cmd === "help") {
  process.stdout.write(HELP);
} else if (opts.cmd === "version") {
  console.log(version);
} else if (opts.cmd === "list" || opts.cmd === "ls") {
  const skills = readSkills();
  const width = Math.max(...skills.map((s) => s.name.length));
  for (const s of skills) console.log(`${s.name.padEnd(width)}  ${s.summary}`);
} else if (opts.cmd === "add" || opts.cmd === "install" || opts.cmd === "i") {
  await add();
} else {
  fail(`unknown command "${opts.cmd}". Run with --help.`);
}
