import { describe, it, expect, vi, afterEach } from 'vitest';
import { check } from '../src/engine.js';
import { gatherFacts } from '../src/facts.js';
import { LiveHttpDataSource } from '../src/sources/live-http.js';
import { FixtureDataSource } from '../src/sources/fixture.js';
import { Spec } from '../src/types.js';

/** Packages whose source repo deps.dev does not know: the project endpoint answers 404. */
const PACKAGES: Record<string, string> = {
  '@vitejs/release-scripts': 'vitejs/release-scripts',
  '@e18e/eslint-plugin': 'e18e/eslint-plugin',
  '@t3-oss/env-nextjs': 't3-oss/t3-env',
};
const daysAgo = (n: number) => new Date(Date.now() - n * 86_400_000).toISOString();

function packument(name: string, repo: string, published: string) {
  return {
    name,
    'dist-tags': { latest: '1.0.0' },
    time: { created: published, '1.0.0': published },
    versions: { '1.0.0': { version: '1.0.0' } },
    repository: { type: 'git', url: `git+https://github.com/${repo}.git` },
  };
}

/** A fetch whose registry knows the packages, OSV is clean, and deps.dev answers `projectStatus`. */
function stubFetch(projectStatus: number, published: string) {
  return vi.fn(async (input: unknown) => {
    const url = String(input);
    const ok = (body: unknown) => ({ status: 200, json: async () => body });
    if (url.startsWith('https://api.deps.dev/v3/projects/')) {
      // a real 5xx/429 error page is HTML, so its body does not parse as JSON
      return {
        status: projectStatus,
        json: async () => {
          if (projectStatus >= 400) throw new SyntaxError('Unexpected token < in JSON');
          return {};
        },
      };
    }
    if (url.startsWith('https://registry.npmjs.org/')) {
      const name = decodeURIComponent(url.slice('https://registry.npmjs.org/'.length));
      return PACKAGES[name]
        ? ok(packument(name, PACKAGES[name], published))
        : { status: 404, json: async () => ({}) };
    }
    if (url === 'https://api.osv.dev/v1/querybatch') return ok({ results: [{}] });
    return { status: 404, json: async () => ({}) };
  });
}

const spec = (name: string): Spec => ({ rawSpec: name, name, source: 'command' });
const realFetch = global.fetch;
afterEach(() => {
  global.fetch = realFetch;
});

describe('R3-3: a deps.dev project 404 means "no scorecard", not "source failed"', () => {
  it.each(Object.keys(PACKAGES))('%s is ALIVE with no source error', async (name) => {
    global.fetch = stubFetch(404, daysAgo(30)) as never;
    const [r] = await check([name], new LiveHttpDataSource());
    expect(r.verdict).toBe('ALIVE');
    expect(r.action).toBe('ALLOW');
    expect(r.evidence.map((e) => e.kind)).not.toContain('source-error');
  });

  it.each(Object.keys(PACKAGES))('%s is DORMANT when its last release is old', async (name) => {
    global.fetch = stubFetch(404, '2019-01-01T00:00:00.000Z') as never;
    const [r] = await check([name], new LiveHttpDataSource());
    expect(r.verdict).toBe('DORMANT');
  });

  it('gatherFacts leaves repoArchived unknown and records no error', async () => {
    global.fetch = stubFetch(404, daysAgo(30)) as never;
    const facts = await gatherFacts(spec('@t3-oss/env-nextjs'), new LiveHttpDataSource());
    expect(facts.repoUrl).toBe('https://github.com/t3-oss/t3-env');
    expect(facts.repoArchived).toBeUndefined();
    expect(facts.sourceErrors).toEqual([]);
  });

  it('a fixture marked NOT_FOUND behaves the same way', async () => {
    const ds = new FixtureDataSource();
    ds.registerFixture(
      'https://registry.npmjs.org/@e18e%2Feslint-plugin',
      packument('@e18e/eslint-plugin', 'e18e/eslint-plugin', daysAgo(30))
    );
    ds.registerFixture('osv-batch-1-@e18e/eslint-plugin@1.0.0', { results: [{}] });
    ds.registerFixture(
      'https://api.deps.dev/v3/projects/github.com%2Fe18e%2Feslint-plugin',
      'NOT_FOUND'
    );
    const facts = await gatherFacts(spec('@e18e/eslint-plugin'), ds);
    expect(facts.sourceErrors).toEqual([]);
  });

  it('a 5xx from deps.dev is still a source error (UNKNOWN)', async () => {
    global.fetch = stubFetch(503, daysAgo(30)) as never;
    const [r] = await check(['@vitejs/release-scripts'], new LiveHttpDataSource());
    expect(r.verdict).toBe('UNKNOWN');
    expect(r.evidence.map((e) => e.detail).join(' ')).toContain('deps-dev-scorecard');
  });

  it('a 429 from deps.dev is still a source error (UNKNOWN)', async () => {
    global.fetch = stubFetch(429, daysAgo(30)) as never;
    const facts = await gatherFacts(spec('@e18e/eslint-plugin'), new LiveHttpDataSource());
    expect(facts.sourceErrors.map((e) => e.source)).toContain('deps-dev-scorecard');
  });
});
