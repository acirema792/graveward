// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { render, cleanup } from '@testing-library/react';
import { RulesPage } from '../src/pages/rules-of-the-coroner';

afterEach(cleanup);

const styles = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'styles');
const css = (f: string) => readFileSync(join(styles, f), 'utf8');

/** The body of the first `@media (max-width: 639px) { ... }` block, found by brace matching. */
function narrowBlock(src: string): string {
  const start = src.indexOf('@media (max-width: 639px)');
  const open = src.indexOf('{', start);
  let depth = 0;
  for (let i = open; i < src.length; i++) {
    if (src[i] === '{') depth++;
    else if (src[i] === '}' && --depth === 0) return src.slice(open + 1, i);
  }
  return '';
}

describe('R4-W6a: the Rules page does not scroll sideways at 375 px', () => {
  it('every table on the page sits in a .table-wrap that scrolls on its own', () => {
    const { container } = render(<RulesPage />);
    const tables = container.querySelectorAll('table');
    expect(tables.length).toBeGreaterThanOrEqual(2);
    for (const t of tables) expect(t.parentElement?.classList.contains('table-wrap')).toBe(true);
    expect(container.closest('.ledger')).toBeNull();
    expect(css('ledger.css')).toMatch(/\n\.table-wrap\s*\{[^}]*overflow-x:\s*auto/);
  });

  it('the phone card layout only unwraps the ledger table, never the plain tables', () => {
    const block = narrowBlock(css('ledger.css'));
    const selectors = block
      .split('}')
      .map((r) => r.split('{')[0].trim())
      .flatMap((s) => s.split(','))
      .map((s) => s.trim())
      .filter((s) => s.includes('.table-wrap'));
    expect(selectors.length).toBeGreaterThan(0);
    for (const s of selectors) expect(s.startsWith('.ledger ')).toBe(true);
  });

  it('prose wraps long words instead of widening the page', () => {
    expect(css('pages.css')).toMatch(/\.prose\s*\{[^}]*overflow-wrap:\s*(break-word|anywhere)/);
  });
});
