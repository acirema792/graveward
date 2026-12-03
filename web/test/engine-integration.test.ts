import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { classify, thresholds, runEngine, buildDepTree, parseInstallCommand } from '../src/engine';
import { detectChangeling, isChangelingCandidate } from 'graveward-core';
import { FixtureDataSource, checkSpecs } from 'graveward-core';
import { PRECEDENCE, THRESHOLD_DOCS } from '../src/results/precedence';
import type { Facts } from '../src/engine';

const base: Facts = {
  name: 'pkg',
  registryOk: true,
  isSecurityHolding: false,
  advisories: [],
  sourceErrors: [],
  lastPublishAt: new Date().toISOString(),
};
const spec = { rawSpec: 'pkg', name: 'pkg', source: 'command' as const };
const popular = [{ name: 'express', weeklyDownloads: 1_000_000_000 }];
const run = (f: Facts) => classify(spec, f, popular);
const apply = (...rules: number[]) => rules.reduce((f, i) => PRECEDENCE[i].trigger(f), base);

describe('the web uses the real engine', () => {
  it('parses install commands with the core parser', () => {
    expect(parseInstallCommand('npm i left-pad').specs[0].name).toBe('left-pad');
  });
  it('classifies and reports progress through core checkSpecs (offline fixtures)', async () => {
    const seen: number[] = [];
    const out = await checkSpecs([spec], new FixtureDataSource(), {
      onProgress: (d) => seen.push(d),
      concurrency: 8,
    });
    expect(out).toHaveLength(1);
    expect(out[0].verdict).toBe('UNKNOWN'); // no fixtures: a failed source yields UNKNOWN, never a guess
    expect(seen).toEqual([1]);
  });
  it('runEngine is wired to the live data source and honours an aborted signal', async () => {
    const ctl = new AbortController();
    ctl.abort();
    await expect(
      runEngine({ specs: [spec], signal: ctl.signal, onProgress: () => {} })
    ).rejects.toBeTruthy();
  });
  it('builds a dependency tree', () => {
    expect(buildDepTree('nope')).toEqual({});
  });
});

/**
 * Each row's own condition, written independently of classify(). Kept in the test (not in the
 * shipped web code) because the web never decides anything itself; it only documents the engine.
 */
const monthsSince = (iso: string) => {
  const d = new Date(iso);
  const now = new Date();
  return (now.getFullYear() - d.getFullYear()) * 12 + (now.getMonth() - d.getMonth());
};
const MATCHES: Record<string, (f: Facts) => boolean> = {
  malicious: (f) =>
    f.advisories.some(
      (a) =>
        a.isMalicious ||
        a.id.startsWith('MAL-') ||
        a.aliases?.some((alias) => alias.startsWith('MAL-')) ||
        a.cweIds?.includes('CWE-506')
    ),
  'security-holding': (f) => f.isSecurityHolding && !!f.latestVersion,
  missing: (f) => !f.registryOk,
  lookalike: (f) =>
    f.weeklyDownloads !== undefined &&
    detectChangeling(f.name, f.weeklyDownloads, popular) !== null,
  'typosquat-notice': (f) =>
    !!f.latestDeprecated?.includes(thresholds.typosquatKeyword) ||
    !!f.specVersionDeprecated?.includes(thresholds.typosquatKeyword),
  'lookalike-no-downloads': (f) =>
    f.sourceErrors.some((e) => e.source === 'npm-downloads') &&
    isChangelingCandidate(f.name, popular),
  deceased: (f) => !!f.latestDeprecated,
  zombie: (f) => !!f.specVersionDeprecated || f.advisories.length > 0,
  abandoned: (f) => !!f.repoArchived,
  unknown: (f) => f.sourceErrors.length > 0,
  dormant: (f) => !!f.lastPublishAt && monthsSince(f.lastPublishAt) >= thresholds.dormancyMonths,
  alive: () => true,
};

