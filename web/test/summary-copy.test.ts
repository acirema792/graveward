import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { summarise, verdictOfTheNight } from '../src/results/summary';
import { previewLabel } from '../src/results/recorded';
import type { CheckResult } from '../src/engine';
import { arbResults, result } from './generators';

const fix = (kind: 'version' | 'package', value: string): CheckResult['successor'] => ({
  kind,
  value,
  sourceUrl: 'https://osv.dev/vulnerability/MAL-0000-1',
  reason: 'nearest clean version',
});
const cursed = (name: string, successor?: CheckResult['successor']) =>
  result('CURSED', name, { successor });

describe('R3-7b: the verdict of the night does not say "0 need resurrection" over named fixes', () => {
  it('says clean versions are named when every blocked row has a version successor', () => {
    const rs = [
      cursed('chalk', fix('version', '5.6.2')),
      cursed('debug', fix('version', '4.4.3')),
      cursed('tinycolor', fix('version', '4.1.2')),
      result('ALIVE', 'ms'),
    ];
    expect(verdictOfTheNight(summarise(rs))).toBe(
      '3 must be stopped at the gate — clean versions named, 0 more need resurrection.'
    );
  });

  it('says alternatives are named when the successors are packages', () => {
    const rs = [cursed('a', fix('package', 'b')), cursed('c', fix('version', '1.0.1'))];
    expect(verdictOfTheNight(summarise(rs))).toBe(
      '2 must be stopped at the gate — alternatives named, 0 more need resurrection.'
    );
  });

  it('keeps the plain sentence when any blocked row has no successor, or nothing is blocked', () => {
    const mixed = [cursed('a', fix('version', '1.0.1')), cursed('b')];
    expect(verdictOfTheNight(summarise(mixed))).toBe(
      '2 must be stopped at the gate, 0 need resurrection.'
    );
    expect(verdictOfTheNight(summarise([result('ALIVE', 'a')]))).toBe(
      'A quiet night. 0 must be stopped at the gate, 0 need resurrection.'
    );
  });

  it('keeps the spec sentence for plain counts', () => {
    expect(verdictOfTheNight({ block: 3, warn: 9, total: 20 })).toBe(
      '3 must be stopped at the gate, 9 need resurrection.'
    );
  });

  it('property: the sentence still carries exactly the BLOCK and WARN counts', () => {
    fc.assert(
      fc.property(arbResults(), (rs) => {
        const s = summarise(rs);
        const digits = verdictOfTheNight(s).match(/\d+/g)!.map(Number);
        expect(digits).toEqual([s.block, s.warn]);
      }),
      { numRuns: 120 }
    );
  });
});

describe('R3-7b: the recorded-scene label matches how the scene is used', () => {
  it('says click a stone on a wide screen and tap a card on a phone', () => {
    expect(previewLabel('2026-12-03')).toBe('Recorded Dec 3, 2026 — click a stone');
    expect(previewLabel('2026-12-03', true)).toBe('Recorded Dec 3, 2026 — tap a card');
  });
});
