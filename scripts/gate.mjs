#!/usr/bin/env node
// Done-means-done gate, run by the Kiro Stop hook (.kiro/hooks/quality-gate.json).
// Exits 2 with a reason on stderr if anything is red, so the agent cannot report a task done while:
//   - any workspace fails to build, or
//   - the test suite fails, or
//   - the built CLI does not produce a real verdict for a known package (catches placeholder CLIs/engines).
import { spawnSync } from 'node:child_process';
const steps = [
  ['build', 'npm', ['run', 'build', '--workspaces', '--if-present']],
  ['tests', 'npx', ['vitest', '--run']],
  ['cli smoke', 'node', ['packages/cli/dist/main.js', 'check', 'request', '--json']],
];
for (const [label, cmd, args] of steps) {
  const r = spawnSync(cmd, args, { encoding: 'utf8', timeout: 240_000 });
  if (r.status !== 0) {
    process.stderr.write(
      `GATE FAILED at ${label} (exit ${r.status}).\n${(r.stderr || r.stdout).slice(-2000)}\nFix this before reporting any task as done.\n`
    );
    process.exit(2);
  }
  if (label === 'cli smoke') {
    let ok = false;
    try {
      ok = JSON.parse(r.stdout)[0]?.verdict === 'DECEASED';
    } catch {}
    if (!ok) {
      process.stderr.write(
        `GATE FAILED at cli smoke: \`graveward check request --json\` must return a JSON array whose first item has verdict "DECEASED" (request is deprecated on npm). Got:\n${r.stdout.slice(0, 800)}\n`
      );
      process.exit(2);
    }
  }
}
console.log('GATE PASSED: build, tests, live CLI smoke (request -> DECEASED).');
