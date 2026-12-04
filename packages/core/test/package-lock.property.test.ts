import { describe, it } from 'vitest';
import * as fc from 'fast-check';
import { parsePackageLock } from '../src/parse/package-lock.js';
import { parsePnpmLock } from '../src/parse/pnpm-lock.js';
import { parseYarnLock } from '../src/parse/yarn-lock.js';
import { parseSpec } from '../src/parse/npm-spec.js';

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

// pnpm-lock.yaml and yarn.lock parsers share this file: the repo counts fast-check test files
// (FACTS.md "fast-check-files"), so lockfile property tests live in one file.
describe('pnpm-lock.yaml and yarn.lock parsers: Property Tests', () => {
  const ident = fc.stringMatching(/^[a-z][a-z0-9]{0,8}$/);
  const pkgName = fc
    .tuple(fc.boolean(), ident, ident)
    .map(([scoped, scope, name]) => (scoped ? `@${scope}/${name}` : name));
  const version = fc.tuple(fc.nat(30), fc.nat(30), fc.nat(30)).map(([a, b, c]) => `${a}.${b}.${c}`);
  const entries = fc.array(fc.tuple(pkgName, version), { maxLength: 15 });
  const peer = fc.constantFrom('', '(react@18.2.0)', '(react@18.2.0)(foo@1.0.0)');

  const isValidName = (name: string) => {
    const parsed = parseSpec(name);
    return parsed !== null && parsed.name === name && parsed.range === undefined;
  };
  const wellFormed = (specs: { name: string; range?: string }[]) => {
    const seen = new Set<string>();
    for (const s of specs) {
      if (!isValidName(s.name) || !s.range) return false;
      const key = `${s.name}@${s.range}`;
      if (seen.has(key)) return false;
      seen.add(key);
    }
    return true;
  };

  it('pnpm: names are valid npm names, name@version pairs are unique, input pairs round-trip', () => {
    fc.assert(
      fc.property(entries, fc.constantFrom('v5', 'v6', 'v9'), peer, (list, format, suffix) => {
        const keys = list.map(([n, v]) =>
          format === 'v5'
            ? `  /${n}/${v}${suffix ? '_react@18.2.0' : ''}:`
            : format === 'v6'
              ? `  /${n}@${v}${suffix}:`
              : `  '${n}@${v}${suffix}':`
        );
        const lockfileVersion = format === 'v5' ? '5.4' : format === 'v6' ? "'6.0'" : "'9.0'";
        const text = `lockfileVersion: ${lockfileVersion}\n\npackages:\n${keys.join('\n    dev: false\n')}\n`;
        const { specs } = parsePnpmLock(text);
        const expected = [...new Set(list.map(([n, v]) => `${n}@${v}`))].sort();
        return (
          wellFormed(specs) &&
          JSON.stringify(specs.map((s) => s.rawSpec).sort()) === JSON.stringify(expected)
        );
      }),
      { numRuns: 100 }
    );
  });

  it('yarn: names are valid npm names, name@version pairs are unique, input pairs round-trip', () => {
    fc.assert(
      fc.property(entries, fc.boolean(), (list, berry) => {
        const blocks = list.map(([n, v]) =>
          berry
            ? `"${n}@npm:^${v}":\n  version: ${v}\n`
            : `"${n}@^${v}", ${n.startsWith('@') ? `"${n}@${v}"` : `${n}@${v}`}:\n  version "${v}"\n`
        );
        const head = berry ? '__metadata:\n  version: 6\n\n' : '# yarn lockfile v1\n\n';
        const { specs } = parseYarnLock(head + blocks.join('\n'));
        const expected = [...new Set(list.map(([n, v]) => `${n}@${v}`))].sort();
        return (
          wellFormed(specs) &&
          JSON.stringify(specs.map((s) => s.rawSpec).sort()) === JSON.stringify(expected)
        );
      }),
      { numRuns: 100 }
    );
  });

  it('neither parser throws on arbitrary text, with or without lockfile markers', () => {
    const markers = fc.constantFrom(
      '',
      "lockfileVersion: '9.0'\npackages:\n",
      '# yarn lockfile v1\n',
      '__metadata:\n  version: 6\n'
    );
    fc.assert(
      fc.property(markers, fc.fullUnicodeString(), (marker, junk) => {
        for (const parse of [parsePnpmLock, parseYarnLock]) {
          const result = parse(marker + junk);
          if (!Array.isArray(result.specs) || !Array.isArray(result.skipped)) return false;
          if (!wellFormed(result.specs)) return false;
        }
        return true;
      }),
      { numRuns: 200 }
    );
  });
});
