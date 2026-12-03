import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FixtureDataSource, parsePackageJson } from 'graveward-core';
import { decideHook } from '../src/hook.js';

const ROOT = fileURLToPath(new URL('../../../', import.meta.url));
const BIN = `${ROOT}bin/graveward.mjs`;

let dir: string;

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'graveward-ws-'));
});

afterEach(() => {
  rmSync(dir, { recursive: true, force: true });
});

function write(path: string, text: string): string {
  const full = join(dir, path);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, text);
  return full;
}

function json(path: string, value: unknown): string {
  return write(path, JSON.stringify(value));
}

/** Every name in `names` does not exist on npm. */
function phantoms(...names: string[]): () => FixtureDataSource {
  return () => {
    const ds = new FixtureDataSource();
    for (const name of names) {
      ds.registerFixture(`https://registry.npmjs.org/${name.replace('/', '%2F')}`, 'NOT_FOUND');
    }
    return ds;
  };
}

function payload(command: string, cwd: string): string {
  return JSON.stringify({
    hook_event_name: 'PreToolUse',
    tool_name: 'execute_bash',
    tool_input: { command, cwd },
  });
}

describe('ranges that never come from the registry', () => {
  it.each([
    ['workspace:*', 'workspace'],
    ['workspace:^1.2.0', 'workspace'],
    ['catalog:', 'workspace'],
    ['catalog:react18', 'workspace'],
    ['portal:../local', 'local-path'],
    ['link:../local', 'local-path'],
  ])('skips %s (%s)', (range, reason) => {
    const result = parsePackageJson(JSON.stringify({ dependencies: { thing: range } }));
    expect(result.specs).toEqual([]);
    expect(result.skipped).toEqual([{ raw: `thing@${range}`, reason }]);
  });
});

describe('workspace siblings and private registries (hook)', () => {
  it('lets a bare `npm install` in an npm workspace member through', async () => {
    json('package.json', { name: 'root', private: true, workspaces: ['packages/*'] });
    json('packages/core/package.json', { name: 'sib-core', version: '1.0.0' });
    json('packages/web/package.json', { name: 'sib-web', dependencies: { 'sib-core': '*' } });

    const d = await decideHook(
      payload('npm install', join(dir, 'packages/web')),
      phantoms('sib-core')
    );
    expect(d.stderr).toBe('');
    expect(d.exitCode).toBe(0);
  });

  it('reads the object form of "workspaces" and a literal directory', async () => {
    json('package.json', { name: 'root', workspaces: { packages: ['app', 'libs/*'] } });
    json('app/package.json', { name: 'sib-app', dependencies: { 'sib-lib': '*' } });
    json('libs/lib/package.json', { name: 'sib-lib' });

    const d = await decideHook(payload('npm install', join(dir, 'app')), phantoms('sib-lib'));
    expect(d.exitCode).toBe(0);
  });

  it('lets a bare `pnpm install` in a pnpm workspace member through', async () => {
    json('package.json', { name: 'root', private: true });
    write('pnpm-workspace.yaml', "packages:\n  - 'apps/*'\n  - \"libs/**\"\n  - '!libs/old'\n");
    json('apps/site/package.json', { name: 'sib-site', dependencies: { 'sib-ui': 'workspace:*' } });
    json('libs/ui/package.json', { name: 'sib-ui' });
    json('apps/other/package.json', { name: 'sib-other', dependencies: { 'sib-ui': '^1.0.0' } });

    const d = await decideHook(
      payload('pnpm install', join(dir, 'apps/other')),
      phantoms('sib-ui')
    );
    expect(d.stderr).toBe('');
    expect(d.exitCode).toBe(0);
  });

  it('still blocks a phantom that is not a workspace package', async () => {
    json('package.json', { name: 'root', workspaces: ['packages/*'] });
    json('packages/web/package.json', { name: 'sib-web', dependencies: { 'not-a-sibling': '1' } });

    const d = await decideHook(
      payload('npm install', join(dir, 'packages/web')),
      phantoms('not-a-sibling')
    );
    expect(d.exitCode).toBe(2);
    expect(d.stderr).toContain('not-a-sibling');
  });

  it('skips a scope that .npmrc maps to another registry, in the project or an ancestor', async () => {
    write('.npmrc', '; comment\n@corp:registry=https://npm.corp.example/\n');
    json('proj/package.json', {
      name: 'proj',
      dependencies: { '@corp/secret': '^1.0.0', '@other/thing': '1' },
    });
    write('proj/.npmrc', '@other:registry=https://npm.other.example/\n');

    const d = await decideHook(
      payload('npm install', join(dir, 'proj')),
      phantoms('@corp/secret', '@other/thing')
    );
    expect(d.stderr).toBe('');
    expect(d.exitCode).toBe(0);
  });

  it('does not skip a scope that .npmrc maps to the public registry', async () => {
    write('.npmrc', '@pub:registry=https://registry.npmjs.org/\n');
    json('package.json', { name: 'proj', dependencies: { '@pub/thing': '1' } });

    const d = await decideHook(payload('npm install', dir), phantoms('@pub/thing'));
    expect(d.exitCode).toBe(2);
  });

  it('does not check a named install of a sibling or a private-scope package', async () => {
    json('package.json', { name: 'root', workspaces: ['packages/*'] });
    json('packages/core/package.json', { name: 'sib-core' });
    write('.npmrc', '@corp:registry=https://npm.corp.example/\n');

    const d = await decideHook(
      payload('npm install sib-core @corp/secret', dir),
      phantoms('sib-core', '@corp/secret')
    );
    expect(d.exitCode).toBe(0);
  });
});

describe('graveward scan (bundled CLI)', () => {
  it('reports workspace siblings and private scopes as skipped', () => {
    json('package.json', { name: 'root', workspaces: ['packages/*'] });
    json('packages/core/package.json', { name: 'sib-core' });
    write('.npmrc', '@corp:registry=https://npm.corp.example/\n');
    const manifest = json('packages/web/package.json', {
      name: 'sib-web',
      dependencies: { 'sib-core': '*', '@corp/secret': '^1.0.0' },
    });

    const r = spawnSync(process.execPath, [BIN, 'scan', manifest], {
      encoding: 'utf8',
      timeout: 30_000,
    });
    expect(r.status).toBe(0);
    expect(r.stdout).toContain('[SKIP] sib-core@* ');
    expect(r.stdout).toContain('workspace package');
    expect(r.stdout).toContain('[SKIP] @corp/secret@^1.0.0');
    expect(r.stdout).toContain('private registry');
  });
});
