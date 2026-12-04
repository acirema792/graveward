import { describe, it, expect } from 'vitest';
import { FixtureDataSource } from 'graveward-core';
import { decideHook } from '../src/hook.js';

// A very large or deeply nested command must not stall the hook (Kiro stops it after 30 s). Past
// the limit the hook does not parse the command and says it cannot see the packages.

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

const BLIND = 'Graveward cannot see which packages this command installs';
const nested = (levels: number) => '$(echo '.repeat(levels);

async function timed(command: string, env: NodeJS.ProcessEnv = {}) {
  const start = performance.now();
  const decision = await run(command, env);
  return { decision, ms: performance.now() - start };
}

describe('hook: command size and nesting limits', () => {
  it('finishes a 160 KB nested command in well under 2 s, with the notice', async () => {
    const command = nested(23_000) + 'npm i loadsh';
    expect(command.length).toBeGreaterThan(160_000);
    const { decision, ms } = await timed(command);
    expect(ms).toBeLessThan(2000);
    expect(decision.exitCode).toBe(0);
    expect(decision.stdout).toContain(BLIND);
  });

  it('finishes a nested command that fits under the size limit in well under 2 s', async () => {
    const command = nested(8_000) + 'npm i loadsh';
    expect(command.length).toBeLessThan(64 * 1024);
    const { decision, ms } = await timed(command);
    expect(ms).toBeLessThan(2000);
    expect(decision.stdout).toContain(BLIND);
  });

  it('finishes 40 KB of unclosed substitutions in well under 2 s', async () => {
    const { decision, ms } = await timed('$('.repeat(20_000));
    expect(ms).toBeLessThan(2000);
    expect(decision.exitCode).toBe(0);
  });

  it('finishes 40 KB of unclosed backticks followed by an install in well under 2 s', async () => {
    const { ms } = await timed('echo ' + '`'.repeat(40_000) + ' && npm i loadsh');
    expect(ms).toBeLessThan(2000);
  });

  it.each([
    ['one line of heredoc markers', '<<a '.repeat(16_000)],
    ['many unterminated heredocs', 'cat <<a\n'.repeat(8_000)],
  ])('finishes %s under the size limit in well under 2 s', async (_name, text) => {
    const command = text + '\nnpm i loadsh';
    expect(command.length).toBeLessThan(64 * 1024);
    const { decision, ms } = await timed(command);
    expect(ms).toBeLessThan(2000);
    expect(decision.exitCode).toBe(2);
  });

  it('blocks with GRAVEWARD_FAIL_CLOSED=1 when the command is too large to read', async () => {
    const d = await run(nested(23_000) + 'npm i loadsh', { GRAVEWARD_FAIL_CLOSED: '1' });
    expect(d.exitCode).toBe(2);
    expect(d.stderr).toContain(BLIND);
    expect(d.stdout).toBe('');
  });

  it('still blocks a visible bad install next to ordinary substitutions', async () => {
    const d = await run('echo $(date) $(echo $(whoami)) && npm i loadsh');
    expect(d.exitCode).toBe(2);
    expect(d.stderr).toContain('loadsh');
  });

  it('still blocks a visible bad install in a large command under the limit', async () => {
    const d = await run('echo ' + 'x'.repeat(60_000) + ' && npm i loadsh');
    expect(d.exitCode).toBe(2);
    expect(d.stderr).toContain('loadsh');
  });
});
