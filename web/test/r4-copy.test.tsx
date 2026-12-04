// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest';
import { render, cleanup, screen } from '@testing-library/react';
import { Ledger } from '../src/components/ledger';
import { AutopsyDrawer, withArticle } from '../src/components/autopsy-drawer';
import { RulesPage } from '../src/pages/rules-of-the-coroner';
import { AboutPage } from '../src/pages/about';
import { WardYourAgentPage } from '../src/pages/ward-your-agent';
import { HOOK_JSON } from '../src/ward/snippets';
import { summarise, verdictOfTheNight } from '../src/results/summary';
import type { CheckResult } from '../src/engine';
import { result } from './generators';

afterEach(cleanup);

const successor = (value: string): CheckResult['successor'] => ({
  kind: 'package',
  value,
  sourceUrl: 'https://example.com/why',
  reason: 'the maintainers recommend it',
});
const text = () => document.body.textContent!.replace(/\s+/g, ' ');

describe('R4-W2a: the verdict of the night counts the blocked rows that name an alternative', () => {
  it('says how many of the blocked rows name an alternative', () => {
    const rs = [
      ...['a', 'b'].map((n) => result('CHANGELING', n, { successor: successor('real') })),
      ...['c', 'd', 'e'].map((n) => result('PHANTOM', n)),
    ];
    const s = summarise(rs);
    expect(s.named).toBe(2);
    expect(verdictOfTheNight(s)).toBe(
      '5 must be stopped at the gate — 2 with an alternative named, and nothing else needs resurrection.'
    );
  });

  it('keeps the warn count when something needs resurrection', () => {
    const rs = [
      result('CHANGELING', 'a', { successor: successor('real') }),
      result('PHANTOM', 'b'),
      result('DECEASED', 'c', { action: 'WARN' }),
    ];
    expect(verdictOfTheNight(summarise(rs))).toBe(
      '2 must be stopped at the gate — 1 with an alternative named, 1 needs resurrection.'
    );
  });

  it('reads naturally when the hallucinated sample has nothing to resurrect', () => {
    const rs = ['a', 'b', 'c'].map((n) => result('PHANTOM', n));
    expect(verdictOfTheNight(summarise(rs))).toBe(
      '3 must be stopped at the gate, and nothing else needs resurrection.'
    );
  });
});

describe('R4-W2b: an allowed package shows its successor as an alternative', () => {
  const alive = result('ALIVE', 'moment', { successor: successor('date-fns') });
  const zombie = result('ZOMBIE', 'old', { action: 'WARN', successor: successor('newer') });

  it('ledger: ALLOW row says Alternative, WARN row says Resurrection', () => {
    render(<Ledger results={[alive, zombie]} onOpen={() => {}} />);
    const rows = [...document.querySelectorAll('tbody tr')];
    const cellOf = (name: string) =>
      rows.find((r) => r.textContent!.includes(name))!.querySelector('td.cell-successor')!;
    const allowed = cellOf('moment');
    expect(allowed.getAttribute('data-label')).toBe('Alternative');
    expect(allowed.textContent).toContain('date-fns');
    expect(allowed.closest('tr')!.textContent).not.toMatch(/resurrection/i);
    expect(cellOf('old').getAttribute('data-label')).toBe('Resurrection');
  });

  it('drawer: ALLOW result says Alternative, WARN result says Resurrection path', () => {
    const { unmount } = render(<AutopsyDrawer result={alive} onClose={() => {}} />);
    expect(screen.getByRole('heading', { name: 'Alternative' })).toBeTruthy();
    expect(text()).not.toMatch(/resurrection/i);
    unmount();
    render(<AutopsyDrawer result={zombie} onClose={() => {}} />);
    expect(screen.getByRole('heading', { name: 'Resurrection path' })).toBeTruthy();
  });
});

describe('R4-W2c: "a" or "an" follows the next word', () => {
  it('uses an article helper', () => {
    expect(withArticle('unlit candle')).toBe('an unlit candle');
    expect(withArticle('hand rising from the earth')).toBe('a hand rising from the earth');
    expect(withArticle('cross')).toBe('a cross');
    expect(withArticle('masked stone')).toBe('a masked stone');
  });

  it('the legend and the autopsy drawer say "an unlit candle"', () => {
    render(<RulesPage />);
    expect(text()).toContain('Marked by an unlit candle.');
    expect(text()).not.toContain('a unlit');
    cleanup();
    render(<AutopsyDrawer result={result('DORMANT', 'ms')} onClose={() => {}} />);
    expect(text()).toContain('Marked by an unlit candle.');
  });
});

describe('R4-W2d: the About page describes the first-load recorded graveyard', () => {
  it('says the landing shows a dated recorded graveyard and that samples are never pre-filled', () => {
    render(<AboutPage />);
    expect(text()).toMatch(/first load[^.]*recorded graveyard[^.]*date/i);
    expect(text()).toMatch(/never pre-filled/i);
  });
});

describe('R4-W2e: the Ward page hook timeout matches the README and .kiro/hooks', () => {
  it('uses 30 seconds', () => {
    expect(JSON.parse(HOOK_JSON).hooks[0].timeout).toBe(30);
    render(<WardYourAgentPage />);
    expect(text()).not.toMatch(/"timeout":\s*60/);
  });
});
