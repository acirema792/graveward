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

const run = (command: string, env: NodeJS.ProcessEnv = {}) =>
  decideHook(payload(command), source, { env, readManifest: async () => undefined });

const NOTICE = (reason: string) =>
  `Graveward cannot see which packages this command installs (${reason}); ` +
  'check them with graveward check before installing.';

describe('hook: variables in an install command', () => {
  it.each(['npm i $PKGS', 'npm i "$PKG"', 'npm i ${PKG}', 'PKGS=$(cat list); npm i $PKGS'])(
    'says it cannot see the packages, and allows: %s',
    async (command) => {
      const d = await run(command);
      expect(d.exitCode).toBe(0);
      expect(d.stdout).toContain(NOTICE('variable'));
      expect(d.stderr).toBe('');
    }
  );

  it('blocks a variable with GRAVEWARD_FAIL_CLOSED=1', async () => {
    const d = await run('npm i $PKGS', { GRAVEWARD_FAIL_CLOSED: '1' });
    expect(d.exitCode).toBe(2);
    expect(d.stderr).toContain('Graveward cannot see which packages this command installs');
  });

  it.each([
    'PKGS=expresss; npm i $PKGS',
    'PKGS=expresss && npm i "$PKGS"',
    'PKGS="express expresss" && npm i $PKGS',
    'npm i expresss',
    'git commit -m "say \\"hi" && npm i expresss',
  ])('checks the value assigned earlier and blocks the phantom: %s', async (command) => {
    const d = await run(command);
    expect(d.exitCode).toBe(2);
    expect(d.stderr).toContain('PHANTOM');
  });

  it.each(['npm i express', 'echo $HOME && npm test', 'npm i', 'PKGS=express; npm i $PKGS'])(
    'passes without a note: %s',
    async (command) => {
      const d = await run(command);
      expect(d.exitCode).toBe(0);
      expect(d.stdout).not.toContain('cannot see');
    }
  );
});
