// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { Ledger } from '../src/components/ledger';
import type { CheckResult } from '../src/engine';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function screenOf(width: number) {
  vi.stubGlobal('matchMedia', (q: string) => {
    const max = /max-width:\s*(\d+)px/.exec(q);
    return {
      matches: max ? width <= Number(max[1]) : false,
      media: q,
      addEventListener: () => {},
      removeEventListener: () => {},
    };
  });
}

function result(name: string, verdict: string, action: string, successor?: string): CheckResult {
  return {
    spec: { name, rawSpec: name, range: null },
    verdict,
    action,
    evidence: [],
    ...(successor ? { successor: { value: successor } } : {}),
  } as unknown as CheckResult;
}

const rows = [
  result('fine', 'ALIVE', 'ALLOW'),
  result('fine-with-alt', 'ALIVE', 'ALLOW', 'other'),
  result('old', 'DECEASED', 'WARN'),
];
const rowOf = (c: HTMLElement, name: string) =>
  [...c.querySelectorAll('tr.row')].find(
    (r) => r.querySelector('th.cell-name')?.textContent === name
  )!;

describe('R4-W6e: the successor column header covers both Resurrection and Alternative', () => {
  it('the header names both', () => {
    screenOf(1024);
    const { container } = render(<Ledger results={rows} onOpen={() => {}} />);
    const heads = [...container.querySelectorAll('thead th')].map((th) => th.textContent);
    expect(heads).toContain('Resurrection / alternative');
  });

  it('on desktop an ALLOW row with no successor still has its cell', () => {
    screenOf(1024);
    const { container } = render(<Ledger results={rows} onOpen={() => {}} />);
    expect(rowOf(container, 'fine').querySelectorAll('td').length).toBe(5);
    expect(rowOf(container, 'fine').textContent).toContain('none known');
  });

  it('on a phone an ALLOW row with no successor prints no Alternative line', () => {
    screenOf(375);
    const { container } = render(<Ledger results={rows} onOpen={() => {}} />);
    const fine = rowOf(container, 'fine');
    expect(fine.textContent).not.toContain('none known');
    expect(fine.querySelector('[data-label="Alternative"]')).toBeNull();
  });

  it('on a phone the other rows keep their line', () => {
    screenOf(375);
    const { container } = render(<Ledger results={rows} onOpen={() => {}} />);
    expect(
      rowOf(container, 'fine-with-alt').querySelector('[data-label="Alternative"]')!.textContent
    ).toContain('other');
    expect(
      rowOf(container, 'old').querySelector('[data-label="Resurrection"]')!.textContent
    ).toContain('none known');
  });
});
