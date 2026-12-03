import { describe, it, expect } from 'vitest';
import { parsePackageJson } from '../src/parse/package-json.js';

const manifest = (dependencies: Record<string, string>) => JSON.stringify({ dependencies });

describe('package.json dependencies that do not come from the registry', () => {
  it.each([
    ['github:owner/repo', 'git-url'],
    ['git+https://example.com/owner/repo.git', 'git-url'],
    ['git://example.com/owner/repo.git', 'git-url'],
    ['file:../local', 'file:'],
    ['link:../local', 'local-path'],
    ['https://example.com/pkg.tgz', 'tarball'],
    ['http://example.com/pkg.tgz', 'tarball'],
  ])('reports %s as skipped (%s), not as a spec', (range, reason) => {
    const result = parsePackageJson(manifest({ thing: range }));
    expect(result.specs).toEqual([]);
    expect(result.skipped).toEqual([{ raw: `thing@${range}`, reason }]);
  });

  it('keeps registry ranges as specs next to skipped ones', () => {
    const result = parsePackageJson(
      manifest({ lodash: '^4.17.0', local: 'file:../x', react: '18' })
    );
    expect(result.specs.map((s) => s.rawSpec)).toEqual(['lodash@^4.17.0', 'react@18']);
    expect(result.skipped).toHaveLength(1);
  });
});

describe('package.json that is not an object', () => {
  it.each(['[]', 'null', '"text"', '42'])('reports %s as an error', (text) => {
    const result = parsePackageJson(text);
    expect(result.error).toMatch(/JSON object/);
    expect(result.specs).toEqual([]);
  });

  it('accepts an empty object', () => {
    expect(parsePackageJson('{}')).toEqual({ specs: [], skipped: [] });
  });
});
