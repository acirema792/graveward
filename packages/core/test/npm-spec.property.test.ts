import { describe, it } from 'vitest';
import * as fc from 'fast-check';
import { parseSpec, formatSpec } from '../src/parse/npm-spec.js';
import { arbitrarySpec } from './generators.js';

describe('npm-spec Property Tests', () => {
  describe('Property 3: Spec round-trip', () => {
    it('should round-trip spec from arbitrary grammar', () => {
      fc.assert(
        fc.property(arbitrarySpec, (spec) => {
          const formatted = formatSpec(spec);
          const reparsed = parseSpec(formatted);

          // Reparsed should match original on name and range
          return reparsed !== null && reparsed.name === spec.name && reparsed.range === spec.range;
        }),
        { numRuns: 100 }
      );
    });
  });
});
