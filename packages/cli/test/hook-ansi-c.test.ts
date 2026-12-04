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

function source(): FixtureDataSource {
  const ds = new FixtureDataSource();
  ds.registerFixture('https://registry.npmjs.org/expresss', 'NOT_FOUND');
  return ds;
}

const run = (command: string) =>
  decideHook(payload(command), source, { env: {}, readManifest: async () => undefined });

describe('hook: ANSI-C quoted package names', () => {
  it.each([
    `npm i expresss`,
    `npm i $'expresss'`,
    `npm i $'\\x65xpresss'`,
    `npm i $'express'$'s'`,
    `npm i $'expresss' && echo done`,
    `git commit -m "say \\"hi" && npm i expresss`,
  ])('blocks a phantom in `%s`', async (command) => {
    const d = await run(command);
    expect(d.exitCode).toBe(2);
    expect(d.stderr).toContain('PHANTOM');
  });
});
