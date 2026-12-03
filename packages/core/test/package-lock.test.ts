import { describe, it, expect } from 'vitest';
import { parsePackageLock } from '../src/parse/package-lock.js';

describe('parsePackageLock', () => {
  describe('v1 format', () => {
    it('parses direct dependencies', () => {
      const lock = {
        lockfileVersion: 1,
        dependencies: {
          lodash: {
            version: '4.17.21',
            resolved: 'https://registry.npmjs.org/lodash/-/lodash-4.17.21.tgz',
          },
          react: {
            version: '18.2.0',
            resolved: 'https://registry.npmjs.org/react/-/react-18.2.0.tgz',
          },
        },
      };
      const result = parsePackageLock(JSON.stringify(lock));
      expect(result.specs).toHaveLength(2);
      expect(result.specs.map((s) => s.name).sort()).toEqual(['lodash', 'react']);
    });

    it('parses nested dependencies', () => {
      const lock = {
        lockfileVersion: 1,
        dependencies: {
          lodash: {
            version: '4.17.21',
            dependencies: {
              'lodash-sub': {
                version: '1.0.0',
              },
            },
          },
        },
      };
      const result = parsePackageLock(JSON.stringify(lock));
      expect(result.specs).toHaveLength(2);
      expect(result.specs.find((s) => s.name === 'lodash-sub')?.path).toEqual(['lodash']);
    });

    it('records paths for nested dependencies', () => {
      const lock = {
        lockfileVersion: 1,
        dependencies: {
          'pkg-a': {
            version: '1.0.0',
            dependencies: {
              'pkg-b': {
                version: '2.0.0',
                dependencies: {
                  'pkg-c': {
                    version: '3.0.0',
                  },
                },
              },
            },
          },
        },
      };
      const result = parsePackageLock(JSON.stringify(lock));
      const pkgC = result.specs.find((s) => s.name === 'pkg-c');
      expect(pkgC?.path).toEqual(['pkg-a', 'pkg-b']);
    });
  });

  describe('v2 format', () => {
    it('parses packages structure', () => {
      const lock = {
        lockfileVersion: 2,
        packages: {
          '': {
            name: 'my-app',
            version: '1.0.0',
          },
          'node_modules/lodash': {
            name: 'lodash',
            version: '4.17.21',
            resolved: 'https://registry.npmjs.org/lodash/-/lodash-4.17.21.tgz',
          },
          'node_modules/react': {
            name: 'react',
            version: '18.2.0',
            resolved: 'https://registry.npmjs.org/react/-/react-18.2.0.tgz',
          },
        },
      };
      const result = parsePackageLock(JSON.stringify(lock));
      expect(result.specs).toHaveLength(2);
      expect(result.specs.map((s) => s.name).sort()).toEqual(['lodash', 'react']);
    });

    it('parses nested node_modules', () => {
      const lock = {
        lockfileVersion: 2,
        packages: {
          '': {
            name: 'my-app',
            version: '1.0.0',
          },
          'node_modules/pkg-a': {
            name: 'pkg-a',
            version: '1.0.0',
          },
          'node_modules/pkg-a/node_modules/pkg-b': {
            name: 'pkg-b',
            version: '2.0.0',
          },
        },
      };
      const result = parsePackageLock(JSON.stringify(lock));
      expect(result.specs).toHaveLength(2);
      const pkgB = result.specs.find((s) => s.name === 'pkg-b');
      expect(pkgB?.path).toEqual(['pkg-b']);
    });

    it('skips root package entry', () => {
      const lock = {
        lockfileVersion: 2,
        packages: {
          '': {
            name: 'my-app',
            version: '1.0.0',
          },
        },
      };
      const result = parsePackageLock(JSON.stringify(lock));
      // Root entry has empty name/version in packages, should be skipped
      expect(result.specs).toHaveLength(0);
    });
  });

  describe('v3 format', () => {
    it('parses v3 structure', () => {
      const lock = {
        lockfileVersion: 3,
        packages: {
          '': {
            name: 'my-app',
            version: '1.0.0',
          },
          'node_modules/lodash': {
            name: 'lodash',
            version: '4.17.21',
            resolved: 'https://registry.npmjs.org/lodash/-/lodash-4.17.21.tgz',
          },
        },
      };
      const result = parsePackageLock(JSON.stringify(lock));
      expect(result.specs).toHaveLength(1);
      expect(result.specs[0].name).toBe('lodash');
    });
  });

  describe('error handling', () => {
    it('reports error on invalid JSON', () => {
      const result = parsePackageLock('{ invalid json }');
      expect(result.error).toBeDefined();
      expect(result.error).toContain('Invalid JSON');
    });

    it('reports error on missing lockfileVersion', () => {
      const lock = { packages: {} };
      const result = parsePackageLock(JSON.stringify(lock));
      expect(result.error).toContain('lockfileVersion');
    });

    it('reports error on unsupported version', () => {
      const lock = { lockfileVersion: 99 };
      const result = parsePackageLock(JSON.stringify(lock));
      expect(result.error).toContain('Unsupported');
    });

    it('handles v0 version', () => {
      const lock = { lockfileVersion: 0 };
      const result = parsePackageLock(JSON.stringify(lock));
      expect(result.error).toBeDefined();
    });

    it('handles non-numeric lockfileVersion', () => {
      const lock = { lockfileVersion: 'abc' };
      const result = parsePackageLock(JSON.stringify(lock));
      expect(result.error).toBeDefined();
    });
  });

  describe('edge cases', () => {
    it('handles empty input gracefully', () => {
      expect(() => parsePackageLock('')).not.toThrow();
      const result = parsePackageLock('');
      expect(result.specs).toHaveLength(0);
    });

    it('handles null input gracefully', () => {
      const result = parsePackageLock(null as unknown as string);
      expect(result.specs).toHaveLength(0);
    });

    it('skips entries without version', () => {
      const lock = {
        lockfileVersion: 1,
        dependencies: {
          valid: {
            version: '1.0.0',
          },
          invalid: {
            resolved: 'https://example.com',
          },
        },
      };
      const result = parsePackageLock(JSON.stringify(lock));
      expect(result.specs).toHaveLength(1);
      expect(result.specs[0].name).toBe('valid');
    });

    it('reads names from the install path when entries omit `name` (real v2/v3 lockfiles)', () => {
      const lock = {
        lockfileVersion: 3,
        packages: {
          '': { name: 'app', dependencies: { lodash: '^4' } },
          'node_modules/lodash': {
            version: '4.17.21',
            resolved: 'https://registry.npmjs.org/lodash/-/lodash-4.17.21.tgz',
          },
          'node_modules/@babel/core': { version: '7.0.0' },
          'node_modules/a/node_modules/b': { version: '1.0.0' },
          'packages/workspace-dir': { version: '1.0.0' },
        },
      };
      const result = parsePackageLock(JSON.stringify(lock));
      expect(result.specs.map((s) => s.rawSpec).sort()).toEqual([
        '@babel/core@7.0.0',
        'b@1.0.0',
        'lodash@4.17.21',
      ]);
    });

    it('handles scoped packages', () => {
      const lock = {
        lockfileVersion: 2,
        packages: {
          'node_modules/@babel/core': {
            name: '@babel/core',
            version: '7.20.0',
          },
        },
      };
      const result = parsePackageLock(JSON.stringify(lock));
      expect(result.specs).toHaveLength(1);
      expect(result.specs[0].name).toBe('@babel/core');
    });

    it('never throws on arbitrary input', () => {
      const inputs = ['garbage', '{}', 'null', '[]', '{"lockfileVersion":"abc"}', 'undefined'];
      for (const input of inputs) {
        expect(() => parsePackageLock(input)).not.toThrow();
      }
    });
  });

  describe('path extraction', () => {
    it('extracts correct paths from nested dependencies', () => {
      const lock = {
        lockfileVersion: 2,
        packages: {
          'node_modules/a/node_modules/b/node_modules/c': {
            name: 'c',
            version: '1.0.0',
          },
        },
      };
      const result = parsePackageLock(JSON.stringify(lock));
      expect(result.specs).toHaveLength(1);
      // Last component after final node_modules
      expect(result.specs[0].path).toEqual(['c']);
    });

    it('handles scoped packages in paths', () => {
      const lock = {
        lockfileVersion: 2,
        packages: {
          'node_modules/@scope/pkg': {
            name: '@scope/pkg',
            version: '1.0.0',
          },
        },
      };
      const result = parsePackageLock(JSON.stringify(lock));
      expect(result.specs).toHaveLength(1);
      expect(result.specs[0].path).toEqual(['@scope/pkg']);
    });
  });
});
