import { describe, it, expect } from 'vitest';
import type { CheckResult } from 'graveward-core';
import { formatCheck, formatScan, formatSuggestion, INSTRUCTION } from '../src/format.js';

function result(
  rawSpec: string,
  verdict: CheckResult['verdict'],
  action: CheckResult['action'],
  detail = 'detail',
  successor?: CheckResult['successor']
): CheckResult {
  return {
    spec: { rawSpec, name: rawSpec, source: 'command' },
    verdict,
    action,
    evidence: [{ kind: 'kind', detail, sourceUrl: 'https://example.test' }],
    successor,
  };
}

describe('formatCheck', () => {
  it('lists one line per package with verdict, action and successor, then a summary', () => {
    const text = formatCheck([
      result('a', 'PHANTOM', 'BLOCK'),
      result('b', 'DECEASED', 'WARN', 'x', {
        kind: 'package',
        value: 'c',
        sourceUrl: '',
        reason: '',
      }),
      result('d', 'ALIVE', 'ALLOW'),
    ]);

    expect(text).toContain('PHANTOM a [BLOCK] kind: detail');
    expect(text).toContain('DECEASED b [WARN] kind: x | successor: c');
    expect(text).toContain('Summary: 1 BLOCK, 1 WARN, 1 ALLOW');
    expect(text.endsWith(`Instruction: ${INSTRUCTION}`)).toBe(true);
  });

  it('keeps each evidence line to 200 characters', () => {
    const long = 'x'.repeat(500);
    const text = formatCheck([result('a', 'ZOMBIE', 'WARN', long)]);
    const line = text.split('\n')[0];

    expect(line.length).toBeLessThanOrEqual(230);
    expect(line).toContain('…');
  });
});

describe('formatScan', () => {
  it('counts verdicts in severity order and says when nothing needs action', () => {
    const text = formatScan('package.json', [
      result('a', 'ALIVE', 'ALLOW'),
      result('b', 'ALIVE', 'ALLOW'),
      result('c', 'DORMANT', 'ALLOW'),
    ]);

    expect(text).toContain('Scanned package.json: 3 package(s).');
    expect(text).toContain('Verdicts: DORMANT 1, ALIVE 2');
    expect(text).toContain('No BLOCK or WARN items.');
  });

  it('lists up to 50 BLOCK items and then says how many more there are', () => {
    const many = Array.from({ length: 53 }, (_, i) => result(`p${i}`, 'PHANTOM', 'BLOCK'));
    const text = formatScan('package-lock.json', many);

    expect(text).toContain('BLOCK (53):');
    expect(text).toContain('... and 3 more');
    expect(text).not.toContain('p52');
  });
});

describe('formatSuggestion', () => {
  it('reports the successor with its source', () => {
    const text = formatSuggestion(
      'request',
      { kind: 'package', value: 'node-fetch', sourceUrl: 'https://x.test/n', reason: 'deprecated' },
      'curated successors.json'
    );
    expect(text).toBe(
      'request: successor node-fetch (deprecated). Source: https://x.test/n. Provenance: curated successors.json.'
    );
  });

  it('says so when there is no successor', () => {
    expect(formatSuggestion('left', undefined, '')).toBe('left: no known successor.');
  });
});
