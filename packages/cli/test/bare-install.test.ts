import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { isAbsolute, resolve } from 'node:path';
import { findBareInstallDirs, splitSegments, words } from '../src/bare-install.js';

const START = resolve('/work/app');

describe('findBareInstallDirs', () => {
  it.each([
    'npm install',
    'npm i',
    'npm ci',
    'pnpm install',
    'pnpm i',
    'yarn',
    'yarn install',
    'bun install',
    'npm install --legacy-peer-deps',
    'npm install --registry https://registry.example.test/',
    'npm ci --no-audit 2>&1',
    'yarn --frozen-lockfile',
    'pnpm install --frozen-lockfile > install.log',
  ])('treats %j as a bare install in the start directory', (command) => {
    expect(findBareInstallDirs(command, START)).toEqual([START]);
  });

  it.each([
    'npm install left-pad',
    'npm i -D vitest@1',
    'npm install ./local',
    'pnpm add zod',
    'yarn add react',
    'yarn build',
    'yarn run test',
    'npm run build',
    'npm',
    'npm --version',
    'yarn --version',
    'npm install --help',
    'bun run dev',
    'echo npm install',
    'ls -la',
    '',
  ])('does not treat %j as a bare install', (command) => {
    expect(findBareInstallDirs(command, START)).toEqual([]);
  });

  it('follows `cd <dir> &&` prefixes, relative and absolute, in order', () => {
    expect(findBareInstallDirs('cd sub && npm install', START)).toEqual([resolve(START, 'sub')]);
    expect(findBareInstallDirs('cd ../other; yarn', START)).toEqual([resolve('/work/other')]);
    expect(findBareInstallDirs('cd /srv/x && cd y && pnpm i', START)).toEqual([
      resolve('/srv/x/y'),
    ]);
    expect(findBareInstallDirs('cd "my app" && npm ci', START)).toEqual([resolve(START, 'my app')]);
  });

  it('reports each distinct directory once', () => {
    expect(findBareInstallDirs('npm install && cd a && npm ci && npm install', START)).toEqual([
      START,
      resolve(START, 'a'),
    ]);
  });

  it('honours --prefix, --cwd and --dir', () => {
    expect(findBareInstallDirs('npm install --prefix web', START)).toEqual([resolve(START, 'web')]);
    expect(findBareInstallDirs('pnpm --dir=web install', START)).toEqual([resolve(START, 'web')]);
    expect(findBareInstallDirs('yarn --cwd web install', START)).toEqual([resolve(START, 'web')]);
  });

  it('ignores a cd it cannot resolve statically', () => {
    expect(findBareInstallDirs('cd $APP && npm install', START)).toEqual([START]);
  });

  it('never throws and always returns absolute paths', () => {
    fc.assert(
      fc.property(fc.string(), (command) => {
        const dirs = findBareInstallDirs(command, START);
        expect(dirs.every((d) => isAbsolute(d))).toBe(true);
      }),
      { numRuns: 300 }
    );
  });
});

describe('splitSegments and words', () => {
  it('splits on separators outside quotes only', () => {
    expect(splitSegments('a && b || c; d | e\nf')).toEqual(['a', 'b', 'c', 'd', 'e', 'f']);
    expect(splitSegments('echo "a && b" && ls')).toEqual(['echo "a && b"', 'ls']);
    expect(splitSegments('npm ci 2>&1 && ls')).toEqual(['npm ci 2>&1', 'ls']);
  });

  it('splits words and removes quotes', () => {
    expect(words(`cd "my app" 'x y' z`)).toEqual(['cd', 'my app', 'x y', 'z']);
  });
});
