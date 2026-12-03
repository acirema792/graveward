#!/usr/bin/env node
// Graveward benchmark runner — a BLACK-BOX checker.
// It never imports Graveward code. It only runs the built CLI, exactly as a user or the Kiro hook would:
//   1. `graveward check <spec> --json`  -> the verdict
//   2. `graveward hook` with a Kiro PreToolUse payload for `npm install <spec>` on stdin -> the gate decision
// A case passes only if BOTH the verdict and the gate decision match eval/cases.yaml (default: reject).
// Usage: node eval/run.mjs [--runs 2] [--only CURSED] [--out eval/results] [--cases eval/holdout.yaml]
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const opt = (k, d) => (args.includes(k) ? args[args.indexOf(k) + 1] : d);
const RUNS = Number(opt("--runs", "2"));
const ONLY = opt("--only", null);
const OUT = resolve(root, opt("--out", "eval/results"));
const CASES = resolve(root, opt("--cases", "eval/cases.yaml"));

// ---- locate the CLI the same way a user would get it (the workspace bin) ----
function cliCommand() {
  if (process.env.GRAVEWARD_BIN) return process.env.GRAVEWARD_BIN.split(" ");
  const pkg = JSON.parse(readFileSync(join(root, "packages/cli/package.json"), "utf8"));
  const bin = typeof pkg.bin === "string" ? pkg.bin : pkg.bin?.graveward;
  if (!bin) throw new Error("packages/cli/package.json has no graveward bin");
  const p = join(root, "packages/cli", bin);
  if (!existsSync(p)) throw new Error(`CLI not built: ${p} missing (run npm run build)`);
  return ["node", p];
}
const CLI = cliCommand();

// ---- minimal parser for the flow-mapping lines used in cases.yaml ----
function parseCases(text) {
  const out = [];
  for (const line of text.split("\n")) {
    const m = line.match(/^\s*-\s*\{(.*)\}\s*$/);
    if (!m) continue;
    const obj = {};
    const re = /\s*([a-zA-Z_]+)\s*:\s*("(?:[^"\\]|\\.)*"|[^,]+?)\s*(?:,|$)/g;
    let k;
    while ((k = re.exec(m[1]))) obj[k[1]] = k[2].startsWith('"') ? JSON.parse(k[2]) : k[2].trim();
    if (obj.spec) out.push(obj);
  }
  return out;
}

function run(argv, input) {
  const t0 = Date.now();
  const r = spawnSync(CLI[0], [...CLI.slice(1), ...argv], { input, encoding: "utf8", timeout: 120_000, cwd: root });
  return { code: r.status, stdout: r.stdout ?? "", stderr: r.stderr ?? "", ms: Date.now() - t0 };
}

function verdictOf(spec) {
  const r = run(["check", spec, "--json"]);
  try {
    const arr = JSON.parse(r.stdout);
    const item = Array.isArray(arr) ? arr[0] : arr?.results?.[0];
    return { verdict: item?.verdict ?? "NONE", action: item?.action, evidence: item?.evidence ?? [], successor: item?.successor, ms: r.ms };
  } catch {
    return { verdict: "CLI_ERROR", error: (r.stderr || r.stdout).slice(0, 300), ms: r.ms };
  }
}

function gateOf(spec) {
  const payload = JSON.stringify({
    hook_event_name: "PreToolUse",
    cwd: root,
    session_id: "graveward-eval",
    tool_name: "shell",
    tool_input: { command: `npm install ${spec}` },
  });
  const r = run(["hook"], payload);
  const said = (r.stderr + r.stdout).toLowerCase();
  const gate = r.code === 2 ? "block" : r.code === 0 ? (/\bwarn/.test(said) ? "warn" : "allow") : `exit${r.code}`;
  return { gate, message: (r.stderr || r.stdout).trim().slice(0, 400), ms: r.ms };
}

async function phantomStillMissing(name) {
  const res = await fetch(`https://registry.npmjs.org/${name.replace("/", "%2F")}`);
  return res.status === 404;
}

