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
  ds.registerFixture('https://registry.npmjs.org/create-vitee', 'NOT_FOUND');
  return ds;
}

const noManifest = async () => undefined;
const run = (command: string) =>
  decideHook(payload(command), phantomSource, { readManifest: noManifest });

describe('hook: quoted command word, `--`, glued redirections', () => {
  it.each([
    `'npm' i loadsh`,
    `"npm" i loadsh`,
    `n"pm" i loadsh`,
    `n'p'm i loadsh`,
    `"npx" loadsh`,
    `/usr/bin/"npm" i loadsh`,
    `npx -- create-vitee`,
    `npm exec -- loadsh`,
    `npm x -- loadsh`,
    `pnpm dlx -- loadsh`,
    `yarn dlx -- loadsh`,
    `bunx -- loadsh`,
    `npm i loadsh>log`,
    `npm i loadsh 2>&1`,
    `npm i loadsh>>out.txt`,
    `npm i loadsh 2>/dev/null`,
    `npm i loadsh &>out.txt`,
  ])('blocks a phantom in `%s`', async (command) => {
    const d = await run(command);
    expect(d.exitCode).toBe(2);
    expect(d.stderr).toContain('PHANTOM');
  });

  it.each([`npm i lodash>log`, `npm i express 2>&1`, `npm i express>>out.txt`])(
    'lets `%s` through',
    async (command) => {
      const d = await run(command);
      expect(d.exitCode).toBe(0);
    }
  );
});

describe('hook: backslash escapes and locale quoting in a package word', () => {
  it.each([
    String.raw`npm i \loadsh`,
    String.raw`npm i \l\o\a\d\s\h`,
    String.raw`npm i loa\dsh`,
    String.raw`npm i $"loadsh"`,
    String.raw`npm i $"loa"dsh`,
  ])('blocks a phantom in `%s`', async (command) => {
    const d = await run(command);
    expect(d.exitCode).toBe(2);
    expect(d.stderr).toContain('PHANTOM');
  });

  it.each([
    String.raw`npm i express`,
    String.raw`npm i @types/node`,
    String.raw`git commit -m "fix \\n escapes"`,
    String.raw`echo "a\\b" && npm test`,
  ])('lets `%s` through without a note', async (command) => {
    const d = await run(command);
    expect(d.exitCode).toBe(0);
    expect(d.stdout).not.toContain('cannot see');
  });

  it.each([
    String.raw`set -- loadsh; npm i $1`,
    String.raw`npm i $@`,
    String.raw`npm i "$*"`,
    'npm i ${1}',
    String.raw`X=loadsh; source env.sh; npm i $X`,
    String.raw`X=loadsh; . env.sh; npm i $X`,
  ])('says it cannot see the packages in `%s`, and allows', async (command) => {
    const d = await run(command);
    expect(d.exitCode).toBe(0);
    expect(d.stdout).toContain('cannot see which packages this command installs (variable)');
  });
});
