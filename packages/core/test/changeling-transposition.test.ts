import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import {
  damerauLevenshteinDistance,
  levenshteinDistance,
  detectChangeling,
} from '../src/rules/changeling.js';
import { classify } from '../src/rules/classify.js';
import type { Facts, Spec } from '../src/types.js';

const popular = [
  { name: 'react', weeklyDownloads: 25_000_000 },
  { name: 'axios', weeklyDownloads: 40_000_000 },
];
const spec = (name: string): Spec => ({ rawSpec: name, name, source: 'command' });
const facts = (name: string, over: Partial<Facts> = {}): Facts => ({
  name,
  registryOk: true,
  isSecurityHolding: false,
  advisories: [],
  sourceErrors: [],
  ...over,
});

const swapAdjacent = (s: string, i: number): string =>
  s.slice(0, i) + s[i + 1] + s[i] + s.slice(i + 2);

describe('Damerau (optimal string alignment) distance', () => {
  it('counts one adjacent transposition as one edit', () => {
    expect(damerauLevenshteinDistance('raect', 'react')).toBe(1);
    expect(damerauLevenshteinDistance('axiso', 'axios')).toBe(1);
    expect(levenshteinDistance('raect', 'react')).toBe(2);
  });

  it('agrees with Levenshtein on insertions, deletions and substitutions', () => {
    expect(damerauLevenshteinDistance('reaact', 'react')).toBe(1);
    expect(damerauLevenshteinDistance('reect', 'react')).toBe(1);
    expect(damerauLevenshteinDistance('', 'abc')).toBe(3);
    expect(damerauLevenshteinDistance('same', 'same')).toBe(0);
  });

  it('is never larger than Levenshtein, and a swap of neighbours costs at most 1', () => {
    const word = fc.string({ unit: fc.constantFrom(...'abcde-'), maxLength: 12 });
    fc.assert(
      fc.property(word, word, (a, b) => {
        return damerauLevenshteinDistance(a, b) <= levenshteinDistance(a, b);
      }),
      { numRuns: 300 }
    );
    fc.assert(
      fc.property(
        word.filter((s) => s.length >= 2),
        fc.nat(),
        (a, n) => {
          const swapped = swapAdjacent(a, n % (a.length - 1));
          return damerauLevenshteinDistance(a, swapped) <= 1;
        }
      ),
      { numRuns: 300 }
    );
  });
});

describe('transposed names', () => {
  it('raect is a CHANGELING of react', () => {
    expect(detectChangeling('raect', 500, popular)).toBe('react');
    const r = classify(spec('raect'), facts('raect', { weeklyDownloads: 500 }), popular);
    expect(r.verdict).toBe('CHANGELING');
    expect(r.action).toBe('BLOCK');
    expect(r.successor?.value).toBe('react');
  });

  it('axiso is a CHANGELING of axios', () => {
    expect(detectChangeling('axiso', 500, popular)).toBe('axios');
  });

  it('a security-holding transposition stays CURSED and now points at the real package', () => {
    const r = classify(
      spec('axois'),
      facts('axois', { isSecurityHolding: true, latestVersion: '0.0.1-security' }),
      popular
    );
    expect(r.verdict).toBe('CURSED');
    expect(r.successor?.value).toBe('axios');
  });
});
