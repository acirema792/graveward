import { describe, it } from 'vitest';
import * as fc from 'fast-check';
import { parsePackageLock } from '../src/parse/package-lock.js';

describe('parsePackageLock Property Tests', () => {
  describe('Property 1: Parser never throws on arbitrary strings', () => {
    it('Feature: graveward-core, Property 1 (package-lock)', () => {
      fc.assert(
        fc.property(fc.string(), (input) => {
          // Should never throw on any string input
          const result = parsePackageLock(input);
          // Result should always have specs and skipped arrays
          return Array.isArray(result.specs) && Array.isArray(result.skipped);
        }),
        { numRuns: 100 }
      );
    });
  });
});
