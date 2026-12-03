import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { parseInstallCommand, DataSource } from 'graveward-core';
import { decideHook } from '../src/hook.js';

// A data source that fails the test if anything asks it for data.
const forbidden: DataSource = new Proxy({} as DataSource, {
  get(_target, prop) {
    throw new Error(`network-backed data source used: ${String(prop)}`);
  },
});

const WORDS = [
  'ls',
  'git',
  'status',
  'npm',
  'pnpm',
  'yarn',
  'bun',
  'run',
  'build',
  'test',
  'info',
  'view',
  'echo',
  'node',
  'install',
  'add',
  'i',
  '-g',
  '--save-dev',
  'react@^18',
  './local-dir',
  'cd',
  '&&',
  ';',
];

describe('hook decision properties', () => {
  it('never calls the data source for commands without install specs', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.array(fc.constantFrom(...WORDS), { minLength: 1, maxLength: 8 }).map((w) => w.join(' ')),
        async (command) => {
          fc.pre(parseInstallCommand(command).specs.length === 0);

          const input = JSON.stringify({ tool_name: 'execute_bash', tool_input: { command } });
          const decision = await decideHook(input, () => forbidden, {
            readManifest: async () => undefined, // bare installs find no package.json
          });

          expect(decision).toEqual({ exitCode: 0, stdout: '', stderr: '' });
        }
      ),
      { numRuns: 300 }
    );
  });
});
