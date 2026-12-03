import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { gt, gte, lte } from 'semver';
import { extractFixedVersion, extractSuccessorFromMessage } from '../src/rules/successor.js';
import { Advisory } from '../src/types.js';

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
