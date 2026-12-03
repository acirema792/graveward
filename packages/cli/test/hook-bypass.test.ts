import { describe, it, expect } from 'vitest';
import { FixtureDataSource } from 'graveward-core';
import { decideHook } from '../src/hook.js';

function payload(command: string): string {
  return JSON.stringify({
    hook_event_name: 'PreToolUse',
    tool_name: 'execute_bash',
    tool_input: { command },
  });
}

function phantomSource(): FixtureDataSource {
  const ds = new FixtureDataSource();
  ds.registerFixture('https://registry.npmjs.org/loadsh', 'NOT_FOUND');
  return ds;
}

const noManifest = async () => undefined;

describe('hook: runners and aliases', () => {
  it.each([
    'npx loadsh',
    'npm exec loadsh',
    'npm x loadsh',
    'pnpm dlx loadsh',
    'yarn dlx loadsh',
    'bunx loadsh',
    'bun x loadsh',
  ])('blocks a phantom behind `%s`', async (command) => {
    const d = await decideHook(payload(command), phantomSource, { readManifest: noManifest });
    expect(d.exitCode).toBe(2);
    expect(d.stderr).toContain('PHANTOM');
  });

  it('blocks a phantom behind an npm alias and shows the alias', async () => {
    const d = await decideHook(payload('npm i lodash@npm:loadsh'), phantomSource, {
      readManifest: noManifest,
    });
    expect(d.exitCode).toBe(2);
    expect(d.stderr).toContain('loadsh');
    expect(d.stderr).toContain('alias');
    expect(d.stderr).toContain('lodash');
  });

  it('does not check anything for `pnpm exec`', async () => {
    const d = await decideHook(payload('pnpm exec loadsh'), phantomSource, {
      readManifest: noManifest,
    });
    expect(d.exitCode).toBe(0);
  });

  // npx runs a binary that is already in node_modules/.bin without downloading anything.
  it('lets a runner call through when that binary is already installed locally', async () => {
    const d = await decideHook(payload('npx loadsh --help'), phantomSource, {
      readManifest: noManifest,
      hasLocalBin: async (_dir, name) => name === 'loadsh',
    });
    expect(d.exitCode).toBe(0);
  });

  it('still checks a pinned runner version, which npx may download', async () => {
    const d = await decideHook(payload('npx loadsh@2'), phantomSource, {
      readManifest: noManifest,
      hasLocalBin: async () => true,
    });
    expect(d.exitCode).toBe(2);
  });

  it('still checks an install when a bin of that name exists', async () => {
    const d = await decideHook(payload('npm i loadsh'), phantomSource, {
      readManifest: noManifest,
      hasLocalBin: async () => true,
    });
    expect(d.exitCode).toBe(2);
  });
});
