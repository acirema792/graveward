import { describe, it, expect } from 'vitest';
import { FixtureDataSource, parseInstallCommand } from 'graveward-core';
import { decideHook } from '../src/hook.js';

const names = (command: string) => parseInstallCommand(command).specs.map((s) => s.rawSpec);

describe('npm subcommand aliases', () => {
  it.each([
    'i',
    'in',
    'ins',
    'inst',
    'insta',
    'instal',
    'install',
    'isnt',
    'isnta',
    'isntal',
    'isntall',
    'add',
    'it',
    'install-test',
    'install-ci-test',
  ])('checks the package of `npm %s loadsh`', (sub) => {
    expect(names(`npm ${sub} loadsh`)).toEqual(['loadsh']);
  });

  it('does not treat other npm subcommands as installs', () => {
    expect(names('npm run loadsh')).toEqual([]);
    expect(names('npm ci')).toEqual([]);
  });
});

describe('options before and after the subcommand', () => {
  it.each([
    'npm --prefix web install loadsh',
    'npm -C web i loadsh',
    'npm --loglevel silent i loadsh',
    'pnpm --filter app add loadsh',
    'pnpm -F app add loadsh',
    'pnpm --filter=app add loadsh',
    'pnpm --dir web add loadsh',
    'pnpm -C web i loadsh',
    'pnpm add -w loadsh',
    'yarn --cwd web add loadsh',
    'yarn workspace app add loadsh',
    'yarn global add loadsh',
    'bun --cwd web add loadsh',
    'npm i --tag next --omit dev loadsh',
    'npm i loadsh --registry https://registry.npmjs.org/',
    'npm i -w my-app-web loadsh',
    'npm i --workspace my-app-web loadsh',
    'npm install --workspace=my-app-web loadsh',
  ])('finds exactly loadsh in `%s`', (command) => {
    expect(names(command)).toEqual(['loadsh']);
  });

  it('does not take the value of -w for a package', () => {
    expect(names('npm i -w my-app-web lodash')).toEqual(['lodash']);
  });
});

describe('wrappers and spelling of the command', () => {
  it.each(['corepack pnpm add loadsh', 'corepack pnpm@9 add loadsh', '\\npm i loadsh'])(
    'finds the install in `%s`',
    (command) => {
      expect(names(command)).toEqual(['loadsh']);
    }
  );
});

describe('create and init run create-<name>', () => {
  it.each([
    ['npm create vite', 'create-vite'],
    ['npm init vite', 'create-vite'],
    ['npm init vite@latest my-app -- --template react', 'create-vite@latest'],
    ['npm innit vite', 'create-vite'],
    ['pnpm create vite my-app', 'create-vite'],
    ['yarn create vite', 'create-vite'],
    ['bun create vite', 'create-vite'],
    ['npm init @scope', '@scope/create'],
    ['npm init @scope/app@2', '@scope/create-app@2'],
    ['pnpm --filter app create vite', 'create-vite'],
  ])('`%s` checks %s', (command, expected) => {
    const result = parseInstallCommand(command);
    expect(result.specs.map((s) => s.rawSpec)).toEqual([expected]);
    expect(result.specs[0].runner).toBe(true);
  });

  it.each(['npm init', 'npm init -y', 'npm init --yes', 'npm create', 'bun create ./local'])(
    'checks nothing for `%s`',
    (command) => {
      expect(names(command)).toEqual([]);
    }
  );
});

// What Kiro runs: the whole hook decision for the same commands.
function payload(command: string): string {
  return JSON.stringify({
    hook_event_name: 'PreToolUse',
    tool_name: 'execute_bash',
    tool_input: { command },
  });
}

function phantoms(...names: string[]): () => FixtureDataSource {
  return () => {
    const ds = new FixtureDataSource();
    for (const name of names) ds.registerFixture(`https://registry.npmjs.org/${name}`, 'NOT_FOUND');
    return ds;
  };
}

const noManifest = async () => undefined;

describe('hook decision', () => {
  it.each([
    'npm isntall loadsh',
    'npm it loadsh',
    'npm --prefix web install loadsh',
    'pnpm --filter app add loadsh',
    'yarn workspace app add loadsh',
    'yarn global add loadsh',
    'corepack pnpm add loadsh',
    '\\npm i loadsh',
    'npm i -w my-app-web loadsh',
  ])('blocks `%s` (exit 2)', async (command) => {
    const d = await decideHook(payload(command), phantoms('loadsh'), { readManifest: noManifest });
    expect(d.exitCode).toBe(2);
    expect(d.stderr).toContain('loadsh');
  });

  it.each([
    'npm create loadsh',
    'npm init loadsh',
    'pnpm create loadsh',
    'yarn create loadsh',
    'bun create loadsh',
  ])('blocks `%s` when create-loadsh does not exist', async (command) => {
    const d = await decideHook(payload(command), phantoms('create-loadsh'), {
      readManifest: noManifest,
      hasLocalBin: async () => false,
    });
    expect(d.exitCode).toBe(2);
    expect(d.stderr).toContain('create-loadsh');
  });

  it('does not take the value of -w for a package: `npm i -w my-app-web lodash` exits 0', async () => {
    const d = await decideHook(payload('npm i -w my-app-web lodash'), phantoms('my-app-web'), {
      readManifest: noManifest,
    });
    expect(d.exitCode).toBe(0);
    expect(d.stderr).toBe('');
  });

  it('reads package.json for a bare install spelled with an npm alias', async () => {
    const manifest = async () => JSON.stringify({ dependencies: { loadsh: '^1.0.0' } });
    for (const command of ['npm isntall', 'npm it', 'npm --prefix . install']) {
      const d = await decideHook(payload(command), phantoms('loadsh'), { readManifest: manifest });
      expect(d.exitCode, command).toBe(2);
    }
  });
});
