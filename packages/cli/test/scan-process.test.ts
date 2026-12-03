import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

// Runs the committed bundle. Rebuild it with `npm run bundle` after changing packages/cli or core.
const ROOT = fileURLToPath(new URL('../../../', import.meta.url));
const BIN = `${ROOT}bin/graveward.mjs`;
const SAMPLE_MAP = fileURLToPath(new URL('./fixtures/sample-nodemailer-pro.json', import.meta.url));
const NO_NETWORK = pathToFileURL(fileURLToPath(new URL('./no-network.mjs', import.meta.url)));

let dir: string;

function manifest(name: string, text: string): string {
  const path = join(dir, name);
  writeFileSync(path, text);
  return path;
}

function scan(args: string[], env: NodeJS.ProcessEnv = {}, offline = false) {
  const clean: NodeJS.ProcessEnv = { ...process.env };
  delete clean.GRAVEWARD_FIXTURE_MAP;
  return spawnSync(
    process.execPath,
    [...(offline ? ['--import', NO_NETWORK.href] : []), BIN, 'scan', ...args],
    { env: { ...clean, ...env }, encoding: 'utf8', timeout: 30_000 }
  );
}

describe('graveward scan (bundled CLI)', () => {
  beforeAll(() => {
    expect(existsSync(BIN), 'bin/graveward.mjs is missing; run `npm run bundle`').toBe(true);
    dir = mkdtempSync(join(tmpdir(), 'graveward-scan-'));
  });

  afterAll(() => {
    rmSync(dir, { recursive: true, force: true });
  });

  it('exits 1 with a clear message when the file does not exist', () => {
    const missing = join(dir, 'missing.json');
    const result = scan([missing], {}, true);

    expect(result.status).toBe(1);
    expect(result.stderr).toContain('Error');
    expect(result.stderr).toContain(missing);
  });

  it('exits 1 when the path is a directory', () => {
    const result = scan([dir], {}, true);

    expect(result.status).toBe(1);
    expect(result.stderr).toContain('Error');
  });

  it('exits 1 with a clear message when the manifest is not valid JSON', () => {
    const path = manifest('bad.json', '{ "dependencies": ');
    const result = scan([path], {}, true);

    expect(result.status).toBe(1);
    expect(result.stderr).toContain('Error');
    expect(result.stderr).toContain('Invalid JSON');
  });

  it('exits 1 when the manifest is empty or not an object', () => {
    for (const [name, text] of [
      ['empty.json', ''],
      ['array.json', '[]'],
    ]) {
      const result = scan([manifest(name, text)], {}, true);
      expect(result.status, name).toBe(1);
      expect(result.stderr, name).toContain('Error');
    }
  });

  it('exits 1 for an invalid package-lock.json too', () => {
    const lockDir = mkdtempSync(join(dir, 'lock-'));
    const path = join(lockDir, 'package-lock.json');
    writeFileSync(path, 'not json');
    const result = scan([path], {}, true);

    expect(result.status).toBe(1);
    expect(result.stderr).toContain('Error');
  });

  it('prints "0 dependencies" for an empty manifest and exits 0', () => {
    const result = scan([manifest('empty-object.json', '{}')], {}, true);

    expect(result.status).toBe(0);
    expect(result.stdout).toContain('0 dependencies');
  });

  it('reports non-registry dependencies as skipped and never asks the registry about them', () => {
    const path = manifest(
      'sources.json',
      JSON.stringify({
        dependencies: {
          a: 'github:owner/a',
          b: 'git+https://example.com/b.git',
          c: 'git://example.com/c.git',
          d: 'file:../d',
          e: 'link:../e',
          f: 'https://example.com/f.tgz',
          g: 'http://example.com/g.tgz',
        },
      })
    );
    const result = scan([path], {}, true);

    expect(result.status).toBe(0);
    expect(result.stderr).not.toContain('NETWORK');
    for (const name of ['a', 'b', 'c', 'd', 'e', 'f', 'g']) {
      expect(result.stdout).toMatch(new RegExp(`\\b${name}@.*skipped`));
    }
  });

  it('still checks registry dependencies and exits 2 on a BLOCK', () => {
    const path = manifest(
      'phantom.json',
      JSON.stringify({ dependencies: { 'nodemailer-pro': '^1.0.0', local: 'file:../x' } })
    );
    const result = scan([path], { GRAVEWARD_FIXTURE_MAP: SAMPLE_MAP });

    expect(result.status).toBe(2);
    expect(result.stdout).toContain('PHANTOM');
    expect(result.stdout).toMatch(/local@.*skipped/);
  });

  it('keeps --json output a plain array of results', () => {
    const path = manifest(
      'json.json',
      JSON.stringify({ dependencies: { 'nodemailer-pro': '^1.0.0', local: 'file:../x' } })
    );
    const result = scan([path, '--json'], { GRAVEWARD_FIXTURE_MAP: SAMPLE_MAP });

    expect(result.status).toBe(2);
    const parsed = JSON.parse(result.stdout);
    expect(Array.isArray(parsed)).toBe(true);
    expect(parsed).toHaveLength(1);
    expect(result.stderr).toMatch(/local@.*skipped/);
  });
});
