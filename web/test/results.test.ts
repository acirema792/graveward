import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { summarise, verdictOfTheNight, fogDensity } from '../src/results/summary';
import { toMarkdown } from '../src/results/markdown-export';
import { toStones, heightFor, hashName, MAX_HEIGHT } from '../src/results/stone-model';
import { rankCap, SCENE_CAP, compareStones } from '../src/results/rank-cap';
import {
  filterByVerdict,
  sortRows,
  toRows,
  COLUMNS,
  type SortKey,
} from '../src/results/ledger-model';
import { SHAPE_OF, VERDICT_ORDER, epitaphOf, EPITAPH_MAX } from '../src/results/verdicts';
import { layoutScene, centreOut, PER_LINE } from '../src/results/scene-layout';
import { arbResults, arbVerdict, result } from './generators';
import type { CheckResult } from '../src/engine';

const runs = { numRuns: 120 };

describe('Feature: graveward-web, Property 5: Ledger completeness', () => {
  it('sort is a permutation; filter keeps exactly the matching rows', () => {
    const keys = fc.constantFrom(...COLUMNS.map((c) => c.key as SortKey));
    fc.assert(
      fc.property(
        arbResults(),
        keys,
        fc.constantFrom<'asc' | 'desc'>('asc', 'desc'),
        arbVerdict,
        (results, key, dir, v) => {
          const rows = toRows(results);
          expect(rows).toHaveLength(results.length);
          const sorted = sortRows(rows, key, dir);
          expect(sorted.map((r) => r.id).sort()).toEqual(rows.map((r) => r.id).sort());
          const filtered = filterByVerdict(rows, v);
          expect(filtered.map((r) => r.id)).toEqual(
            rows.filter((r) => r.result.verdict === v).map((r) => r.id)
          );
          expect(filterByVerdict(rows, null)).toHaveLength(results.length);
        }
      ),
      runs
    );
  });
  it('sorts the verdict column worst first', () => {
    const rows = toRows([result('ALIVE', 'a'), result('CURSED', 'b'), result('DECEASED', 'c')]);
    expect(sortRows(rows, 'verdict', 'asc').map((r) => r.name)).toEqual(['b', 'c', 'a']);
    expect(sortRows(rows, 'name', 'desc').map((r) => r.name)).toEqual(['c', 'b', 'a']);
  });
});

describe('Feature: graveward-web, Property 6: Summary counts equal ledger counts', () => {
  it('counts per verdict equal ledger rows, and the sentence carries the BLOCK and WARN counts', () => {
    fc.assert(
      fc.property(arbResults(), (results) => {
        const s = summarise(results);
        const rows = toRows(results);
        let sum = 0;
        for (const v of VERDICT_ORDER) {
          expect(s.byVerdict[v]).toBe(filterByVerdict(rows, v).length);
          sum += s.byVerdict[v];
        }
        expect(sum).toBe(results.length);
        const digits = verdictOfTheNight(s).match(/\d+/g)!.map(Number);
        const named = results.filter((r) => r.action === 'BLOCK' && r.successor).length;
        expect(s.named).toBe(named);
        // BLOCK, then the blocked rows naming an alternative, then WARN (a 0 beside blocked rows is not repeated).
        expect(digits).toEqual([
          s.block,
          ...(named > 0 ? [named] : []),
          ...(s.warn > 0 || s.block === 0 ? [s.warn] : []),
        ]);
        expect(s.block).toBe(results.filter((r) => r.action === 'BLOCK').length);
        expect(s.warn).toBe(results.filter((r) => r.action === 'WARN').length);
      }),
      runs
    );
  });
  it('reads like the spec example', () => {
    expect(verdictOfTheNight({ block: 3, warn: 9, total: 20 })).toBe(
      '3 must be stopped at the gate, 9 need resurrection.'
    );
    expect(verdictOfTheNight({ block: 1, warn: 1, total: 2 })).toBe(
      '1 must be stopped at the gate, 1 needs resurrection.'
    );
  });
  it('fog density is the share of non-ALIVE packages', () => {
    expect(fogDensity([])).toBe(0);
    expect(fogDensity([result('ALIVE'), result('ALIVE')])).toBe(0);
    expect(fogDensity([result('ALIVE'), result('CURSED')])).toBe(0.5);
    expect(fogDensity([result('ZOMBIE')])).toBe(1);
  });
});

describe('Feature: graveward-web, Property 7: Markdown export covers every package', () => {
  it('has one table row per package, every name, and the summary counts', () => {
    fc.assert(
      fc.property(arbResults(), (results) => {
        const md = toMarkdown(results, { sourceLabel: 'Live' });
        const lines = md.split('\n');
        const start = lines.findIndex((l) => l.startsWith('| Verdict | Package'));
        const dataRows = lines.slice(start + 2).filter((l) => l.startsWith('| '));
        expect(dataRows).toHaveLength(results.length);
        const s = summarise(results);
        for (const v of VERDICT_ORDER) {
          if (s.byVerdict[v] > 0) expect(md).toContain(`| ${v} | ${s.byVerdict[v]} |`);
        }
        results.forEach((r, i) => expect(dataRows[i]).toContain(r.spec.rawSpec));
        expect(md).toContain('| **Total** |');
      }),
      runs
    );
  });
  it('escapes pipes and newlines in evidence', () => {
    const md = toMarkdown(
      [result('ZOMBIE', 'x', { evidence: [{ kind: 'k', detail: 'a|b\nc', sourceUrl: '' }] })],
      { sourceLabel: 'Recorded 2026-12-03' }
    );
    expect(md).toContain('a\\|b c');
    expect(md).toContain('Recorded 2026-12-03');
  });
});

