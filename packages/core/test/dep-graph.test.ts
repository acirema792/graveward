import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { buildDepTree } from '../src/index.js';

const lockV3 = JSON.stringify({
  lockfileVersion: 3,
  packages: {
    '': { name: 'app', dependencies: { express: '^4', request: '^2' } },
    'node_modules/express': {
      version: '4.16.0',
      dependencies: { debug: '2.6.9', 'safe-buffer': '5' },
    },
    'node_modules/request': { version: '2.88.0', dependencies: { 'safe-buffer': '5' } },
    'node_modules/debug': { version: '4.0.0' },
    'node_modules/express/node_modules/debug': { version: '2.6.9', dependencies: { ms: '2' } },
    'node_modules/safe-buffer': { version: '5.1.2' },
    'node_modules/ms': { version: '2.0.0' },
    'node_modules/@scope/lonely': { version: '1.0.0' },
  },
});

describe('buildDepTree', () => {
  it('reports depth, shortest path and transitive dependents for v3', () => {
    const tree = buildDepTree(lockV3);
    expect(tree['express@4.16.0']).toMatchObject({ depth: 0, dependents: 0, path: ['express'] });
    expect(tree['debug@2.6.9']).toMatchObject({
      depth: 1,
      dependents: 1,
      path: ['express', 'debug'],
    });
    expect(tree['ms@2.0.0']).toMatchObject({
      depth: 2,
      dependents: 2,
      path: ['express', 'debug', 'ms'],
    });
    expect(tree['safe-buffer@5.1.2'].dependents).toBe(2);
  });

  it('resolves nested node_modules before hoisted copies', () => {
    const tree = buildDepTree(lockV3);
    // hoisted debug@4.0.0 is not required by anything, so it is not reachable from the root
    expect(tree['debug@4.0.0'].dependents).toBe(0);
    expect(tree['debug@4.0.0'].path).toEqual(['debug']);
  });

  it('treats unreachable packages as standing alone at depth 1', () => {
    const tree = buildDepTree(lockV3);
    expect(tree['@scope/lonely@1.0.0']).toMatchObject({ depth: 1, path: ['@scope/lonely'] });
  });

  it('handles lockfile v1 requires/dependencies', () => {
    const v1 = JSON.stringify({
      lockfileVersion: 1,
      dependencies: {
        a: { version: '1.0.0', requires: { b: '^1' }, dependencies: { b: { version: '1.1.0' } } },
        c: { version: '2.0.0', requires: { a: '^1' } },
      },
    });
    const tree = buildDepTree(v1);
    expect(tree['c@2.0.0']).toMatchObject({ depth: 0, dependents: 0 });
    expect(tree['a@1.0.0']).toMatchObject({ depth: 1, dependents: 1, path: ['c', 'a'] });
    expect(tree['b@1.1.0']).toMatchObject({ depth: 2, dependents: 2, path: ['c', 'a', 'b'] });
  });

  it('returns an empty tree for garbage', () => {
    expect(buildDepTree('')).toEqual({});
    expect(buildDepTree('not json')).toEqual({});
    expect(buildDepTree('{"lockfileVersion":3}')).toEqual({});
  });

  it('property: never throws; path ends at the package and dependents < package count', () => {
    fc.assert(
      fc.property(fc.string(), (s) => {
        expect(() => buildDepTree(s)).not.toThrow();
      }),
      { numRuns: 200 }
    );
    const names = fc.constantFrom('a', 'b', 'c', 'd', 'e', 'f');
    const lockArb = fc.dictionary(names, fc.array(names, { maxLength: 4 })).map((m) =>
      JSON.stringify({
        lockfileVersion: 3,
        packages: {
          '': { dependencies: { a: '1' } },
          ...Object.fromEntries(
            Object.entries(m).map(([n, d]) => [
              `node_modules/${n}`,
              { version: '1.0.0', dependencies: Object.fromEntries(d.map((x) => [x, '1'])) },
            ])
          ),
        },
      })
    );
    fc.assert(
      fc.property(lockArb, (text) => {
        const tree = buildDepTree(text);
        const count = Object.keys(tree).length;
        for (const [key, info] of Object.entries(tree)) {
          expect(key).toBe(`${info.name}@${info.version}`);
          expect(info.path[info.path.length - 1]).toBe(info.name);
          expect(info.dependents).toBeLessThan(count);
          expect(info.path.length).toBeLessThanOrEqual(info.depth + 1);
        }
      }),
      { numRuns: 200 }
    );
  });
});
