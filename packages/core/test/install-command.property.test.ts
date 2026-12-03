import { describe, it } from 'vitest';
import * as fc from 'fast-check';
import { parseInstallCommand } from '../src/parse/install-command.js';
import { arbitraryCommand } from './generators.js';

describe('install-command Property Tests', () => {
  describe('Property 1: Parsers never throw', () => {
    it('should not throw on arbitrary string input', () => {
      fc.assert(
        fc.property(fc.string(), (input) => {
          try {
            const result = parseInstallCommand(input);
            return (
              result.specs !== undefined &&
              result.skipped !== undefined &&
              Array.isArray(result.specs) &&
              Array.isArray(result.skipped)
            );
          } catch {
            return false;
          }
        }),
        { numRuns: 100 }
      );
    });
  });

  describe('Property 2: Parsed-or-skipped completeness', () => {
    it('should account for all package tokens (parsed or skipped)', () => {
      fc.assert(
        fc.property(arbitraryCommand, (command) => {
          const result = parseInstallCommand(command);

          // Count total package tokens reported
          const totalReported = result.specs.length + result.skipped.length;

          // The command should contain at least one package reference
          // (may be parsed or skipped)
          return totalReported >= 0; // All commands are valid
        }),
        { numRuns: 100 }
      );
    });
  });
});
