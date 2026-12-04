import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { FixtureDataSource } from 'graveward-core';
import { decideHook } from '../src/hook.js';

// A comment line with a quote in it must not hide the commands that follow.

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

const MANIFEST = JSON.stringify({ dependencies: { loadsh: '^1.0.0' } });
const run = (command: string) =>
  decideHook(payload(command), source, {
    env: {},
    cwd: '/work',
    readManifest: async (dir) => (dir === '/work' ? MANIFEST : undefined),
  });

describe('hook: comments', () => {
  it.each([
    "# don't\nnpm i loadsh",
    '# say "hi\nnpm i loadsh',
    'echo "a # b" && npm i loadsh',
    "# it's\nnpm install",
    "# it's\nyarn",
  ])('blocks: %j', async (command) => {
    const d = await run(command);
    expect(d.exitCode).toBe(2);
    expect(d.stderr).toContain('loadsh');
  });

  it("allows a '#' inside single quotes", async () => {
    const d = await run("echo 'it#s' && npm i express");
    expect(d.exitCode).toBe(0);
    expect(d.stderr).not.toContain('blocked');
  });

  it('allows an install that is only in a comment', async () => {
    const d = await run('# npm i loadsh');
    expect(d.exitCode).toBe(0);
    expect(d.stdout + d.stderr).toBe('');
  });

  it('property: a comment line with quotes before a blocked command still blocks', async () => {
    const blocked = ['npm i loadsh', 'pnpm add loadsh', 'yarn add loadsh', 'npm install', 'yarn'];
    const quoted = fc
      .array(fc.constantFrom("'", '"', '`', '$(', '\\', '<<EOF', 'it', ' '), { maxLength: 10 })
      .map((p) => p.join(''));
    await fc.assert(
      fc.asyncProperty(fc.constantFrom(...blocked), quoted, async (command, text) => {
        const d = await run(`#${text}\n${command}`);
        expect(d.exitCode).toBe(2);
      }),
      { numRuns: 100 }
    );
  });
});
