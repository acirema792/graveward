import { describe, it, expect } from 'vitest';
import { FixtureDataSource } from 'graveward-core';
import { decideHook } from '../src/hook.js';

// When the package names come from xargs, `$(...)`, backticks or brace expansion, the hook cannot
// read them from the command. It says so instead of passing silently.

function payload(command: string): string {
  return JSON.stringify({
    hook_event_name: 'PreToolUse',
    tool_name: 'execute_bash',
    tool_input: { command },
  });
}

function source(): FixtureDataSource {
  const ds = new FixtureDataSource();
  ds.registerFixture('https://registry.npmjs.org/loadsh', 'NOT_FOUND');
  return ds;
}

const run = (command: string, env: NodeJS.ProcessEnv = {}) =>
  decideHook(payload(command), source, { env, readManifest: async () => undefined });

const NOTICE = (reason: string) =>
  `Graveward cannot see which packages this command installs (${reason}); ` +
  'check them with graveward check before installing.';

describe('hook: dynamic install lists', () => {
  it.each([
    ['echo loadsh | xargs npm i', 'xargs'],
    ['xargs npm i <<< loadsh', 'xargs'],
    ['cat list | xargs -n1 npm install', 'xargs'],
    ['sudo xargs pnpm add', 'xargs'],
    ['npm i $(cat list)', 'command substitution'],
    ['npm i "$(cat list)"', 'command substitution'],
    ['npm i `cat list`', 'backticks'],
    ['npm i express $(cat list)', 'command substitution'],
  ])('says it cannot see the packages: %s', async (command, reason) => {
    const d = await run(command);
    expect(d.exitCode).toBe(0);
    expect(d.stdout).toContain(NOTICE(reason));
    expect(d.stderr).toBe('');
  });

  it.each([
    'echo loadsh | xargs npm i',
    'xargs npm i <<< loadsh',
    'npm i $(cat list)',
    'npm i `cat list`',
  ])('blocks with GRAVEWARD_FAIL_CLOSED=1: %s', async (command) => {
    const d = await run(command, { GRAVEWARD_FAIL_CLOSED: '1' });
    expect(d.exitCode).toBe(2);
    expect(d.stderr).toContain('Graveward cannot see which packages this command installs');
    expect(d.stdout).toBe('');
  });

  it('checks the visible names around a substitution', async () => {
    const d = await run('npm i $(cat list) loadsh');
    expect(d.exitCode).toBe(2);
    expect(d.stderr).toContain('loadsh');
  });

  it('expands brace lists and checks every name', async () => {
    const d = await run('npm i {loadsh,express}');
    expect(d.exitCode).toBe(2);
    expect(d.stderr).toContain('loadsh');
  });

  it('says it cannot see a brace range it does not expand', async () => {
    const d = await run('npm i pkg{1..3}');
    expect(d.exitCode).toBe(0);
    expect(d.stdout).toContain(NOTICE('brace expansion'));
  });

  it('does not treat a substitution that is not an install argument as dynamic', async () => {
    const d = await run('echo $(date) && npm test');
    expect(d).toEqual({ exitCode: 0, stdout: '', stderr: '' });
  });

  it('leaves a plain install and a named install unchanged', async () => {
    expect(await run('npm install')).toEqual({ exitCode: 0, stdout: '', stderr: '' });
    expect((await run('npm i express')).stdout).not.toContain('cannot see');
    expect((await run('npm i loadsh')).exitCode).toBe(2);
  });

  it('does not flag an xargs call that is not an install', async () => {
    expect(await run('ls | xargs rm')).toEqual({ exitCode: 0, stdout: '', stderr: '' });
    expect(await run('echo hi | xargs npm test')).toEqual({ exitCode: 0, stdout: '', stderr: '' });
  });
});
