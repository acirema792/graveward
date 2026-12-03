import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { classify } from '../src/rules/classify.js';
import { thresholds } from '../src/rules/thresholds.js';
import { loadSuccessors } from '../src/data/loader.js';
import { Advisory, Facts, Spec } from '../src/types.js';

const popular = [
  { name: 'koa', weeklyDownloads: 2_000_000 },
  { name: 'lodash', weeklyDownloads: 50_000_000 },
  { name: 'express', weeklyDownloads: 30_000_000 },
];
const spec = (name: string, range?: string): Spec => ({
  rawSpec: range ? `${name}@${range}` : name,
  name,
  range,
  source: 'command',
});
const mal = (id: string, versions: string[]): Advisory => ({
  id,
  aliases: [],
  cweIds: [],
  isMalicious: true,
  fixedRanges: [],
  affectedVersions: versions,
  sourceUrl: `https://osv.dev/vulnerability/${id}`,
});
const catalogOf = (versions: string[]) =>
  versions.map((version) => ({ version, deprecated: false }));
const facts = (name: string, over: Partial<Facts> = {}): Facts => ({
  name,
  registryOk: true,
  isSecurityHolding: false,
  advisories: [],
  sourceErrors: [],
  ...over,
});

describe('R3-2: a hijacked real package is never sent to an unrelated popular package', () => {
  // coa is a real, widely used package one edit from koa; versions 2.0.3, 2.0.4, 2.1.1, 2.1.3 are malicious
  const coaMal = mal('MAL-2021-1', ['2.0.3', '2.0.4', '2.1.1', '2.1.3']);
  const coaFacts = (over: Partial<Facts> = {}) =>
    facts('coa', {
      queriedVersion: '2.0.3',
      latestVersion: '2.1.3',
      weeklyDownloads: 9_000_000,
      advisories: [coaMal],
      versionCatalog: catalogOf(['2.0.0', '2.0.1', '2.0.2', '2.0.3', '2.0.4', '2.1.1', '2.1.3']),
      ...over,
    });

  it('coa@2.0.3 is CURSED and points at the last clean version, not koa', () => {
    const r = classify(spec('coa', '2.0.3'), coaFacts(), popular);
    expect(r).toMatchObject({ verdict: 'CURSED', action: 'BLOCK' });
    expect(r.successor).toMatchObject({
      kind: 'version',
      value: '2.0.2',
      reason: 'last clean version',
    });
  });

  it('offers no successor when the only clean version is a prerelease', () => {
    const f = coaFacts({
      advisories: [mal('MAL-2021-1', ['2.0.0', '2.0.1', '2.0.2', '2.0.3'])],
      versionCatalog: catalogOf(['2.0.0-beta.1', '2.0.0', '2.0.1', '2.0.2', '2.0.3']),
    });
    const r = classify(spec('coa', '2.0.3'), f, popular);
    expect(r.successor).toBeUndefined();
    expect(r.evidence.map((e) => e.detail)).toContain('no fixed version known; consider replacing');
  });

  it('a package with no clean version at all falls back to the look-alike rule', () => {
    const f = coaFacts({
      advisories: [mal('MAL-2021-1', ['2.0.0', '2.0.1', '2.0.2', '2.0.3'])],
      versionCatalog: catalogOf(['2.0.0', '2.0.1', '2.0.2', '2.0.3']),
    });
    expect(classify(spec('coa', '2.0.3'), f, popular).successor).toMatchObject({
      kind: 'package',
      value: 'koa',
    });
  });

  it('skips deprecated versions and prereleases when looking below', () => {
    const f = coaFacts({
      versionCatalog: [
        { version: '2.0.0', deprecated: false },
        { version: '2.0.1', deprecated: true },
        { version: '2.0.2-beta.1', deprecated: false },
        { version: '2.0.3', deprecated: false },
      ],
    });
    expect(classify(spec('coa', '2.0.3'), f, popular).successor).toMatchObject({ value: '2.0.0' });
  });

  it('rc@1.2.9 -> 1.2.8 when every later version is malicious', () => {
    const f = facts('rc', {
      queriedVersion: '1.2.9',
      latestVersion: '1.2.8',
      weeklyDownloads: 80_000_000,
      advisories: [mal('MAL-2021-2', ['1.2.9', '1.3.9', '2.3.9'])],
      versionCatalog: catalogOf(['1.2.7', '1.2.8', '1.2.9', '1.3.9', '2.3.9']),
    });
    expect(classify(spec('rc', '1.2.9'), f, popular).successor).toMatchObject({
      kind: 'version',
      value: '1.2.8',
    });
  });

  it('chalk@5.6.1 still points up at 5.6.2', () => {
    const f = facts('chalk', {
      queriedVersion: '5.6.1',
      weeklyDownloads: 200_000_000,
      advisories: [mal('MAL-2025-46969', ['5.6.1'])],
      versionCatalog: catalogOf(['5.6.0', '5.6.1', '5.6.2']),
    });
    expect(classify(spec('chalk', '5.6.1'), f, popular).successor).toMatchObject({
      kind: 'version',
      value: '5.6.2',
    });
  });

  it('a security-holding typosquat still points at the package it imitates', () => {
    const f = facts('lodahs', {
      isSecurityHolding: true,
      latestVersion: '0.0.1-security',
      versionCatalog: catalogOf(['0.0.1-security']),
    });
    expect(classify(spec('lodahs'), f, popular).successor).toMatchObject({
      kind: 'package',
      value: 'lodash',
    });
  });

  it('an obscure look-alike with malicious versions points at the imitated package', () => {
    const f = facts('expres', {
      queriedVersion: '1.0.0',
      weeklyDownloads: 40,
      advisories: [mal('MAL-2025-3', ['1.0.0'])],
      versionCatalog: catalogOf(['1.0.0']),
    });
    expect(classify(spec('expres', '1.0.0'), f, popular).successor).toMatchObject({
      kind: 'package',
      value: 'express',
    });
  });

  it('a look-alike with no clean version points at the imitated package, even with many downloads', () => {
    const f = facts('expres', {
      queriedVersion: '1.0.0',
      weeklyDownloads: 5_000_000,
      advisories: [mal('MAL-2025-3', ['1.0.0'])],
      versionCatalog: catalogOf(['1.0.0']),
    });
    expect(classify(spec('expres', '1.0.0'), f, popular).successor).toMatchObject({
      kind: 'package',
      value: 'express',
    });
  });

  it('without a download count the look-alike is not assumed obscure', () => {
    const f = coaFacts({ weeklyDownloads: undefined });
    expect(classify(spec('coa', '2.0.3'), f, popular).successor).toMatchObject({ kind: 'version' });
  });

  it('property: a package with a clean version never gets a different package as successor', () => {
    const name = fc.constantFrom('coa', 'expres', 'lodas', 'kao', 'zzz-other');
    const versions = fc.uniqueArray(fc.tuple(fc.nat(3), fc.nat(5), fc.nat(5)), {
      minLength: 2,
      maxLength: 8,
      selector: (v) => v.join('.'),
    });
    fc.assert(
      fc.property(
        name,
        versions,
        fc.nat(7),
        fc.option(
          fc.integer({ min: thresholds.changelingMaxAbsoluteDownloads + 1, max: 200_000_000 }),
          {
            nil: undefined,
          }
        ),
        (n, tuples, pick, downloads) => {
          const all = tuples.map((t) => t.join('.'));
          const bad = all[pick % all.length];
          const f = facts(n, {
            queriedVersion: bad,
            weeklyDownloads: downloads,
            advisories: [mal('MAL-X', [bad])],
            versionCatalog: catalogOf(all),
          });
          // another version stays clean, so a version (or nothing) is the only acceptable answer
          expect(all.length).toBeGreaterThan(1);
          const r = classify(spec(n, bad), f, popular);
          expect(r.verdict).toBe('CURSED');
          expect(r.successor?.kind ?? 'version').toBe('version');
        }
      )
    );
  });
});

describe('R3-2: curated successor for left-pad', () => {
  it('is the built-in String.prototype.padStart(), sourced to MDN, like the request entry', async () => {
    const map = await loadSuccessors();
    const leftPad = map.get('left-pad');
    expect(leftPad).toMatchObject({
      kind: 'package',
      value: 'String.prototype.padStart() (built-in)',
      sourceUrl:
        'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/padStart',
    });
    expect(leftPad?.kind).toBe(map.get('request')?.kind);
  });
});
