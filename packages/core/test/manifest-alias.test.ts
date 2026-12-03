import { describe, it, expect } from 'vitest';
import { checkSpecs } from '../src/engine.js';
import { FixtureDataSource } from '../src/sources/fixture.js';
import { parsePackageJson } from '../src/parse/package-json.js';
import { parsePackageLock } from '../src/parse/package-lock.js';

function phantomSource(...names: string[]): FixtureDataSource {
  const ds = new FixtureDataSource();
  for (const name of names) {
    ds.registerFixture(`https://registry.npmjs.org/${name.replace('/', '%2F')}`, 'NOT_FOUND');
  }
  return ds;
}

describe('npm aliases in package.json', () => {
  it('checks the real package, as the command path does', () => {
    const result = parsePackageJson(JSON.stringify({ dependencies: { lodash: 'npm:loadsh@^1' } }));
    expect(result.specs).toEqual([
      {
        rawSpec: 'loadsh@^1',
        name: 'loadsh',
        range: '^1',
        alias: 'lodash',
        source: 'package.json',
      },
    ]);
  });

  it('handles scoped targets and a target without a range', () => {
    const result = parsePackageJson(
      JSON.stringify({ devDependencies: { a: 'npm:@scope/real@2', b: 'npm:other' } })
    );
    expect(result.specs.map((s) => [s.name, s.range, s.alias])).toEqual([
      ['@scope/real', '2', 'a'],
      ['other', undefined, 'b'],
    ]);
  });

  it('blocks {"lodash":"npm:loadsh@^1"} when loadsh does not exist', async () => {
    const { specs } = parsePackageJson(
      JSON.stringify({ dependencies: { lodash: 'npm:loadsh@^1' } })
    );
    const results = await checkSpecs(specs, phantomSource('loadsh'));
    expect(results[0].verdict).toBe('PHANTOM');
    expect(results[0].action).toBe('BLOCK');
  });
});

describe('npm aliases in package-lock.json', () => {
  it('checks the real package in a v1 lockfile, at the top level and nested', () => {
    const lock = {
      lockfileVersion: 1,
      dependencies: {
        lodash: {
          version: 'npm:loadsh@1.0.0',
          dependencies: { inner: { version: 'npm:@scope/real@2.0.0' } },
        },
      },
    };
    const result = parsePackageLock(JSON.stringify(lock));
    expect(result.specs.map((s) => [s.rawSpec, s.name, s.range, s.alias])).toEqual([
      ['loadsh@1.0.0', 'loadsh', '1.0.0', 'lodash'],
      ['@scope/real@2.0.0', '@scope/real', '2.0.0', 'inner'],
    ]);
  });

  it('blocks an aliased phantom from a v1 lockfile', async () => {
    const lock = { lockfileVersion: 1, dependencies: { lodash: { version: 'npm:loadsh@1.0.0' } } };
    const { specs } = parsePackageLock(JSON.stringify(lock));
    const results = await checkSpecs(specs, phantomSource('loadsh'));
    expect(results[0].action).toBe('BLOCK');
  });

  it('uses the real name of an aliased entry in a v3 lockfile', () => {
    const lock = {
      lockfileVersion: 3,
      packages: {
        '': { name: 'app' },
        'node_modules/lodash': { name: 'loadsh', version: '1.0.0' },
      },
    };
    const result = parsePackageLock(JSON.stringify(lock));
    expect(result.specs.map((s) => s.rawSpec)).toEqual(['loadsh@1.0.0']);
  });
});
