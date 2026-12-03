import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Runs the committed bundle. Rebuild it with `npm run bundle` after changing packages/cli or core.
const ROOT = fileURLToPath(new URL('../../../', import.meta.url));
const BIN = `${ROOT}bin/graveward.mjs`;
const COUNT = 600;

let dir: string;
let names: string[];

/** Spawn the CLI with stdout and stderr as pipes, read to the end, and return the exit code. */
function run(args: string[], env: NodeJS.ProcessEnv) {
  return new Promise<{ code: number | null; stdout: string }>((resolve, reject) => {
    const child = spawn(process.execPath, [BIN, ...args], {
      env,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let stdout = '';
    child.stdout.setEncoding('utf8');
    child.stdout.on('data', (chunk: string) => (stdout += chunk));
    child.stderr.resume();
    child.on('error', reject);
    child.on('close', (code) => resolve({ code, stdout }));
  });
}

describe('graveward output through a pipe', () => {
  beforeAll(() => {
    expect(existsSync(BIN), 'bin/graveward.mjs is missing; run `npm run bundle`').toBe(true);
    dir = mkdtempSync(join(tmpdir(), 'graveward-pipe-'));
    names = Array.from({ length: COUNT }, (_, i) => `ghost-package-number-${i}`);
    const map: Record<string, string> = {};
    for (const name of names) map[`https://registry.npmjs.org/${name}`] = 'NOT_FOUND';
    writeFileSync(join(dir, 'map.json'), JSON.stringify(map));
  });

  afterAll(() => {
    rmSync(dir, { recursive: true, force: true });
  });

  it('delivers all of a >200 KB --json result when stdout is a pipe', async () => {
    const env = { ...process.env, GRAVEWARD_FIXTURE_MAP: join(dir, 'map.json') };
    const { code, stdout } = await run(['check', ...names, '--json'], env);

    expect(stdout.length).toBeGreaterThan(200 * 1024);
    const parsed = JSON.parse(stdout) as Array<{ verdict: string }>;
    expect(parsed).toHaveLength(COUNT);
    expect(code).toBe(2);
  });
});
