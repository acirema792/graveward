import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { createHash } from 'node:crypto';
import { sha1Hex } from '../src/sources/sha1.js';

describe('sha1Hex', () => {
  it('matches known vectors', () => {
    expect(sha1Hex('')).toBe('da39a3ee5e6b4b0d3255bfef95601890afd80709');
    expect(sha1Hex('abc')).toBe('a9993e364706816aba3e25717850c26c9cd0d89d');
  });
  it('property: equals node crypto sha1 for any string', () => {
    fc.assert(
      fc.property(fc.fullUnicodeString({ maxLength: 300 }), (s) => {
        expect(sha1Hex(s)).toBe(createHash('sha1').update(s).digest('hex'));
      }),
      { numRuns: 200 }
    );
  });
});