describe('Feature: graveward-web, Property 9: Stone capping ranks correctly', () => {
  it('keeps min(150, n); every kept stone outranks every dropped one; overflow is the remainder', () => {
    const big = fc.array(fc.tuple(arbVerdict, fc.nat({ max: 400 })), { maxLength: 600 });
    fc.assert(
      fc.property(big, ([...pairs]) => {
        const stones = toStones(pairs.map(([v], i) => result(v, `p${i}`))).map((s, i) => ({
          ...s,
          dependents: pairs[i][1],
        }));
        const { shown, overflow } = rankCap(stones);
        expect(shown).toHaveLength(Math.min(SCENE_CAP, stones.length));
        expect(overflow).toBe(stones.length - shown.length);
        const kept = new Set(shown.map((s) => s.key));
        const dropped = stones.filter((s) => !kept.has(s.key));
        for (const d of dropped)
          for (const k of shown) expect(compareStones(k, d)).toBeLessThanOrEqual(0);
      }),
      { numRuns: 40 }
    );
  });
});

describe('Feature: graveward-web, Property 10: Shape and label accompany every verdict signal', () => {
  it('each stone has its verdict’s steering shape and an epitaph', () => {
    fc.assert(
      fc.property(arbResults(), (results) => {
        for (const s of toStones(results)) {
          expect(s.shape).toBe(SHAPE_OF[s.verdict]);
          expect(s.epitaph.length).toBeGreaterThan(0);
          expect(s.epitaph.length).toBeLessThanOrEqual(EPITAPH_MAX);
        }
      }),
      runs
    );
  });
  it('uses the steering mapping exactly', () => {
    expect(SHAPE_OF).toEqual({
      ALIVE: 'sprout',
      DECEASED: 'cross',
      ABANDONED: 'cracked',
      ZOMBIE: 'hand',
      PHANTOM: 'outline',
      CURSED: 'runes',
      CHANGELING: 'mask',
      DORMANT: 'candle',
      UNKNOWN: 'marker',
    });
    expect(new Set(Object.values(SHAPE_OF)).size).toBe(9);
  });
});

describe('stone model and layout', () => {
  it('height grows with blast radius, from 1 to 5', () => {
    expect([0, 1, 3, 7, 15, 1000].map(heightFor)).toEqual([1, 2, 3, 4, 5, MAX_HEIGHT]);
    fc.assert(
      fc.property(fc.nat(), fc.nat(), (a, b) => (a <= b ? heightFor(a) <= heightFor(b) : true))
    );
  });
  it('direct dependencies stand in the front row, deeper ones recede', () => {
    const r = [result('ALIVE', 'a'), result('ALIVE', 'b'), result('ALIVE', 'c')];
    r[0].spec.rawSpec = 'a@1.0.0';
    r[1].spec.rawSpec = 'b@1.0.0';
    r[2].spec.rawSpec = 'c@1.0.0';
    const tree = {
      'a@1.0.0': { name: 'a', version: '1.0.0', depth: 0, dependents: 0, path: ['a'] },
      'b@1.0.0': { name: 'b', version: '1.0.0', depth: 1, dependents: 7, path: ['a', 'b'] },
      'c@1.0.0': { name: 'c', version: '1.0.0', depth: 9, dependents: 0, path: ['a', 'b', 'c'] },
    };
    const stones = toStones(r, tree);
    expect(stones.map((s) => s.row)).toEqual([0, 1, 3]);
    expect(stones[1].height).toBe(4);
    const layout = layoutScene(stones);
    const y = (n: string) => layout.placed.find((p) => p.stone.name === n)!.y;
    expect(y('a')).toBeGreaterThan(y('b'));
    expect(y('b')).toBeGreaterThan(y('c'));
  });
  it('is deterministic and stays inside the scene', () => {
    expect(hashName('lodash')).toBe(hashName('lodash'));
    fc.assert(
      fc.property(arbResults(150), (results) => {
        const a = layoutScene(toStones(results));
        const b = layoutScene(toStones(results));
        expect(a).toEqual(b);
        expect(a.placed).toHaveLength(results.length);
        for (const p of a.placed) {
          expect(p.x).toBeGreaterThan(0);
          expect(p.x).toBeLessThan(a.width);
          expect(p.y).toBeLessThanOrEqual(a.height);
        }
      }),
      { numRuns: 40 }
    );
  });
  it('centreOut visits every slot once', () => {
    for (let n = 1; n <= PER_LINE; n++)
      expect([...centreOut(n)].sort((x, y) => x - y)).toEqual([...Array(n).keys()]);
  });
  it('epitaph carries the evidence in one line', () => {
    const r: CheckResult = result('DECEASED', 'request', {
      evidence: [
        { kind: 'deprecated-latest', detail: 'request has been deprecated', sourceUrl: '' },
      ],
    });
    expect(epitaphOf(r)).toBe('deprecated · request has been deprecated');
  });
});
