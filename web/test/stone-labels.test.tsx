// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest';
import fc from 'fast-check';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';
import { GraveyardScene } from '../src/components/graveyard-scene';
import { stoneLabel, LABEL_TIERS } from '../src/results/stone-label';
import { layoutScene } from '../src/results/scene-layout';
import { toStones } from '../src/results/stone-model';
import type { CheckResult } from '../src/engine';
import { arbResults, result } from './generators';

afterEach(cleanup);

const capOf = (size: number) => LABEL_TIERS.find((t) => t.size === size)!.cap;

describe('R2-9: stone labels keep the whole name readable', () => {
  it('leaves short names alone, on one line at full size', () => {
    expect(stoneLabel('chalk')).toEqual({ lines: ['chalk'], size: 1, truncated: false });
  });

  it('wraps long names onto two lines at / or -, before shrinking or cutting', () => {
    expect(stoneLabel('supports-color')).toEqual({
      lines: ['supports-', 'color'],
      size: 1,
      truncated: false,
    });
    expect(stoneLabel('@ctrl/tinycolor')).toEqual({
      lines: ['@ctrl/', 'tinycolor'],
      size: 1,
      truncated: false,
    });
  });

  it('shrinks the font when two full-size lines are not enough, without cutting the name', () => {
    const l = stoneLabel('@babel/helper-validator-identifier');
    expect(l.truncated).toBe(false);
    expect(l.lines.join('')).toBe('@babel/helper-validator-identifier');
    expect(l.size).toBeLessThan(1);
  });

  it('property: at most two lines, each within its tier; cutting only as a last resort', () => {
    const arbName = fc.stringMatching(/^(@[a-z]{1,8}\/)?[a-z][a-z0-9._-]{0,60}$/);
    fc.assert(
      fc.property(arbName, (name) => {
        const l = stoneLabel(name);
        expect(l.lines.length).toBeGreaterThanOrEqual(1);
        expect(l.lines.length).toBeLessThanOrEqual(2);
        for (const line of l.lines) expect(line.length).toBeLessThanOrEqual(capOf(l.size));
        if (!l.truncated) expect(l.lines.join('')).toBe(name);
        else {
          expect(l.size).toBe(LABEL_TIERS[LABEL_TIERS.length - 1].size);
          expect(l.lines[l.lines.length - 1].endsWith('…')).toBe(true);
          expect(name.length).toBeGreaterThan(capOf(l.size));
        }
        // Never cut a name that the smallest tier could still show in full on two lines.
        if (name.length <= capOf(LABEL_TIERS[0].size)) expect(l.lines).toEqual([name]);
      })
    );
  });
});

describe('R2-9: every stone names itself in full', () => {
  const names = [
    'chalk',
    'supports-color',
    '@ctrl/tinycolor',
    '@babel/helper-validator-identifier',
    'a-package-with-an-extraordinarily-long-name-that-cannot-fit',
  ];
  const results: CheckResult[] = names.map((n) => result('ALIVE', n));

  it('gives each stone an accessible name and an SVG <title> with the full package name', () => {
    render(<GraveyardScene results={results} onOpen={() => {}} onShowLedger={() => {}} />);
    for (const name of names) {
      const stone = screen.getByRole('button', { name: new RegExp(name.replace(/[/.]/g, '\\$&')) });
      expect(stone.getAttribute('aria-label')).toContain(name);
      const title = stone.querySelector(':scope > title');
      expect(title?.textContent, name).toBe(name);
    }
  });

  it('draws the label as at most two lines that spell the name when it fits', () => {
    render(<GraveyardScene results={results} onOpen={() => {}} onShowLedger={() => {}} />);
    const drawn = (name: string) => {
      const stone = document.querySelector(`g.stone[aria-label^="${name},"]`)!;
      return [...stone.querySelectorAll('.stone-name tspan')].map((t) => t.textContent);
    };
    expect(drawn('supports-color')).toEqual(['supports-', 'color']);
    expect(drawn('@ctrl/tinycolor')).toEqual(['@ctrl/', 'tinycolor']);
    expect(drawn('chalk')).toEqual(['chalk']);
    expect(drawn('@babel/helper-validator-identifier').join('')).toBe(
      '@babel/helper-validator-identifier'
    );
  });

  it('shows the full name in a visible tooltip on keyboard focus, outside the clipped stage', () => {
    render(<GraveyardScene results={results} onOpen={() => {}} onShowLedger={() => {}} />);
    const stone = screen.getByRole('button', { name: /^a-package-with/ });
    expect(stone.getAttribute('tabindex')).toBe('0');
    fireEvent.focus(stone);
    const tip = document.querySelector('.tooltip')!;
    expect(tip.querySelector('.tooltip-name')?.textContent).toBe(names[4]);
    expect(tip.closest('.scene-stage')).toBeNull();
  });
});

describe('R2-9: little empty sky above the stones', () => {
  const topOf = (p: { y: number; drawnHeight: number; scale: number }) =>
    p.y - p.drawnHeight * p.scale;

  it('a small project is a short scene, not a tall sky with stones at the bottom', () => {
    const stones = toStones(Array.from({ length: 7 }, (_, i) => result('ALIVE', `p${i}`)));
    expect(layoutScene(stones).height).toBeLessThanOrEqual(300);
  });

  it('property: every stone fits under the top edge, and the sky above the tallest stays small', () => {
    fc.assert(
      fc.property(arbResults(40), (rs) => {
        const layout = layoutScene(toStones(rs));
        if (layout.placed.length === 0) return;
        const minTop = Math.min(...layout.placed.map(topOf));
        expect(minTop).toBeGreaterThanOrEqual(24);
        expect(minTop <= 80 || layout.height <= 290).toBe(true);
      }),
      { numRuns: 60 }
    );
  });
});
