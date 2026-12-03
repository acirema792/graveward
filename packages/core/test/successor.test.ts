import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { gt, gte, lte } from 'semver';
import {
  extractFixedVersion,
  extractSuccessorFromMessage,
  isAffectedBy,
  type VersionInfo,
} from '../src/rules/successor.js';
import { Advisory } from '../src/types.js';
import { convertOsvVuln } from '../src/osv.js';

const adv = (id: string, ...ranges: [string, string][]): Advisory => ({
  id,
  aliases: [],
  cweIds: [],
  isMalicious: false,
  fixedRanges: ranges.map(([introduced, fixed]) => ({ introduced, fixed })),
  sourceUrl: `https://osv.dev/vulnerability/${id}`,
});
const latest = { name: 'lodash', version: '4.17.21' };

describe('extractFixedVersion', () => {
  it('picks the smallest version that fixes every advisory affecting the version', () => {
    const advisories = [
      adv('A', ['0', '4.17.5']),
      adv('B', ['0', '4.17.19']),
      adv('C', ['0', '4.17.21']),
    ];
    expect(extractFixedVersion(advisories, '4.17.15', latest)).toMatchObject({
      kind: 'version',
      value: '4.17.21',
      sourceUrl: 'https://osv.dev/vulnerability/C',
    });
  });

  it('picks the smallest version that fixes every advisory affecting the version', () => {
    const advisories = [adv('A', ['0', '4.17.100']), adv('B', ['0', '4.17.9'])];
    expect(extractFixedVersion(advisories, '4.17.1', latest)?.value).toBe('4.17.100');
  });

  it('moves past a later advisory range that would contain the first suggestion', () => {
    const advisories = [adv('A', ['0', '4.17.19']), adv('B', ['4.17.19', '4.17.25'])];
    // 4.17.15 is only inside A, but 4.17.19 is inside B, so the suggestion is B's fix
    expect(extractFixedVersion(advisories, '4.17.15', latest)).toMatchObject({
      value: '4.17.25',
      sourceUrl: 'https://osv.dev/vulnerability/B',
    });
  });

  it('falls back to latest when no range carries a fix', () => {
    expect(extractFixedVersion([adv('A')], '4.17.15', latest)).toMatchObject({
      value: '4.17.21',
      reason: 'latest version',
    });
  });

  it('returns undefined when there is neither a fix nor a latest version', () => {
    expect(extractFixedVersion([], undefined, { name: 'x' })).toBeUndefined();
  });

  it('property: the suggested fix is always above the queried version', () => {
    const ver = fc.tuple(fc.nat(20), fc.nat(20), fc.nat(20)).map((p) => p.join('.'));
    fc.assert(
      fc.property(ver, fc.array(ver, { maxLength: 5 }), (version, fixes) => {
        const out = extractFixedVersion(
          fixes.map((f, i) => adv(`A${i}`, ['0', f])),
          version,
          { name: 'x' }
        );
        if (!out) return true;
        const [a, b, c] = out.value.split('.').map(Number);
        const [x, y, z] = version.split('.').map(Number);
        return a > x || (a === x && (b > y || (b === y && c > z)));
      })
    );
  });
});

describe('extractFixedVersion property', () => {
  const ver = fc.tuple(fc.nat(12), fc.nat(12), fc.nat(12)).map((p) => p.join('.'));
  const range = fc.tuple(ver, ver).map(([a, b]): [string, string] => (gt(a, b) ? [b, a] : [a, b]));
  const advisories = fc
    .array(fc.array(range, { minLength: 1, maxLength: 3 }), { maxLength: 5 })
    .map((groups) => groups.map((ranges, i) => adv(`A${i}`, ...ranges)));

  it('the suggested version is not inside any advisory range in the evidence', () => {
    fc.assert(
      fc.property(advisories, ver, (list, version) => {
        const out = extractFixedVersion(list, version, { name: 'x' });
        if (out?.reason !== 'fixed version from advisory') return true;
        return !list.some((a) =>
          a.fixedRanges.some((r) => lte(r.introduced, out.value) && gt(r.fixed, out.value))
        );
      })
    );
  });

  it('the suggestion fixes every advisory whose range contains the queried version', () => {
    fc.assert(
      fc.property(advisories, ver, (list, version) => {
        const out = extractFixedVersion(list, version, { name: 'x' });
        if (out?.reason !== 'fixed version from advisory') return true;
        return list.every((a) =>
          a.fixedRanges.every(
            (r) => !(lte(r.introduced, version) && gt(r.fixed, version)) || gte(out.value, r.fixed)
          )
        );
      })
    );
  });
});

describe('extractSuccessorFromMessage', () => {
  it('reads "use X instead"', () => {
    expect(extractSuccessorFromMessage('Use uuid instead')).toMatchObject({
      kind: 'package',
      value: 'uuid',
    });
    expect(extractSuccessorFromMessage('please use @scope/pkg instead.')?.value).toBe('@scope/pkg');
  });
  it('returns undefined when the message names no successor', () => {
    expect(extractSuccessorFromMessage('this package is deprecated')).toBeUndefined();
  });
});

