import { describe, it, expect } from 'vitest';
import { classify, thresholds, runEngine, buildDepTree, parseInstallCommand } from '../src/engine';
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

  it('documents every engine threshold, and nothing else', () => {
    expect(Object.keys(THRESHOLD_DOCS).sort()).toEqual(Object.keys(thresholds).sort());
  });
});