describe('Rules of the coroner stay in step with classify()', () => {
  it.each(PRECEDENCE.map((r, i) => [r.id, i] as const))(
    'rule %s fires on its own trigger',
    (_id, i) => {
      const r = run(apply(i));
      expect(r.verdict).toBe(PRECEDENCE[i].verdict);
      expect(r.action).toBe(PRECEDENCE[i].action);
    }
  );

  it('for every pair of rules, the earlier one wins (first match wins)', () => {
    for (let i = 0; i < PRECEDENCE.length; i++) {
      for (let j = i + 1; j < PRECEDENCE.length; j++) {
        expect(run(apply(i, j)).verdict, `${PRECEDENCE[i].id} before ${PRECEDENCE[j].id}`).toBe(
          PRECEDENCE[i].verdict
        );
      }
    }
  });

  it('the first matching row predicts classify() exactly, and every row is reachable', () => {
    const iso = (months: number) => {
      const d = new Date();
      d.setMonth(d.getMonth() - months);
      return d.toISOString();
    };
    const arbAdvisory = fc.record({
      id: fc.constantFrom('GHSA-aaaa-bbbb-cccc', 'MAL-2024-1'),
      aliases: fc.constantFrom([], ['MAL-2023-9'], ['CVE-2024-1']),
      cweIds: fc.constantFrom([], ['CWE-506'], ['CWE-79']),
      isMalicious: fc.boolean(),
      fixedRanges: fc.constant([{ introduced: '0', fixed: '9.9.9' }]),
      sourceUrl: fc.constant('https://osv.dev/vulnerability/x'),
    });
    const arbFacts: fc.Arbitrary<Facts> = fc.record(
      {
        name: fc.constantFrom('pkg', 'express', 'expresss', 'expres', '@s/expresss', 'exprss'),
        registryOk: fc.boolean(),
        latestVersion: fc.constantFrom('1.0.0', '0.0.1-security'),
        latestDeprecated: fc.constantFrom(
          'no longer maintained',
          `${thresholds.typosquatKeyword} of x`,
          ''
        ),
        specVersionDeprecated: fc.constantFrom('old', `${thresholds.typosquatKeyword} of x`, ''),
        isSecurityHolding: fc.boolean(),
        weeklyDownloads: fc.constantFrom(0, 12, 5_000, 50_000_000),
        lastPublishAt: fc.constantFrom(iso(1), iso(60), ''),
        advisories: fc.array(arbAdvisory, { maxLength: 2 }),
        repoArchived: fc.boolean(),
        sourceErrors: fc.array(
          fc.record({
            source: fc.constantFrom('osv', 'npm-downloads', 'deps.dev'),
            error: fc.constant('timeout'),
          }),
          { maxLength: 2 }
        ),
      },
      {
        requiredKeys: ['name', 'registryOk', 'isSecurityHolding', 'advisories', 'sourceErrors'],
      }
    );
    expect(Object.keys(MATCHES).sort(), 'every row needs a matcher').toEqual(
      PRECEDENCE.map((r) => r.id).sort()
    );
    // One targeted arbitrary per PRECEDENCE row (that row's trigger on clean facts, so no earlier
    // row matches), mixed with the random arbitrary: every row is generated, not left to chance.
    // Weights: random facts 120, each row target 1, so ~91% of the runs are random facts.
    const arbTargeted = PRECEDENCE.map((r) => ({
      arbitrary: fc.constant(r.trigger(base)),
      weight: 1,
    }));
    const arbAny: fc.Arbitrary<Facts> = fc.oneof(
      { arbitrary: arbFacts, weight: 120 },
      ...arbTargeted
    );
    const reached = new Set<string>();
    fc.assert(
      fc.property(arbAny, (f) => {
        const row = PRECEDENCE.find((r) => MATCHES[r.id](f));
        expect(row, 'some row must match; the last row is the catch-all').toBeDefined();
        const r = run(f);
        expect(r.verdict, `verdict for first matching row ${row!.id}`).toBe(row!.verdict);
        expect(r.action, `action for first matching row ${row!.id}`).toBe(row!.action);
        reached.add(row!.id);
      }),
      { numRuns: 4000 }
    );
    expect([...reached].sort()).toEqual(PRECEDENCE.map((r) => r.id).sort());
  });

  it('documents every engine threshold, and nothing else', () => {
    expect(Object.keys(THRESHOLD_DOCS).sort()).toEqual(Object.keys(thresholds).sort());
  });
});