describe('extractFixedVersion with the packument version list', () => {
  const open = (id: string, introduced: string, extra: Partial<Advisory> = {}): Advisory => ({
    ...adv(id),
    affectedRanges: [{ introduced }],
    ...extra,
  });
  const versions = (list: string, deprecated: string[] = []): VersionInfo[] =>
    list.split(' ').map((version) => ({ version, deprecated: deprecated.includes(version) }));

  it('fix equals the queried version: no version successor, even with latest equal to it', () => {
    // hbs-style: the only "fix" is the queried version itself (range open, latest is the same)
    const a: Advisory = { ...adv('H', ['0', '4.4.0']), affectedRanges: [{ introduced: '0' }] };
    const out = extractFixedVersion(
      [a],
      '4.4.0',
      { name: 'hbs', version: '4.4.0' },
      versions('4.4.0')
    );
    expect(out).toBeUndefined();
    expect(extractFixedVersion([a], '4.4.0', { name: 'hbs', version: '4.4.0' })).toBeUndefined();
  });

  it('a cursed version gets the nearest clean version above it', () => {
    // chalk-style: 5.6.1 is malicious (explicit version list); 5.6.2 is the nearest clean one
    const mal: Advisory = { ...adv('MAL-1'), isMalicious: true, affectedVersions: ['5.6.1'] };
    const out = extractFixedVersion(
      [mal],
      '5.6.1',
      { name: 'chalk', version: '6.0.1' },
      versions('5.6.0 5.6.1 5.6.2 6.0.0 6.0.1')
    );
    expect(out).toMatchObject({ kind: 'version', value: '5.6.2' });
  });

  it('skips a deprecated candidate', () => {
    const out = extractFixedVersion(
      [adv('A', ['0', '4.18.0'])],
      '4.17.15',
      { name: 'lodash', version: '4.18.1' },
      versions('4.17.15 4.18.0 4.18.1', ['4.18.0'])
    );
    expect(out?.value).toBe('4.18.1');
  });

  it('skips a candidate inside a range that has no fix or ends at last_affected', () => {
    const a: Advisory = {
      ...adv('A', ['0', '2.0.0']),
      affectedRanges: [
        { introduced: '0', fixed: '2.0.0' },
        { introduced: '2.0.0', lastAffected: '2.1.0' },
      ],
    };
    expect(
      extractFixedVersion([a], '1.0.0', { name: 'p' }, versions('1.0.0 2.0.0 2.1.0 2.2.0'))?.value
    ).toBe('2.2.0');
    expect(
      extractFixedVersion(
        [open('B', '2.1.0'), a],
        '1.0.0',
        { name: 'p' },
        versions('1.0.0 2.0.0 2.2.0')
      )
    ).toBeUndefined();
  });

  it('never suggests a prerelease for a stable version', () => {
    const out = extractFixedVersion(
      [adv('A', ['0', '1.1.0'])],
      '1.0.0',
      { name: 'p' },
      versions('1.0.0 1.0.1-beta.1 1.1.0')
    );
    expect(out?.value).toBe('1.1.0');
  });

  it('property: the suggestion is never deprecated, never queried, and never inside any advisory range', () => {
    const ver = fc.tuple(fc.nat(6), fc.nat(6), fc.nat(6)).map((p) => p.join('.'));
    const range = fc
      .tuple(ver, ver, fc.constantFrom('fixed', 'last', 'open'))
      .map(([a, b, kind]) => {
        const [lo, hi] = gt(a, b) ? [b, a] : [a, b];
        return kind === 'fixed'
          ? { introduced: lo, fixed: hi }
          : kind === 'last'
            ? { introduced: lo, lastAffected: hi }
            : { introduced: lo };
      });
    const advisories = fc
      .array(fc.array(range, { minLength: 1, maxLength: 3 }), { maxLength: 4 })
      .map((groups) => groups.map((r, i) => ({ ...adv(`A${i}`), affectedRanges: r })));
    const catalog = fc
      .uniqueArray(ver, { minLength: 1, maxLength: 25 })
      .chain((vs) =>
        fc
          .array(fc.boolean(), { minLength: vs.length, maxLength: vs.length })
          .map((flags) => vs.map((version, i) => ({ version, deprecated: flags[i] })))
      );
    fc.assert(
      fc.property(advisories, catalog, ver, (list, cat, queried) => {
        const out = extractFixedVersion(list, queried, { name: 'x', version: '9.9.9' }, cat);
        if (!out) return true;
        const info = cat.find((c) => c.version === out.value);
        return (
          out.kind === 'version' &&
          info !== undefined &&
          !info.deprecated &&
          out.value !== queried &&
          gt(out.value, queried) &&
          !list.some((a) => isAffectedBy(a, out.value))
        );
      })
    );
  });
});

describe('convertOsvVuln affected ranges', () => {
  it('keeps open ranges, last_affected ranges and listed versions; skips GIT ranges', () => {
    const a = convertOsvVuln(
      {
        id: 'X',
        affected: [
          {
            package: { name: 'p' },
            versions: ['1.2.3'],
            ranges: [
              {
                type: 'SEMVER',
                events: [{ introduced: '0' }, { last_affected: '1.5.0' }, { introduced: '3.0.0' }],
              },
              { type: 'GIT', events: [{ introduced: 'abc' }, { fixed: 'def' }] },
            ],
          },
        ],
      },
      'p'
    );
    expect(a.affectedRanges).toEqual([
      { introduced: '0', lastAffected: '1.5.0' },
      { introduced: '3.0.0' },
    ]);
    expect(a.affectedVersions).toEqual(['1.2.3']);
    expect(isAffectedBy(a, '1.5.0')).toBe(true);
    expect(isAffectedBy(a, '2.0.0')).toBe(false);
    expect(isAffectedBy(a, '9.0.0')).toBe(true);
  });
});
