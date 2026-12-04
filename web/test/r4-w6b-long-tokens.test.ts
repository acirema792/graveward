import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const styles = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'styles');
const css = (f: string) => readFileSync(join(styles, f), 'utf8');

/** Declarations of every rule (at any depth) whose selector list contains `selector` exactly. */
function declarations(src: string, selector: string): string {
  const out: string[] = [];
  for (const m of src.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const list = m[1].split(',').map((s) => s.trim());
    if (list.includes(selector)) out.push(m[2]);
  }
  return out.join('\n');
}

const WRAPS = /overflow-wrap:\s*anywhere/;

describe('R4-W6b: long tokens such as String.prototype.padStart() wrap at 375 px', () => {
  it.each([
    ['ledger.css', '.ledger-table td'],
    ['ledger.css', '.cell-successor'],
    ['ledger.css', '.cell-evidence'],
    ['scene.css', '.stone-row'],
    ['drawer.css', '.drawer'],
  ])('%s: %s may break inside a long token', (file, selector) => {
    expect(declarations(css(file), selector)).toMatch(WRAPS);
  });

  it('phone cards can shrink below the width of their longest token', () => {
    const ledger = declarations(css('ledger.css'), '.ledger-table td');
    expect(ledger).toMatch(/grid-template-columns:\s*118px minmax\(0,\s*1fr\)/);
    expect(declarations(css('drawer.css'), '.drawer dl')).toMatch(/minmax\(0,\s*1fr\)/);
  });

  it('drawer dt labels never break mid-word and their column fits PROVENANCE', () => {
    const drawer = css('drawer.css');
    expect(declarations(drawer, '.drawer dt')).toMatch(/overflow-wrap:\s*normal/);
    const cols = declarations(drawer, '.drawer dl').match(/grid-template-columns:\s*(\d+)px\s+1fr/);
    expect(cols).not.toBeNull();
    // "PROVENANCE" renders about 94 px wide at 0.8rem uppercase with 0.06em tracking.
    expect(Number(cols![1])).toBeGreaterThanOrEqual(100);
  });
});