const cases = parseCases(readFileSync(CASES, "utf8")).filter((c) => !ONLY || c.expect === ONLY);
mkdirSync(OUT, { recursive: true });
const startedAt = new Date().toISOString();
const runs = [];
for (let i = 0; i < RUNS; i++) {
  const rows = [];
  for (const c of cases) {
    const v = verdictOf(c.spec);
    const g = gateOf(c.spec);
    let drift = false;
    if (c.expect === "PHANTOM" && v.verdict !== "PHANTOM") drift = !(await phantomStillMissing(c.spec));
    const pass = !drift && v.verdict === c.expect && g.gate === c.action;
    rows.push({ ...c, got: v.verdict, gate: g.gate, pass, drift, hookMessage: g.message, evidence: v.evidence, successor: v.successor, ms: v.ms + g.ms, error: v.error });
    process.stdout.write(`${pass ? "PASS" : drift ? "DRIFT" : "FAIL"}  ${c.spec.padEnd(34)} expected ${c.expect}/${c.action}  got ${v.verdict}/${g.gate}\n`);
  }
  runs.push(rows);
}

// ---- metrics ----
const last = runs[runs.length - 1];
const scored = last.filter((r) => !r.drift);
const passN = scored.filter((r) => r.pass).length;
const shouldBlock = scored.filter((r) => r.action === "block");
const shouldPass = scored.filter((r) => r.action !== "block");
const stable = cases.every((_, i) => runs.every((rows) => rows[i].got === runs[0][i].got && rows[i].gate === runs[0][i].gate));
const summary = {
  startedAt,
  finishedAt: new Date().toISOString(),
  runs: RUNS,
  stableAcrossRuns: stable,
  cases: cases.length,
  drifted: last.filter((r) => r.drift).map((r) => r.spec),
  passed: passN,
  scored: scored.length,
  blockedCorrectly: `${shouldBlock.filter((r) => r.gate === "block").length}/${shouldBlock.length}`,
  falseBlocks: `${shouldPass.filter((r) => r.gate === "block").length}/${shouldPass.length}`,
  medianMsPerCase: [...last.map((r) => r.ms)].sort((a, b) => a - b)[Math.floor(last.length / 2)],
  byClass: Object.fromEntries(
    [...new Set(cases.map((c) => c.expect))].map((k) => {
      const rs = scored.filter((r) => r.expect === k);
      return [k, `${rs.filter((r) => r.pass).length}/${rs.length}`];
    }),
  ),
};
const stamp = startedAt.replace(/[:.]/g, "-");
writeFileSync(join(OUT, `run-${stamp}.json`), JSON.stringify({ summary, runs }, null, 2));
writeFileSync(join(OUT, "latest.json"), JSON.stringify({ summary, rows: last }, null, 2));

const md = [
  `# Benchmark results`,
  ``,
  `Generated by \`node eval/run.mjs --runs ${RUNS}\` (black-box: only the built CLI is called). Live data, ${startedAt}.`,
  ``,
  `**${passN}/${scored.length} cases match the expected verdict AND gate decision.** Malicious/phantom/look-alike installs blocked: **${summary.blockedCorrectly}**. False blocks on packages that should pass: **${summary.falseBlocks}**. Stable across ${RUNS} runs: **${stable ? "yes" : "NO"}**. Median ${summary.medianMsPerCase} ms per case (check + hook, cold cache).`,
  ``,
  `| Class | Passed |`,
  `|---|---|`,
  ...Object.entries(summary.byClass).map(([k, v]) => `| ${k} | ${v} |`),
  ``,
  summary.drifted.length ? `Ground truth drifted (name registered since labelling, excluded from the score): ${summary.drifted.join(", ")}` : `No ground-truth drift.`,
  ``,
  `| | Package | Expected | Got | Gate expected → got | Hook says |`,
  `|---|---|---|---|---|---|`,
  ...last.map((r) => `| ${r.pass ? "✅" : r.drift ? "↺" : "❌"} | \`${r.spec}\` | ${r.expect} | ${r.got} | ${r.action} → ${r.gate} | ${(r.hookMessage || "").replace(/\|/g, "\\|").replace(/\n/g, " ").slice(0, 140)} |`),
  ``,
].join("\n");
writeFileSync(join(OUT, "latest.md"), md);
console.log("\n" + JSON.stringify(summary, null, 2));
process.exit(passN === scored.length && stable ? 0 : 1);
