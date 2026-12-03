import { describe, it, expect } from 'vitest';
import { gatherFacts, extractRepoUrl } from '../src/facts.js';
import { FixtureDataSource } from '../src/sources/fixture.js';
import { Spec } from '../src/types.js';

const REGISTRY = 'https://registry.npmjs.org/';
const spec = (name: string, range?: string): Spec => ({
  rawSpec: name,
  name,
  range,
  source: 'command',
});

describe('gatherFacts', () => {
  it('registry 404 sets registryOk=false and records no errors from other sources', async () => {
    const ds = new FixtureDataSource(); // OSV, downloads, deps.dev all have no fixture ⇒ would error
    ds.registerFixture(`${REGISTRY}ghost`, 'NOT_FOUND');
    const facts = await gatherFacts(spec('ghost', '1.0.0'), ds);
    expect(facts.registryOk).toBe(false);
    expect(facts.sourceErrors).toEqual([]);
  });

  it('registry 404 still looks up an exact version in OSV', async () => {
    const ds = new FixtureDataSource();
    ds.registerFixture(`${REGISTRY}gone`, 'NOT_FOUND');
    ds.registerFixture('osv-batch-1-gone@2.0.3', { results: [{ vulns: [{ id: 'MAL-2025-9' }] }] });
    ds.registerFixture('https://api.osv.dev/v1/vulns/MAL-2025-9', { id: 'MAL-2025-9' });
    const facts = await gatherFacts(spec('gone', '2.0.3'), ds);
    expect(facts.registryOk).toBe(false);
    expect(facts.advisories.map((a) => a.id)).toEqual(['MAL-2025-9']);
  });

  it('a registry error (not 404) keeps registryOk=true and records the error', async () => {
    const facts = await gatherFacts(spec('flaky'), new FixtureDataSource());
    expect(facts.registryOk).toBe(true);
    expect(facts.sourceErrors.map((e) => e.source)).toContain('npm-registry');
  });

  it('queries OSV with the exact requested version even when the registry does not list it', async () => {
    const ds = new FixtureDataSource();
    ds.registerFixture(`${REGISTRY}coa`, {
      name: 'coa',
      'dist-tags': { latest: '2.1.3' },
      time: { '2.1.3': '2021-01-01T00:00:00.000Z' },
      versions: { '2.1.3': { version: '2.1.3' } },
    });
    ds.registerFixture('https://api.npmjs.org/downloads/point/last-week/coa', { downloads: 1 });
    ds.registerFixture('osv-batch-1-coa@2.0.3', { results: [{ vulns: [{ id: 'MAL-2025-2' }] }] });
    ds.registerFixture('https://api.osv.dev/v1/vulns/MAL-2025-2', { id: 'MAL-2025-2' });
    const facts = await gatherFacts(spec('coa', '2.0.3'), ds);
    expect(facts.specVersion).toBeUndefined();
    expect(facts.queriedVersion).toBe('2.0.3');
    expect(facts.advisories[0]?.isMalicious).toBe(true);
  });

  it('a bare name is queried at dist-tags.latest and uses that version publish time', async () => {
    const ds = new FixtureDataSource();
    ds.registerFixture(`${REGISTRY}p`, {
      name: 'p',
      'dist-tags': { latest: '1.2.0' },
      time: {
        created: '2010-01-01T00:00:00.000Z',
        '1.2.0': '2024-05-05T00:00:00.000Z',
        '1.3.0-beta': 'z',
      },
      versions: { '1.2.0': { version: '1.2.0' }, '1.3.0-beta': { version: '1.3.0-beta' } },
    });
    const facts = await gatherFacts(spec('p'), ds);
    expect(facts.queriedVersion).toBe('1.2.0');
    expect(facts.lastPublishAt).toBe('2024-05-05T00:00:00.000Z');
  });
});

describe('extractRepoUrl', () => {
  const url = (repository: unknown) => extractRepoUrl({ repository });
  it.each([
    ['git+ssh://git@github.com/Marak/colors.js.git', 'https://github.com/Marak/colors.js'],
    ['git+https://github.com/lodash/lodash.git', 'https://github.com/lodash/lodash'],
    [
      'git://github.com/dominictarr/event-stream.git',
      'https://github.com/dominictarr/event-stream',
    ],
    ['https://github.com/vercel/ms', 'https://github.com/vercel/ms'],
    ['https://github.com/o/r/tree/main/packages/x', 'https://github.com/o/r'],
    ['git@github.com:o/r.git', 'https://github.com/o/r'],
    ['github:o/r', 'https://github.com/o/r'],
  ])('%s -> %s', (raw, expected) => {
    expect(url(raw)).toBe(expected);
    expect(url({ type: 'git', url: raw })).toBe(expected);
  });
  it('returns undefined for non-GitHub or missing repositories', () => {
    expect(url('https://gitlab.com/o/r.git')).toBeUndefined();
    expect(url(undefined)).toBeUndefined();
    expect(extractRepoUrl({})).toBeUndefined();
  });
});
