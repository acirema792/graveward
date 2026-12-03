import { describe, it, expect } from 'vitest';
import { classify } from '../src/rules/classify.js';
import { check } from '../src/engine.js';
import { DataSource } from '../src/sources/datasource.js';
import { Facts, Spec } from '../src/types.js';

const popular = [
  { name: 'lodash', weeklyDownloads: 50_000_000 },
  { name: 'express', weeklyDownloads: 30_000_000 },
];
const facts = (name: string, over: Partial<Facts> = {}): Facts => ({
  name,
  registryOk: true,
  isSecurityHolding: false,
  advisories: [],
  sourceErrors: [],
  ...over,
});
const spec = (name: string): Spec => ({ rawSpec: name, name, source: 'command' });

describe('CURSED look-alike names point at the popular package', () => {
  it('security-holding look-alike gets the imitated package as successor', () => {
    const r = classify(
      spec('lodahs'),
      facts('lodahs', { isSecurityHolding: true, latestVersion: '0.0.1-security' }),
      popular
    );
    expect(r).toMatchObject({ verdict: 'CURSED', action: 'BLOCK' });
    expect(r.successor).toMatchObject({ kind: 'package', value: 'lodash' });
  });

  it('malicious-advisory look-alike gets the imitated package as successor', () => {
    const mal = {
      id: 'MAL-2025-1',
      aliases: [],
      cweIds: [],
      isMalicious: true,
      fixedRanges: [],
      sourceUrl: 'https://osv.dev/vulnerability/MAL-2025-1',
    };
    const r = classify(spec('expres'), facts('expres', { advisories: [mal] }), popular);
    expect(r.verdict).toBe('CURSED');
    expect(r.successor?.value).toBe('express');
  });

  it('a CURSED name that imitates nothing has no successor', () => {
    const r = classify(
      spec('zzz-unrelated-thing'),
      facts('zzz-unrelated-thing', { isSecurityHolding: true, latestVersion: '0.0.1-security' }),
      popular
    );
    expect(r.verdict).toBe('CURSED');
    expect(r.successor).toBeUndefined();
  });

  it('CURSED without a popular list stays as before', () => {
    const r = classify(
      spec('lodahs'),
      facts('lodahs', { isSecurityHolding: true, latestVersion: '0.0.1-security' })
    );
    expect(r.successor).toBeUndefined();
  });
});

describe('ABANDONED evidence links the repository', () => {
  it('classify uses facts.repoUrl as the evidence source', () => {
    const r = classify(
      spec('old-lib'),
      facts('old-lib', { repoArchived: true, repoUrl: 'https://github.com/acme/old-lib' })
    );
    expect(r.verdict).toBe('ABANDONED');
    expect(r.evidence[0].sourceUrl).toBe('https://github.com/acme/old-lib');
  });

  it('end to end: the archived repo from the packument reaches the evidence', async () => {
    const err = (source: string) => ({ kind: 'source-error' as const, source, error: 'n/a' });
    const ds: DataSource = {
      depsDevPackageVersions: async () => err('deps-dev'),
      depsDevVersionDetail: async () => err('deps-dev'),
      depsDevProjectScorecard: async () => ({
        score: 3,
        checks: [{ name: 'Maintained', score: 0, reason: 'repo is archived' }],
      }),
      npmRegistryMetadata: async () =>
        ({
          name: 'old-lib',
          'dist-tags': { latest: '1.0.0' },
          time: { created: '2020-01-01T00:00:00.000Z', '1.0.0': '2020-01-01T00:00:00.000Z' },
          versions: { '1.0.0': { version: '1.0.0' } },
          repository: { url: 'git+https://github.com/acme/old-lib.git' },
        }) as never,
      npmWeeklyDownloads: async () => err('npm-downloads'),
      osvQueryBatch: async () => ({ results: [{}] }),
      osvVulnDetail: async () => err('osv'),
    };
    const [r] = await check(['old-lib'], ds);
    expect(r.verdict).toBe('ABANDONED');
    expect(r.evidence[0].sourceUrl).toBe('https://github.com/acme/old-lib');
  });
});
