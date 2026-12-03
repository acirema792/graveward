import { describe, it, expect } from 'vitest';
import { parsePackageJson } from '../src/parse/package-json.js';

describe('parsePackageJson', () => {
  it('parses dependencies field', () => {
    const pkg = {
      name: 'test-app',
      dependencies: {
        lodash: '^4.17.0',
        react: '18.2.0',
      },
    };
    const result = parsePackageJson(JSON.stringify(pkg));
    expect(result.specs).toHaveLength(2);
    expect(result.specs[0]).toMatchObject({
      name: 'lodash',
      range: '^4.17.0',
      source: 'package.json',
    });
    expect(result.specs[1]).toMatchObject({
      name: 'react',
      range: '18.2.0',
      source: 'package.json',
    });
  });

  it('parses devDependencies field', () => {
    const pkg = {
      name: 'test-app',
      devDependencies: {
        vitest: '^1.0.0',
      },
    };
    const result = parsePackageJson(JSON.stringify(pkg));
    expect(result.specs).toHaveLength(1);
    expect(result.specs[0]).toMatchObject({
      name: 'vitest',
      range: '^1.0.0',
      source: 'package.json',
    });
  });

  it('parses optionalDependencies field', () => {
    const pkg = {
      optionalDependencies: {
        'optional-pkg': '1.0.0',
      },
    };
    const result = parsePackageJson(JSON.stringify(pkg));
    expect(result.specs).toHaveLength(1);
    expect(result.specs[0]).toMatchObject({
      name: 'optional-pkg',
      range: '1.0.0',
    });
  });

  it('parses peerDependencies field', () => {
    const pkg = {
      peerDependencies: {
        react: '>=16.0.0',
      },
    };
    const result = parsePackageJson(JSON.stringify(pkg));
    expect(result.specs).toHaveLength(1);
    expect(result.specs[0]).toMatchObject({
      name: 'react',
      range: '>=16.0.0',
    });
  });

  it('parses all dependency fields together', () => {
    const pkg = {
      dependencies: { 'dep-1': '1.0.0' },
      devDependencies: { 'dev-1': '2.0.0' },
      optionalDependencies: { 'opt-1': '3.0.0' },
      peerDependencies: { 'peer-1': '4.0.0' },
    };
    const result = parsePackageJson(JSON.stringify(pkg));
    expect(result.specs).toHaveLength(4);
  });

  it('handles scoped package names', () => {
    const pkg = {
      dependencies: {
        '@babel/core': '7.20.0',
        '@types/node': '^20.0.0',
      },
    };
    const result = parsePackageJson(JSON.stringify(pkg));
    expect(result.specs).toHaveLength(2);
    expect(result.specs[0]).toMatchObject({
      name: '@babel/core',
      range: '7.20.0',
    });
  });

  it('handles empty package.json', () => {
    const result = parsePackageJson('{}');
    expect(result.specs).toHaveLength(0);
    expect(result.skipped).toHaveLength(0);
    expect(result.error).toBeUndefined();
  });

  it('ignores non-string dependency values', () => {
    const pkg = {
      dependencies: {
        'valid-pkg': '1.0.0',
        'invalid-pkg': { version: '2.0.0' },
      },
    };
    const result = parsePackageJson(JSON.stringify(pkg));
    expect(result.specs).toHaveLength(1);
    expect(result.specs[0].name).toBe('valid-pkg');
  });

  it('reports error on invalid JSON', () => {
    const result = parsePackageJson('{ invalid json }');
    expect(result.specs).toHaveLength(0);
    expect(result.error).toBeDefined();
    expect(result.error).toContain('Invalid JSON');
  });

  it('handles missing dependency fields gracefully', () => {
    const pkg = { name: 'test', version: '1.0.0' };
    const result = parsePackageJson(JSON.stringify(pkg));
    expect(result.specs).toHaveLength(0);
    expect(result.error).toBeUndefined();
  });

  it('handles empty dependency objects', () => {
    const pkg = {
      dependencies: {},
      devDependencies: {},
    };
    const result = parsePackageJson(JSON.stringify(pkg));
    expect(result.specs).toHaveLength(0);
  });

  it('never throws on arbitrary input', () => {
    expect(() => parsePackageJson('')).not.toThrow();
    expect(() => parsePackageJson(null as unknown as string)).not.toThrow();
    expect(() => parsePackageJson(undefined as unknown as string)).not.toThrow();
    expect(() => parsePackageJson('not json at all')).not.toThrow();
  });

  it('filters out invalid spec tokens', () => {
    const pkg = {
      dependencies: {
        'valid-name': '1.0.0',
        '-invalid': '2.0.0', // invalid: starts with dash
      },
    };
    const result = parsePackageJson(JSON.stringify(pkg));
    // Only valid-name should be parsed
    expect(result.specs.filter((s) => s.name === 'valid-name')).toHaveLength(1);
  });
});
