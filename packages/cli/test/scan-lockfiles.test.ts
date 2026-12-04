import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

// Runs the committed bundle. Rebuild it with `npm run bundle` after changing packages/cli or core.
const ROOT = fileURLToPath(new URL('../../../', import.meta.url));
const BIN = `${ROOT}bin/graveward.mjs`;
const SAMPLE_MAP = fileURLToPath(new URL('./fixtures/sample-nodemailer-pro.json', import.meta.url));
const NO_NETWORK = pathToFileURL(fileURLToPath(new URL('./no-network.mjs', import.meta.url)));

const PNPM_LOCK = [
  "lockfileVersion: '9.0'",
  '',
  'packages:',
  '',
  '  nodemailer-pro@1.0.0:',
  '    resolution: {integrity: sha512-abc}',
  '',
  '  local-thing@link:../local-thing:',
  '    resolution: {directory: ../local-thing, type: directory}',
  '',
].join('\n');

const YARN_LOCK = [
  '# yarn lockfile v1',
  '',
  '',
  'nodemailer-pro@^1.0.0:',
  '  version "1.0.0"',
  '  resolved "https://registry.yarnpkg.com/nodemailer-pro/-/nodemailer-pro-1.0.0.tgz#abc"',
  '',
  '"local-thing@file:../local-thing":',
  '  version "1.0.0"',
  '',
].join('\n');

const YARN_BERRY = [
  '__metadata:',
  '  version: 6',
  '',
  '"nodemailer-pro@npm:^1.0.0":',
  '  version: 1.0.0',
  '  resolution: "nodemailer-pro@npm:1.0.0"',
  '',
].join('\n');

let dir: string;

function project(files: Record<string, string>): string {
  const d = mkdtempSync(join(dir, 'proj-'));
  for (const [name, text] of Object.entries(files)) writeFileSync(join(d, name), text);
  return d;
}

function graveward(args: string[], cwd: string, env: NodeJS.ProcessEnv = {}, offline = false) {
  const clean: NodeJS.ProcessEnv = { ...process.env };
  delete clean.GRAVEWARD_FIXTURE_MAP;
  return spawnSync(
    process.execPath,
    [...(offline ? ['--import', NO_NETWORK.href] : []), BIN, ...args],
    { cwd, env: { ...clean, ...env }, encoding: 'utf8', timeout: 30_000 }
  );
}

beforeAll(() => {
  expect(existsSync(BIN), 'bin/graveward.mjs is missing; run `npm run bundle`').toBe(true);
  dir = mkdtempSync(join(tmpdir(), 'graveward-scan-lock-'));
});

afterAll(() => {
  rmSync(dir, { recursive: true, force: true });
});

/** Answers every probe-* package as "not on npm", so scans finish without retries or network. */
function probeMap(): string {
  const map: Record<string, unknown> = {};
  for (const s of ['npm', 'pnpm', 'yarn', 'json']) {
    map[`https://registry.npmjs.org/probe-${s}`] = 'NOT_FOUND';
    map[`osv-batch-1-probe-${s}`] = { results: [{}] };
  }
  const path = join(dir, 'probe-map.json');
  writeFileSync(path, JSON.stringify(map));
  return path;
}

const scanFixture = (args: string[], cwd: string) =>
  graveward(['scan', ...args], cwd, { GRAVEWARD_FIXTURE_MAP: SAMPLE_MAP });

