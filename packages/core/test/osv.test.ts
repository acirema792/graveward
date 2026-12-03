import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { convertOsvVuln, fetchAdvisories } from '../src/osv.js';
import { FixtureDataSource } from '../src/sources/fixture.js';
import { OsvVuln } from '../src/types.js';

describe('convertOsvVuln', () => {
  it('flags CWE-506 read from OSV snake_case database_specific.cwe_ids', () => {
    const adv = convertOsvVuln(
      {
        id: 'GHSA-mh6f-8j2x-4483',
        database_specific: { cwe_ids: ['CWE-506'] },
        affected: [{ package: { name: 'event-stream' } }],
      },
      'event-stream'
    );
    expect(adv.isMalicious).toBe(true);
    expect(adv.cweIds).toEqual(['CWE-506']);
    expect(adv.sourceUrl).toBe('https://osv.dev/vulnerability/GHSA-mh6f-8j2x-4483');
  });

  it('flags an id that starts with MAL-', () => {
    expect(convertOsvVuln({ id: 'MAL-2025-46969' }, 'chalk').isMalicious).toBe(true);
  });

  it('flags an alias that starts with MAL-', () => {
    expect(convertOsvVuln({ id: 'GHSA-x', aliases: ['MAL-2024-1'] }, 'p').isMalicious).toBe(true);
  });

  it('does not flag an ordinary advisory', () => {
    const adv = convertOsvVuln(
      {
        id: 'GHSA-29mw-wpgm-hmr9',
        aliases: ['CVE-2020-28500'],
        database_specific: { cwe_ids: ['CWE-1333'] },
      },
      'lodash'
    );
    expect(adv.isMalicious).toBe(false);
  });

  it('pairs introduced/fixed events (flat event lists) for the requested package only', () => {
    const vuln: OsvVuln = {
      id: 'GHSA-p6mc-m468-83gw',
      affected: [
        {
          package: { name: 'lodash' },
          ranges: [
            {
              type: 'SEMVER',
              events: [
                { introduced: '0' },
                { fixed: '4.17.5' },
                { introduced: '4.17.10' },
                { fixed: '4.17.19' },
              ],
            },
          ],
        },
        {
          package: { name: 'other' },
          ranges: [{ type: 'SEMVER', events: [{ introduced: '0' }, { fixed: '9.9.9' }] }],
        },
      ],
    };
    expect(convertOsvVuln(vuln, 'lodash').fixedRanges).toEqual([
      { introduced: '0', fixed: '4.17.5' },
      { introduced: '4.17.10', fixed: '4.17.19' },
    ]);
  });

  it('property: malicious iff MAL- id, MAL- alias or CWE-506', () => {
    const idArb = fc.oneof(
      fc.constant('MAL-2025-1'),
      fc.constant('GHSA-aaaa-bbbb-cccc'),
      fc.constant('CVE-2020-1')
    );
    const aliasArb = fc.array(fc.oneof(fc.constant('MAL-2024-9'), fc.constant('CVE-2019-5')), {
      maxLength: 3,
    });
    const cweArb = fc.array(fc.constantFrom('CWE-506', 'CWE-79', 'CWE-1333'), { maxLength: 3 });
    fc.assert(
      fc.property(idArb, aliasArb, cweArb, (id, aliases, cwe_ids) => {
        const adv = convertOsvVuln({ id, aliases, database_specific: { cwe_ids } }, 'p');
        const expected =
          id.startsWith('MAL-') ||
          aliases.some((a) => a.startsWith('MAL-')) ||
          cwe_ids.includes('CWE-506');
        return adv.isMalicious === expected;
      })
    );
  });
});

describe('fetchAdvisories', () => {
  const batch = (...ids: string[]) => ({
    results: [{ vulns: ids.map((id) => ({ id, modified: 'x' })) }],
  });

  it('fetches details for every id returned by querybatch', async () => {
    const ds = new FixtureDataSource();
    ds.registerFixture('osv-batch-1-event-stream@3.3.6', batch('GHSA-mh6f-8j2x-4483'));
    ds.registerFixture('https://api.osv.dev/v1/vulns/GHSA-mh6f-8j2x-4483', {
      id: 'GHSA-mh6f-8j2x-4483',
      database_specific: { cwe_ids: ['CWE-506'] },
    });
    const { advisories, sourceErrors } = await fetchAdvisories('event-stream', '3.3.6', ds);
    expect(sourceErrors).toEqual([]);
    expect(advisories.map((a) => [a.id, a.isMalicious])).toEqual([['GHSA-mh6f-8j2x-4483', true]]);
  });

  it('reports a querybatch failure as an osv source error', async () => {
    const { advisories, sourceErrors } = await fetchAdvisories(
      'p',
      '1.0.0',
      new FixtureDataSource()
    );
    expect(advisories).toEqual([]);
    expect(sourceErrors).toHaveLength(1);
    expect(sourceErrors[0].source).toBe('osv');
  });

  it('keeps a MAL- advisory when its detail fetch fails; other failed details are errors', async () => {
    const ds = new FixtureDataSource();
    ds.registerFixture('osv-batch-1-p@1.0.0', batch('MAL-2025-1', 'GHSA-aaaa-bbbb-cccc'));
    const { advisories, sourceErrors } = await fetchAdvisories('p', '1.0.0', ds);
    expect(advisories.map((a) => [a.id, a.isMalicious])).toEqual([['MAL-2025-1', true]]);
    expect(sourceErrors).toHaveLength(1);
    expect(sourceErrors[0].error).toContain('GHSA-aaaa-bbbb-cccc');
  });

  it('returns no advisories for a clean version', async () => {
    const ds = new FixtureDataSource();
    ds.registerFixture('osv-batch-1-p@1.0.0', { results: [{}] });
    expect(await fetchAdvisories('p', '1.0.0', ds)).toEqual({ advisories: [], sourceErrors: [] });
  });
});
