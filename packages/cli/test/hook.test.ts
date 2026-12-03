import { describe, it, expect, vi } from 'vitest';
import { FixtureDataSource } from 'graveward-core';
import { decideHook, extractCommand, toDecision } from '../src/hook.js';

const NOT_FOUND_URL = 'https://registry.npmjs.org/nodemailer-pro';

// Hand-written registry document: `old-lib` is deprecated and names its successor.
const deprecatedDoc = {
  name: 'old-lib',
  'dist-tags': { latest: '1.0.0' },
  time: { '1.0.0': '2019-01-01T00:00:00.000Z' },
  versions: {
    '1.0.0': {
      version: '1.0.0',
      deprecated: 'This package is deprecated. Use new-lib instead.',
    },
  },
};

function payload(command: string): string {
  return JSON.stringify({
    hook_event_name: 'PreToolUse',
    tool_name: 'execute_bash',
    tool_input: { command },
  });
}

const noManifest = async () => undefined;

function phantomSource(): FixtureDataSource {
  const ds = new FixtureDataSource();
  ds.registerFixture(NOT_FOUND_URL, 'NOT_FOUND');
  return ds;
}

describe('decideHook', () => {
  it('blocks a PHANTOM install with exit 2 and names the verdict on stderr', async () => {
    const decision = await decideHook(payload('npm install nodemailer-pro'), phantomSource);

    expect(decision.exitCode).toBe(2);
    expect(decision.stderr).toContain('PHANTOM');
    expect(decision.stderr).toContain('nodemailer-pro');
    expect(decision.stderr).toContain('Do not install them');
  });

  it('accepts the bare string form of tool_input', async () => {
    const input = JSON.stringify({
      tool_name: 'execute_bash',
      tool_input: 'pnpm add nodemailer-pro',
    });

    const decision = await decideHook(input, phantomSource);

    expect(decision.exitCode).toBe(2);
  });

  it('warns on STDOUT, exit 0, naming express when the downloads lookup fails for a look-alike', async () => {
    const ds = new FixtureDataSource();
    ds.registerFixture('https://registry.npmjs.org/expres', {
      name: 'expres',
      'dist-tags': { latest: '1.0.0' },
      time: { created: '2026-11-01T00:00:00.000Z', '1.0.0': '2026-11-01T00:00:00.000Z' },
      versions: { '1.0.0': { version: '1.0.0' } },
    });
    // The real failure: the downloads API answers 429 (or the browser reports "Failed to fetch")
    ds.npmWeeklyDownloads = async () => ({
      kind: 'source-error',
      source: 'npm-downloads',
      error: 'HTTP 429',
    });

    const decision = await decideHook(payload('npm i expres'), () => ds);

    expect(decision.exitCode).toBe(0);
    expect(decision.stdout).toContain('Graveward warning');
    expect(decision.stdout).toContain('CHANGELING');
    expect(decision.stdout).toContain('download count unavailable (HTTP 429)');
    expect(decision.stdout).toContain('Try: express');
    expect(decision.stderr).toBe('');
  });

  it('warns on a deprecated package with exit 0 and names the successor', async () => {
    const ds = new FixtureDataSource();
    ds.registerFixture('https://registry.npmjs.org/old-lib', deprecatedDoc);

    const decision = await decideHook(payload('npm install old-lib'), () => ds);

    expect(decision.exitCode).toBe(0);
    // On exit 0 Kiro shows the agent STDOUT, so the warning must be there and not on stderr.
    expect(decision.stdout).toContain('Graveward warning');
    expect(decision.stdout).toContain('DECEASED');
    expect(decision.stdout).toContain('Try: new-lib');
    expect(decision.stderr).toBe('');
  });

  it('does not create a data source for install-free commands', async () => {
    const factory = vi.fn(() => phantomSource());

    for (const command of ['npm run build', 'npm install', 'ls -la', 'npm info react']) {
      const decision = await decideHook(payload(command), factory, { readManifest: noManifest });
      expect(decision).toEqual({ exitCode: 0, stdout: '', stderr: '' });
    }
    expect(factory).not.toHaveBeenCalled();
  });

  it('fails open with exit 0 and a note on malformed JSON', async () => {
    const decision = await decideHook('not json', phantomSource);

    expect(decision.exitCode).toBe(0);
    expect(decision.stderr).toContain('not JSON');
  });

  it('fails open with exit 0 when the data source cannot be created', async () => {
    const decision = await decideHook(payload('npm install nodemailer-pro'), () => {
      throw new Error('boom');
    });

    expect(decision.exitCode).toBe(0);
    expect(decision.stderr).toContain('Graveward error: boom');
  });

  it('handles empty input without throwing', async () => {
    const decision = await decideHook('   ', phantomSource);
    expect(decision.exitCode).toBe(0);
  });
});

describe('extractCommand', () => {
  it('reads tool_input.command, a bare tool_input string, and nothing else', () => {
    expect(extractCommand({ tool_input: { command: 'npm i x' } })).toBe('npm i x');
    expect(extractCommand({ tool_input: 'npm i x' })).toBe('npm i x');
    expect(extractCommand({ tool_input: { cmd: 'npm i x' } })).toBeUndefined();
    expect(extractCommand(null)).toBeUndefined();
    expect(extractCommand(42)).toBeUndefined();
  });
});

describe('toDecision', () => {
  it('returns allow when nothing is blocked or warned', () => {
    expect(toDecision([])).toEqual({ exitCode: 0, stdout: '', stderr: '' });
  });
});
