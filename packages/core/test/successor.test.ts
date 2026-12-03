import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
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
  it('picks the lowest fix above the version, ignoring fixes for older ranges', () => {
    const advisories = [
      adv('A', ['0', '4.17.5']),
      adv('B', ['0', '4.17.19']),
      adv('C', ['0', '4.17.21']),
    ];
    expect(extractFixedVersion(advisories, '4.17.15', latest)).toMatchObject({
      kind: 'version',
      value: '4.17.19',
      sourceUrl: 'https://osv.dev/vulnerability/B',
    });
  });

  it('compares versions numerically, not as strings', () => {
    const advisories = [adv('A', ['0', '4.17.100']), adv('B', ['0', '4.17.9'])];
    expect(extractFixedVersion(advisories, '4.17.1', latest)?.value).toBe('4.17.9');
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
