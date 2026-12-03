import { describe, it, expect, vi, beforeAll, afterAll } from 'vitest';
import fc from 'fast-check';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { FixtureDataSource } from 'graveward-core';
import { decideHook } from '../src/hook.js';

// Bare installs (`npm install`, `yarn`, ...) install what package.json lists, so the hook reads
// the package.json in the effective directory and applies the same BLOCK/WARN rules.

const BARE = [
  'npm install',
  'npm i',
  'npm ci',
  'pnpm install',
  'pnpm i',
  'yarn',
  'yarn install',
  'bun install',
];

const deprecatedDoc = {
  name: 'old-lib',
  'dist-tags': { latest: '1.0.0' },
  time: { '1.0.0': '2019-01-01T00:00:00.000Z' },
  versions: {
    '1.0.0': { version: '1.0.0', deprecated: 'This package is deprecated. Use new-lib instead.' },
  },
};

function source(): FixtureDataSource {
  const ds = new FixtureDataSource();
  ds.registerFixture('https://registry.npmjs.org/nodemailer-pro', 'NOT_FOUND');
  ds.registerFixture('https://registry.npmjs.org/old-lib', deprecatedDoc);
  return ds;
}

function payload(command: string, extra: Record<string, unknown> = {}, toolCwd?: string | null) {
  return JSON.stringify({
    hook_event_name: 'PreToolUse',
    tool_name: 'execute_bash',
    tool_input: { command, cwd: toolCwd ?? null },
    ...extra,
  });
}

let root: string; // package.json with a phantom dependency
let warnDir: string; // package.json with a deprecated dependency
let emptyDir: string; // no package.json
let nested: string; // root/sub has package.json with a phantom dependency; root itself has none

beforeAll(() => {
  const base = mkdtempSync(join(tmpdir(), 'graveward-bare-'));
  root = join(base, 'phantom');
  warnDir = join(base, 'warn');
  emptyDir = join(base, 'empty');
  nested = join(base, 'nested');
  for (const d of [root, warnDir, emptyDir, join(nested, 'sub')]) mkdirSync(d, { recursive: true });
  const manifest = (deps: Record<string, string>) =>
    JSON.stringify({ name: 'app', dependencies: deps });
  writeFileSync(join(root, 'package.json'), manifest({ 'nodemailer-pro': '^1.0.0' }));
  writeFileSync(join(warnDir, 'package.json'), manifest({ 'old-lib': '^1.0.0' }));
  writeFileSync(join(nested, 'sub', 'package.json'), manifest({ 'nodemailer-pro': '^1.0.0' }));
});

afterAll(() => {
  rmSync(join(root, '..'), { recursive: true, force: true });
});

describe('hook on bare installs', () => {
  it.each(BARE)(
    'blocks `%s` when package.json has a phantom dependency (tool_input.cwd)',
    async (cmd) => {
      const decision = await decideHook(payload(cmd, {}, root), source);

      expect(decision.exitCode).toBe(2);
      expect(decision.stdout).toBe('');
      expect(decision.stderr).toContain('PHANTOM');
      expect(decision.stderr).toContain('nodemailer-pro');
      expect(decision.stderr).toContain(join(root, 'package.json'));
    }
  );

  it('uses the hook payload cwd when tool_input.cwd is null', async () => {
    const decision = await decideHook(payload('npm install', { cwd: root }), source);
    expect(decision.exitCode).toBe(2);
    expect(decision.stderr).toContain('nodemailer-pro');
  });

  it('uses the process cwd option when neither payload field is set', async () => {
    const decision = await decideHook(payload('npm install'), source, { cwd: root });
    expect(decision.exitCode).toBe(2);
  });

  it('lets tool_input.cwd override the hook cwd', async () => {
    const decision = await decideHook(payload('npm ci', { cwd: emptyDir }, root), source);
    expect(decision.exitCode).toBe(2);
  });

  it('follows a `cd <dir> &&` prefix', async () => {
    const down = await decideHook(payload('cd sub && npm install', { cwd: nested }), source);
    expect(down.exitCode).toBe(2);
    expect(down.stderr).toContain(join(nested, 'sub', 'package.json'));

    const up = await decideHook(payload(`cd ${root} && yarn`, { cwd: emptyDir }), source);
    expect(up.exitCode).toBe(2);

    const away = await decideHook(payload(`cd ${emptyDir} && npm install`, { cwd: root }), source);
    expect(away).toEqual({ exitCode: 0, stdout: '', stderr: '' });
  });

  it('allows, with no output and no data source, when there is no package.json', async () => {
    const factory = vi.fn(source);
    for (const cmd of BARE) {
      const decision = await decideHook(payload(cmd, {}, emptyDir), factory);
      expect(decision, cmd).toEqual({ exitCode: 0, stdout: '', stderr: '' });
    }
    expect(factory).not.toHaveBeenCalled();
  });

  it('warns on STDOUT with exit 0 for a deprecated dependency', async () => {
    const decision = await decideHook(payload('npm install', {}, warnDir), source);

    expect(decision.exitCode).toBe(0);
    expect(decision.stderr).toBe('');
    expect(decision.stdout).toContain('DECEASED');
    expect(decision.stdout).toContain('Try: new-lib');
  });

  it('fails open with a note when package.json is not valid JSON', async () => {
    const decision = await decideHook(payload('npm install'), source, {
      cwd: '/x',
      readManifest: async () => '{ not json',
    });
    expect(decision.exitCode).toBe(0);
    expect(decision.stdout).toBe('');
    expect(decision.stderr).toContain('package.json');
  });

  it('checks named packages from the command and does not read package.json', async () => {
    const readManifest = vi.fn(async () => JSON.stringify({ dependencies: { 'old-lib': '1' } }));
    const decision = await decideHook(payload('npm install nodemailer-pro', {}, root), source, {
      readManifest,
    });
    expect(decision.exitCode).toBe(2);
    expect(readManifest).not.toHaveBeenCalled();
  });

  it('checks both the command and package.json when a chain has both', async () => {
    const decision = await decideHook(payload('npm install old-lib && npm ci', {}, root), source);
    expect(decision.exitCode).toBe(2);
    expect(decision.stderr).toContain('nodemailer-pro');
    expect(decision.stderr).toContain('DECEASED'); // the warning travels with the block
  });

  it('does not read package.json for commands that are not bare installs', async () => {
    const readManifest = vi.fn(async () => undefined);
    for (const cmd of ['npm run build', 'yarn build', 'yarn add left-pad', 'ls']) {
      await decideHook(payload(cmd, {}, root), () => new FixtureDataSource(), { readManifest });
    }
    expect(readManifest).not.toHaveBeenCalled();
  });

  it('property: any bare install form plus flags blocks a manifest with a phantom dependency', async () => {
    const flags = ['--legacy-peer-deps', '--no-audit', '--frozen-lockfile', '--silent'];
    await fc.assert(
      fc.asyncProperty(fc.constantFrom(...BARE), fc.subarray(flags), async (cmd, picked) => {
        const decision = await decideHook(payload([cmd, ...picked].join(' '), {}, root), source);
        expect(decision.exitCode).toBe(2);
      }),
      { numRuns: 40 }
    );
  });
});
