// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest';
import fc from 'fast-check';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { render, cleanup } from '@testing-library/react';
import { Ledger } from '../src/components/ledger';
import { nameParts } from '../src/results/ledger-model';
import type { CheckResult } from '../src/engine';

afterEach(cleanup);

const styles = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'styles');
const ledgerCss = readFileSync(join(styles, 'ledger.css'), 'utf8');

function result(name: string): CheckResult {
  return {
    spec: { name, rawSpec: name, range: null },
    verdict: 'ALIVE',
    action: 'ALLOW',
    evidence: [],
  } as unknown as CheckResult;
}

describe('R4-W6c: package names break only at - / @ .', () => {
  it('splits only after - / . and before a non-leading @', () => {
    expect(nameParts('left-pad')).toEqual(['left-', 'pad']);
    expect(nameParts('bluebird')).toEqual(['bluebird']);
    expect(nameParts('@babel/core')).toEqual(['@babel/', 'core']);
    expect(nameParts('lodash.merge')).toEqual(['lodash.', 'merge']);
    expect(nameParts('a@b')).toEqual(['a', '@b']);
  });

  it('property: parts rejoin to the name and no part ends inside a word', () => {
    fc.assert(
      fc.property(fc.stringOf(fc.constantFrom(...'abcxyz09-/.@_'), { maxLength: 30 }), (name) => {
        const parts = nameParts(name);
        expect(parts.join('')).toBe(name);
        expect(parts.every((p) => p.length > 0)).toBe(true);
        parts.slice(0, -1).forEach((p, i) => {
          const next = parts[i + 1];
          expect('-/.'.includes(p.at(-1)!) || next[0] === '@').toBe(true);
        });
      })
    );
  });

  it('the ledger puts <wbr> at those points and keeps the visible name unchanged', () => {
    const { container } = render(
      <Ledger results={[result('left-pad'), result('bluebird')]} onOpen={() => {}} />
    );
    const cells = [...container.querySelectorAll('th.cell-name')];
    expect(cells.map((c) => c.textContent)).toEqual(['left-pad', 'bluebird']);
    expect(cells[0].innerHTML).toBe('<span>left-<wbr>pad</span>');
    expect(cells[1].querySelector('wbr')).toBeNull();
  });

  it('the name column never breaks inside a word on desktop and has a minimum width', () => {
    const block = /\.ledger-table tbody th\.cell-name\s*\{([^}]*)\}/.exec(ledgerCss)?.[1] ?? '';
    expect(block).not.toMatch(/break-all|anywhere|break-word/);
    expect(block).toMatch(/min-width:\s*\d+ch/);
  });
});
