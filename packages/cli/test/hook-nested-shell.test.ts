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

const NOTICE = (reason: string) =>
  `Graveward cannot see which packages this command installs (${reason}); ` +
  'check them with graveward check before installing.';

describe('hook: substitutions inside sh -c and bash -c', () => {
  it.each([
    'npm i $(echo expresss)',
    'bash -c "npm i \\$(echo expresss)"',
    "sh -c 'npm i $(cat list.txt)'",
  ])('says it cannot see the packages, and allows: %s', async (command) => {
    const d = await run(command);
    expect(d.exitCode).toBe(0);
    expect(d.stdout).toContain(NOTICE('command substitution'));
  });

  it.each(['bash -c "npm i expresss"', 'bash -c "npm i \\"expresss\\""'])(
    'blocks a phantom in %s',
    async (command) => {
      const d = await run(command);
      expect(d.exitCode).toBe(2);
      expect(d.stderr).toContain('PHANTOM');
    }
  );
});
