#!/usr/bin/env node
// Real-world control: full resolved dependency trees of popular packages (from deps.dev),
// every node checked through the BUILT Graveward CLI (black-box, one batch per tree).
// For healthy, maintained projects, any BLOCK is a false positive until a human confirms otherwise.
// Usage: node eval/realworld.mjs
import { spawnSync } from "node:child_process";
import { writeFileSync, mkdirSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const CLI = ["node", join(root, "packages/cli/dist/main.js")];
const TREES = [
  // healthy, heavily used projects: false-positive control
  { pkg: "next", version: "16.5.0", role: "control" },
  { pkg: "eslint", version: "10.16.0", role: "control" },
  { pkg: "vite", version: "8.4.1", role: "control" },
  { pkg: "express", version: "5.3.0", role: "control" },
  { pkg: "fastify", version: "5.12.8", role: "control" },
  // a famous project that was itself deprecated (Feb 2025): the haunted-house scenario
  { pkg: "react-scripts", version: "5.0.1", role: "scenario" },
];

// deps.dev resolves new releases with a delay; fall back to the newest version it has resolved.
async function tree(t) {
  const base = `https://api.deps.dev/v3/systems/npm/packages/${encodeURIComponent(t.pkg)}`;
  const tryVersion = async (v) => {
    const r = await fetch(`${base}/versions/${encodeURIComponent(v)}:dependencies`);
    return r.ok ? (await r.json()).nodes.map((n) => `${n.versionKey.name}@${n.versionKey.version}`) : null;
  };
  let nodes = await tryVersion(t.version);
  if (!nodes) {
    const all = (await (await fetch(base)).json()).versions
      .filter((v) => !/-/.test(v.versionKey.version))
      .sort((a, b) => (b.publishedAt ?? "").localeCompare(a.publishedAt ?? ""));
    for (const v of all.slice(0, 10)) if ((nodes = await tryVersion(v.versionKey.version))) { t.version = v.versionKey.version; break; }
  }
  if (!nodes) throw new Error(`deps.dev has no resolved tree for ${t.pkg}`);
  return nodes;
}

mkdirSync(join(root, "eval/results"), { recursive: true });
const out = [];
for (const t of TREES) {
  const specs = [...new Set(await tree(t))];
  const t0 = Date.now();
  const r = spawnSync(CLI[0], [...CLI.slice(1), "check", ...specs, "--json"], { encoding: "utf8", maxBuffer: 256 * 1024 * 1024, timeout: 900_000, cwd: root });
  const ms = Date.now() - t0;
  let results;
  try { results = JSON.parse(r.stdout); } catch { console.log(`${t.pkg}: CLI output not JSON (exit ${r.status}): ${(r.stderr || "").slice(0, 300)}`); continue; }
  const counts = {};
  for (const x of results) counts[x.verdict] = (counts[x.verdict] ?? 0) + 1;
  const blocks = results.filter((x) => x.action === "BLOCK").map((x) => ({ spec: `${x.spec.name}@${x.spec.range ?? ""}`, verdict: x.verdict, evidence: x.evidence?.[0]?.detail }));
  const warns = results.filter((x) => x.action === "WARN").map((x) => `${x.spec.name}@${x.spec.range ?? ""} ${x.verdict}`);
  const row = { ...t, packages: specs.length, checked: results.length, seconds: Math.round(ms / 100) / 10, counts, blocks, warns };
  out.push(row);
  console.log(`${t.role.padEnd(8)} ${t.pkg}@${t.version}: ${specs.length} packages in ${row.seconds}s  ${JSON.stringify(counts)}  BLOCK=${blocks.length}`);
  for (const b of blocks) console.log(`   BLOCK ${b.spec} ${b.verdict} — ${b.evidence}`);
}
const stamp = new Date().toISOString();
writeFileSync(join(root, "eval/results/realworld.json"), JSON.stringify({ generatedAt: stamp, trees: out }, null, 2));
const controls = out.filter((r) => r.role === "control");
const totalPkgs = controls.reduce((a, r) => a + r.checked, 0);
const totalBlocks = controls.reduce((a, r) => a + r.blocks.length, 0);
console.log(`\nControls: ${totalBlocks} BLOCK across ${totalPkgs} packages in ${controls.length} healthy dependency trees.`);