describe('graveward scan: pnpm-lock.yaml and yarn.lock', () => {
  it('scans a pnpm-lock.yaml by file name, blocks a phantom and reports the link: entry as skipped', () => {
    const cwd = project({ 'pnpm-lock.yaml': PNPM_LOCK });
    const result = scanFixture([join(cwd, 'pnpm-lock.yaml')], cwd);
    expect(result.status).toBe(2);
    expect(result.stdout).toContain('PHANTOM');
    expect(result.stdout).toContain('nodemailer-pro@1.0.0');
    expect(result.stdout).toMatch(/local-thing@.*skipped/);
  });

  it('scans a yarn.lock (classic) by file name', () => {
    const cwd = project({ 'yarn.lock': YARN_LOCK });
    const result = scanFixture([join(cwd, 'yarn.lock')], cwd);
    expect(result.status).toBe(2);
    expect(result.stdout).toContain('PHANTOM');
    expect(result.stdout).toMatch(/local-thing@.*skipped/);
  });

  it('scans a yarn.lock (berry) by file name', () => {
    const cwd = project({ 'yarn.lock': YARN_BERRY });
    const result = scanFixture([join(cwd, 'yarn.lock')], cwd);
    expect(result.status).toBe(2);
    expect(result.stdout).toContain('nodemailer-pro@1.0.0');
  });

  it('exits 1 with the parser message for a pnpm-lock.yaml or yarn.lock that is not one', () => {
    const cwd = project({ 'pnpm-lock.yaml': 'hello: world\n', 'yarn.lock': '{"a":1}\n' });
    for (const file of ['pnpm-lock.yaml', 'yarn.lock']) {
      const result = graveward(['scan', join(cwd, file)], cwd, {}, true);
      expect(result.status, file).toBe(1);
      expect(result.stderr, file).toContain('Error');
    }
  });
});

describe('graveward scan with no file argument', () => {
  const names = (n: string) => ({
    'package-lock.json': JSON.stringify({
      lockfileVersion: 3,
      packages: { '': {}, [`node_modules/${n}-npm`]: { version: '1.0.0' } },
    }),
    'pnpm-lock.yaml': `lockfileVersion: '9.0'\npackages:\n  ${n}-pnpm@1.0.0:\n    dev: false\n`,
    'yarn.lock': `# yarn lockfile v1\n\n${n}-yarn@^1.0.0:\n  version "1.0.0"\n`,
    'package.json': JSON.stringify({ dependencies: { [`${n}-json`]: '^1.0.0' } }),
  });

  /** Writes the named files and returns which of the four manifests `scan` read. */
  function scanned(present: string[]): string[] {
    const all = names('probe') as Record<string, string>;
    const cwd = project(Object.fromEntries(present.map((f) => [f, all[f]])));
    const result = graveward(['scan'], cwd, { GRAVEWARD_FIXTURE_MAP: probeMap() });
    expect(result.status).toBe(2);
    return ['npm', 'pnpm', 'yarn', 'json'].filter((s) => result.stdout.includes(`probe-${s}@`));
  }

  it('prefers package-lock.json, then pnpm-lock.yaml, then yarn.lock, then package.json', () => {
    const order = ['package-lock.json', 'pnpm-lock.yaml', 'yarn.lock', 'package.json'];
    const expected = ['npm', 'pnpm', 'yarn', 'json'];
    for (let i = 0; i < order.length; i++) {
      expect(scanned(order.slice(i)), `from ${order[i]}`).toEqual([expected[i]]);
    }
  });

  it('accepts output flags without a file', () => {
    const cwd = project({ 'pnpm-lock.yaml': names('probe')['pnpm-lock.yaml'] });
    const result = graveward(['scan', '--json'], cwd, { GRAVEWARD_FIXTURE_MAP: probeMap() });
    expect(result.status).toBe(2);
    expect(JSON.parse(result.stdout)[0].spec.name).toBe('probe-pnpm');
  });

  it('exits 1 and lists the files it looked for when none exists', () => {
    const cwd = mkdtempSync(join(dir, 'empty-'));
    mkdirSync(join(cwd, 'sub'));
    const result = graveward(['scan'], cwd, {}, true);
    expect(result.status).toBe(1);
    for (const f of ['package-lock.json', 'pnpm-lock.yaml', 'yarn.lock', 'package.json']) {
      expect(result.stderr).toContain(f);
    }
  });
});
