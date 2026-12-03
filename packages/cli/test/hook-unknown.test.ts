import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FixtureDataSource } from 'graveward-core';
import { decideHook } from '../src/hook.js';

const ROOT = fileURLToPath(new URL('../../../', import.meta.url));
const BIN = `${ROOT}bin/graveward.mjs`;

function payload(command: string): string {
  return JSON.stringify({
    hook_event_name: 'PreToolUse',
    tool_name: 'execute_bash',
    tool_input: { command },
  });
}

const noManifest = async () => undefined;
// No fixtures registered: every source answers with an error, so every package is UNKNOWN.
const brokenSource = () => new FixtureDataSource();

describe('hook: UNKNOWN packages', () => {
  it('allows the install and prints one STDOUT line per unverified package', async () => {
    const d = await decideHook(payload('npm i alpha-pkg beta-pkg'), brokenSource, {
      readManifest: noManifest,
      env: {},
    });

    expect(d.exitCode).toBe(0);
    expect(d.stderr).toBe('');
    const lines = d.stdout.trimEnd().split('\n');
    expect(lines).toHaveLength(2);
    expect(lines[0]).toMatch(
      /^Graveward could not verify alpha-pkg \(.+: .+\); proceed with care and tell the user\.$/
    );
    expect(lines[1]).toMatch(/^Graveward could not verify beta-pkg \(/);
  });

  it('names the failing source and its error in the line', async () => {
    const d = await decideHook(payload('npm i alpha-pkg'), brokenSource, {
      readManifest: noManifest,
      env: {},
    });
    expect(d.stdout).toMatch(/\((?:npm-registry|npm-downloads|deps\.dev|osv)[^)]*: [^)]+\)/i);
  });

  it('prints nothing for packages that were verified', async () => {
    const ds = () => {
      const f = new FixtureDataSource();
      f.registerFixture('https://registry.npmjs.org/ghost-pkg', 'NOT_FOUND');
      return f;
    };
    const d = await decideHook(payload('npm i ghost-pkg'), ds, {
      readManifest: noManifest,
      env: {},
    });
    expect(d.exitCode).toBe(2);
    expect(d.stderr).not.toContain('could not verify');
  });

  it.each(['1'])('GRAVEWARD_FAIL_CLOSED=%s turns UNKNOWN into a block', async (value) => {
    const d = await decideHook(payload('npm i alpha-pkg'), brokenSource, {
      readManifest: noManifest,
      env: { GRAVEWARD_FAIL_CLOSED: value },
    });
    expect(d.exitCode).toBe(2);
    expect(d.stdout).toBe('');
    expect(d.stderr).toContain('alpha-pkg');
    expect(d.stderr).toContain('GRAVEWARD_FAIL_CLOSED');
  });

  it.each(['0', '', 'no'])('GRAVEWARD_FAIL_CLOSED=%j leaves UNKNOWN allowed', async (value) => {
    const d = await decideHook(payload('npm i alpha-pkg'), brokenSource, {
      readManifest: noManifest,
      env: { GRAVEWARD_FAIL_CLOSED: value },
    });
    expect(d.exitCode).toBe(0);
  });
});

describe('hook process: UNKNOWN (bundled CLI)', () => {
  let dir: string;
  beforeAll(() => {
    dir = mkdtempSync(join(tmpdir(), 'graveward-unknown-'));
    writeFileSync(join(dir, 'empty-map.json'), '{}');
  });
  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  function run(env: NodeJS.ProcessEnv) {
    return spawnSync(process.execPath, [BIN, 'hook'], {
      input: payload('npm i alpha-pkg'),
      env: { ...process.env, GRAVEWARD_FIXTURE_MAP: join(dir, 'empty-map.json'), ...env },
      encoding: 'utf8',
      timeout: 30_000,
    });
  }

  it('exit 0 with the STDOUT line by default', () => {
    const r = run({ GRAVEWARD_FAIL_CLOSED: '' });
    expect(r.status).toBe(0);
    expect(r.stdout).toContain('Graveward could not verify alpha-pkg (');
  });

  it('exit 2 with GRAVEWARD_FAIL_CLOSED=1', () => {
    const r = run({ GRAVEWARD_FAIL_CLOSED: '1' });
    expect(r.status).toBe(2);
    expect(r.stderr).toContain('alpha-pkg');
  });
});
