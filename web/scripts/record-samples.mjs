#!/usr/bin/env node
// Re-record the bundled results shown by the recorded fallback (Req 8).
// For each sample, parse its text with the engine's own parsers, run the built CLI
//   node packages/cli/dist/main.js check <specs…> --json
// and save the output with today's date to web/public/recorded/<id>.json.
// Run `npm run build -w graveward-core -w graveward-cli` first. Needs network access.
import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseInstallCommand, parsePackageJson } from 'graveward-core';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const samplesDir = join(root, 'web', 'samples');
const outDir = join(root, 'web', 'public', 'recorded');
const recordedAt = new Date().toISOString().slice(0, 10);

const SAMPLES = [
  {
    id: 'hallucinated-installs',
    title: "An agent's hallucinated installs",
    file: 'hallucinated-installs.txt',
    parse: parseInstallCommand,
  },
  {
    id: 'hijack-week',
    title: 'Hijack week, Sept 2025',
    file: 'hijack-week.json',
    parse: parsePackageJson,
  },
  {
    id: 'express-2019',
    title: 'A 2019 Express app',
    file: 'express-2019.json',
    parse: parsePackageJson,
  },
];

mkdirSync(outDir, { recursive: true });
for (const sample of SAMPLES) {
  const input = readFileSync(join(samplesDir, sample.file), 'utf8').trim();
  const specs = [...new Set(sample.parse(input).specs.map((s) => s.rawSpec))];
  const run = spawnSync(
    'node',
    [join(root, 'packages/cli/dist/main.js'), 'check', ...specs, '--json'],
    {
      encoding: 'utf8',
      maxBuffer: 32 * 1024 * 1024,
    }
  );
  let results;
  try {
    results = JSON.parse(run.stdout);
  } catch {
    console.error(`${sample.id}: the CLI did not return JSON (exit ${run.status}).\n${run.stderr}`);
    process.exit(1);
  }
  if (!Array.isArray(results) || results.length !== specs.length) {
    console.error(
      `${sample.id}: expected ${specs.length} results, got ${results.length ?? 'none'}.`
    );
    process.exit(1);
  }
  const file = join(outDir, `${sample.id}.json`);
  writeFileSync(
    file,
    JSON.stringify(
      { sampleId: sample.id, title: sample.title, recordedAt, input, results },
      null,
      2
    ) + '\n'
  );
  const unknown = results.filter((r) => r.verdict === 'UNKNOWN').length;
  console.log(
    `recorded ${sample.id}: ${results.length} packages, ${unknown} UNKNOWN (${recordedAt})`
  );
}
