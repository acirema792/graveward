import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { FixtureDataSource } from 'graveward-core';
import { checkPackages, scanManifest, suggestReplacement, MAX_SPECS } from '../src/tools.js';
import { readManifest } from '../src/manifest.js';
import type { ToolContext } from '../src/context.js';
import { sampleSource } from './samples.js';

const INSTRUCTION = 'Do not install BLOCK packages; prefer the successor.';

let root: string;

beforeAll(() => {
  root = mkdtempSync(join(tmpdir(), 'graveward-mcp-'));
  writeFileSync(
    join(root, 'package.json'),
    JSON.stringify({
      dependencies: { 'nodemailer-pro': '^1.0.0', 'alive-lib': '^1.0.0' },
    })
  );
  mkdirSync(join(root, 'sub'));
  writeFileSync(join(root, 'sub', 'package.json'), JSON.stringify({ dependencies: {} }));
  writeFileSync(join(root, 'package-lock.json'), '{ not json');
  writeFileSync(join(root, 'README.md'), '# not a manifest');
});

afterAll(() => {
  rmSync(root, { recursive: true, force: true });
});

function ctx(dataSource = sampleSource()): ToolContext {
  return { dataSource, workspaceRoot: root, readManifest };
}

/** A source whose registry call fails, as a dropped connection would. */
class BrokenSource extends FixtureDataSource {
  async npmRegistryMetadata(): Promise<never> {
    throw new Error('socket hang up');
  }
}

describe('graveward_check_packages', () => {
  it('returns verdict, action, evidence and successor, then the instruction', async () => {
    const result = await checkPackages(
      { specs: ['nodemailer-pro', 'request', 'alive-lib'] },
      ctx()
    );

    expect(result.isError).toBeFalsy();
    expect(result.text).toContain('PHANTOM nodemailer-pro [BLOCK] not-found:');
    expect(result.text).toContain('DECEASED request [WARN]');
    expect(result.text).toContain('successor: the built-in fetch (Node >= 18), or undici');
    expect(result.text).toContain('ALIVE alive-lib [ALLOW]');
    expect(result.text).toContain('Summary: 1 BLOCK, 1 WARN, 1 ALLOW');
    expect(result.text.trim().endsWith(`Instruction: ${INSTRUCTION}`)).toBe(true);
  });

  it('names the successor from a deprecation message when none is curated', async () => {
    const result = await checkPackages({ specs: ['old-lib'] }, ctx());
    expect(result.text).toContain('successor: new-lib');
  });

  it('trims whitespace around specs', async () => {
    const result = await checkPackages({ specs: ['  nodemailer-pro  '] }, ctx());
    expect(result.text).toContain('PHANTOM nodemailer-pro [BLOCK]');
  });

  it.each([
    ['an empty list', { specs: [] }],
    ['too many specs', { specs: Array.from({ length: MAX_SPECS + 1 }, (_, i) => `pkg${i}`) }],
    ['a non-string entry', { specs: ['react', 42 as unknown as string] }],
    ['a blank entry', { specs: ['   '] }],
    ['a missing field', {} as { specs: string[] }],
  ])('returns a tool error for %s', async (_label, input) => {
    const result = await checkPackages(input, ctx());
    expect(result.isError).toBe(true);
    expect(result.text.length).toBeGreaterThan(0);
  });

  it('returns a tool error when the data source fails, without throwing', async () => {
    const result = await checkPackages({ specs: ['react'] }, ctx(new BrokenSource()));

    expect(result.isError).toBe(true);
    expect(result.text).toContain('socket hang up');
  });
});

describe('graveward_scan_manifest', () => {
  it('counts verdicts and lists BLOCK and WARN items for a package.json', async () => {
    const result = await scanManifest({ path: 'package.json' }, ctx());

    expect(result.isError).toBeFalsy();
    expect(result.text).toContain('Scanned package.json: 2 package(s).');
    expect(result.text).toContain('Verdicts: PHANTOM 1, ALIVE 1');
    expect(result.text).toContain('BLOCK (1):');
    expect(result.text).toContain('  - PHANTOM nodemailer-pro');
    expect(result.text).toContain(`Instruction: ${INSTRUCTION}`);
  });

  it('accepts a nested workspace path', async () => {
    const result = await scanManifest({ path: 'sub/package.json' }, ctx());
    expect(result.isError).toBeFalsy();
    expect(result.text).toContain('0 package(s)');
  });

  it('refuses paths outside the workspace', async () => {
    for (const path of ['../outside.json', '/etc/passwd', 'sub/../../package.json']) {
      const result = await scanManifest({ path }, ctx());
      expect(result.isError, path).toBe(true);
      expect(result.text, path).toContain('inside the workspace');
    }
  });

  it('refuses files that are not package.json or package-lock.json', async () => {
    const result = await scanManifest({ path: 'README.md' }, ctx());
    expect(result.isError).toBe(true);
    expect(result.text).toContain('only package.json and package-lock.json');
  });

  it('returns a tool error for a missing file', async () => {
    const result = await scanManifest({ path: 'missing/package.json' }, ctx());
    expect(result.isError).toBe(true);
    expect(result.text).toContain('could not read');
  });

  it('returns a tool error for a manifest that is not valid JSON', async () => {
    const result = await scanManifest({ path: 'package-lock.json' }, ctx());
    expect(result.isError).toBe(true);
    expect(result.text).toContain('could not parse package-lock.json');
  });

  it('returns a tool error for an empty path', async () => {
    const result = await scanManifest({ path: '  ' }, ctx());
    expect(result.isError).toBe(true);
  });
});

describe('graveward_suggest_replacement', () => {
  it('returns the curated successor with its provenance', async () => {
    const result = await suggestReplacement({ name: 'request' }, ctx());

    expect(result.isError).toBeFalsy();
    expect(result.text).toContain('successor the built-in fetch (Node >= 18), or undici');
    expect(result.text).toContain('Source: https://nodejs.org/docs/latest/api/globals.html#fetch');
    expect(result.text).toContain('Provenance: curated successors.json');
  });

  it('returns "no known successor" when neither curated data nor the registry names one', async () => {
    const result = await suggestReplacement({ name: 'nodemailer-pro' }, ctx());

    expect(result.isError).toBeFalsy();
    expect(result.text).toBe('nodemailer-pro: no known successor.');
  });

  it('uses the registry deprecation message when the package is not curated', async () => {
    const result = await suggestReplacement({ name: 'old-lib' }, ctx());

    expect(result.text).toContain('successor new-lib');
    expect(result.text).toContain('Provenance: https://registry.npmjs.org/old-lib');
  });

  it('returns a tool error for an empty or invalid name', async () => {
    expect((await suggestReplacement({ name: '' }, ctx())).isError).toBe(true);
    expect((await suggestReplacement({ name: '   ' }, ctx())).isError).toBe(true);
  });
});
