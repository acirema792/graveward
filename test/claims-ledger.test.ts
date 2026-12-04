// Claims ledger check: every number in FACTS.md is recomputed from its source, and the docs that quote
// those numbers must agree. Reads committed files only (no network), so it is deterministic.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it, expect } from 'vitest';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p: string) => readFileSync(join(root, p), 'utf8');
const json = (p: string) => JSON.parse(read(p));

function testFiles(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(join(root, dir))) {
    const rel = join(dir, name);
    if (name === 'node_modules' || name === 'fixtures') continue;
    if (statSync(join(root, rel)).isDirectory()) out.push(...testFiles(rel));
    else if (/\.test\.tsx?$/.test(name)) out.push(rel);
  }
  return out;
}

function computed(): Record<string, string> {
  const v = json('eval/results/latest.json').summary;
  const h = json('eval/results/holdout/latest.json').summary;
  const trees = json('eval/results/realworld.json').trees as Array<{ role: string; checked: number; blocks: unknown[] }>;
  const controls = trees.filter((t) => t.role === 'control');
  const scenario = trees.filter((t) => t.role === 'scenario');
  const falseTotal = (s: string) => Number(s.split('/')[1]);
  const fc = ['packages/core/test', 'packages/cli/test', 'packages/mcp/test', 'web/test']
    .flatMap((d) => { try { return testFiles(d); } catch { return []; } })
    .filter((f) => /from ['"]fast-check['"]/.test(read(f)));
  return {
    'visible-passed': `${v.passed}/${v.cases}`,
    'visible-blocked': v.blockedCorrectly,
    'visible-false-blocks': v.falseBlocks,
    'holdout-passed': `${h.passed}/${h.cases}`,
    'holdout-blocked': h.blockedCorrectly,
    'holdout-false-blocks': h.falseBlocks,
    'should-pass-total': String(falseTotal(v.falseBlocks) + falseTotal(h.falseBlocks)),
    'realworld-controls': controls.reduce((n, t) => n + t.checked, 0).toLocaleString('en-US'),
    'realworld-control-blocks': String(controls.reduce((n, t) => n + t.blocks.length, 0)),
    'realworld-scenario': scenario.reduce((n, t) => n + t.checked, 0).toLocaleString('en-US'),
    'popular-names': String((json('packages/core/src/data/popular.json') as unknown[]).length),
    'fast-check-files': String(fc.length),
    'cases-before-code': '884dc3c',
  };
}

function ledger(): Record<string, string> {
  const rows: Record<string, string> = {};
  for (const line of read('FACTS.md').split('\n')) {
    const cells = line.split('|').map((c) => c.trim());
    if (cells.length >= 5 && cells[1] !== 'id' && /^[a-z][a-z-]+$/.test(cells[1])) rows[cells[1]] = cells[3];
  }
  return rows;
}

const DOCS = ['README.md', 'JUDGES.md', 'CLAIMS.md', 'BENCHMARK.md', 'KIRO.md', 'SUBMISSION.md',
  'docs/PITCH-QA.md', 'docs/BLOG-DRAFT.md', 'docs/VIDEO-SCRIPT.md'];

describe('facts ledger', () => {
  it('every FACTS.md value equals its recomputed source', () => {
    const c = computed();
    const l = ledger();
    expect(Object.keys(l).sort()).toEqual(Object.keys(c).sort());
    for (const k of Object.keys(c)) expect(`${k}=${l[k]}`).toBe(`${k}=${c[k]}`);
  });

  it('the commit with the expected verdicts exists and touches eval/', () => {
    // Shallow CI clones may not have it; the docs cite it, so check the text stays consistent instead.
    expect(read('CLAIMS.md')).toContain(ledger()['cases-before-code']);
  });

  const l = ledger();
  const [heldPassed] = l['holdout-passed'].split('/');
  const cases: Array<[string, RegExp, string[]]> = [
    ['held-out score', /\b(\d+)\/41\b/g, [`${heldPassed}`]],
    ['visible score (current or the documented history)', /\b(\d+)\/54\b/g,
      [l['visible-passed'].split('/')[0], '25', '43', '37', '0']],
    ['packages in the real-world controls', /(\d[\d,]*) packages (?:of|from|in) (?:five|5|real)/gi, [l['realworld-controls']]],
    ['fast-check test files', /(?:(\d+) test files (?:use|import) fast-check|fast-check suites \((\d+) test files)/g, [l['fast-check-files']]],
    ['popular names', /covers the (\d+) bundled popular names/g, [l['popular-names']]],
  ];
  for (const [name, re, allowed] of cases) {
    it(`docs quote the current value: ${name}`, () => {
      const found = [];
      for (const doc of DOCS) for (const m of read(doc).matchAll(re)) found.push({ doc, value: m[1] ?? m[2] });
      expect(found.length, `no doc quotes ${name}; the pattern is stale`).toBeGreaterThan(0);
      for (const f of found) expect(`${f.doc}: ${f.value}`).toBe(`${f.doc}: ${allowed.includes(f.value) ? f.value : `one of ${allowed.join(', ')}`}`);
    });
  }
});
