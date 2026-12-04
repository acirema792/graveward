// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, cleanup, fireEvent, waitFor } from '@testing-library/react';
import { GraveyardPage } from '../src/pages/graveyard';
import type { EngineRunner } from '../src/engine';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  window.history.replaceState(null, '', '/');
});

function phone() {
  vi.stubGlobal('matchMedia', (q: string) => {
    const max = /max-width:\s*(\d+)px/.exec(q);
    return {
      matches: max ? 375 <= Number(max[1]) : false,
      media: q,
      addEventListener: () => {},
      removeEventListener: () => {},
    };
  });
}

const deps = {
  engine: vi.fn(async () => []) as unknown as EngineRunner,
  fetch: () => Promise.reject(new Error('offline')),
};

describe('R4-W6d: closing the autopsy opened from the mobile scene strip returns focus to a card', () => {
  it('focus lands on the recorded card of the same package, not on <body>', async () => {
    phone();
    render(<GraveyardPage deps={deps} />);
    const stones = [...document.querySelectorAll('.scene-strip svg g.stone')];
    const cards = [...document.querySelectorAll('ul.stone-list button.stone-row')];
    expect(stones.length).toBe(cards.length);
    const which = 2;
    const name = stones[which].querySelector('title')!.textContent;
    fireEvent.click(stones[which]);
    expect(screen.getByRole('dialog')).toBeTruthy();
    fireEvent.click(document.querySelector('[data-close]')!);
    expect(screen.queryByRole('dialog')).toBeNull();
    await waitFor(() => expect(document.activeElement).not.toBe(document.body));
    const active = document.activeElement as HTMLElement;
    expect(active.matches('button.stone-row')).toBe(true);
    expect(active.querySelector('.stone-row-name')!.textContent).toBe(name);
  });

  it('a card that opened the autopsy still gets focus back itself', async () => {
    phone();
    render(<GraveyardPage deps={deps} />);
    const card = document.querySelectorAll<HTMLElement>('ul.stone-list button.stone-row')[1];
    card.focus();
    fireEvent.click(card);
    fireEvent.click(document.querySelector('[data-close]')!);
    await waitFor(() => expect(document.activeElement).toBe(card));
  });
});
