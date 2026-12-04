// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest';
import { render, cleanup, fireEvent } from '@testing-library/react';
import { GraveyardScene } from '../src/components/graveyard-scene';
import { result } from './generators';

afterEach(cleanup);

describe('R4-W1: a crowded scene labels its back lines on hover or focus', () => {
  const results = Array.from({ length: 60 }, (_, i) => result('ALIVE', `package-${i}`));

  it('draws only front-line names; every stone keeps its full name in <title>', () => {
    render(<GraveyardScene results={results} onOpen={() => {}} />);
    const stones = [...document.querySelectorAll('g.stone[role="button"]')];
    expect(stones).toHaveLength(60);
    const labelled = stones.filter((s) => s.querySelector('.stone-name'));
    expect(labelled.length).toBe(7);
    for (const s of stones)
      expect(s.querySelector(':scope > title')?.textContent).toMatch(/^package-/);
  });

  it('shows the name of a back-line stone while it has focus, then removes it', () => {
    render(<GraveyardScene results={results} onOpen={() => {}} />);
    const back = [...document.querySelectorAll('g.stone[role="button"]')].find(
      (s) => !s.querySelector('.stone-name')
    )!;
    const name = back.querySelector(':scope > title')!.textContent;
    expect(document.querySelector('.stone-hover-name')).toBeNull();
    fireEvent.focus(back);
    expect(document.querySelector('.stone-hover-name .stone-name')?.textContent).toBe(name);
    fireEvent.blur(back);
    expect(document.querySelector('.stone-hover-name')).toBeNull();
  });
});
