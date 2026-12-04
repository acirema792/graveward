// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';
import { GraveyardPage } from '../src/pages/graveyard';
import type { EngineRunner } from '../src/engine';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  window.history.replaceState(null, '', '/');
});

/** A screen `width` px wide: every `(max-width: Npx)` query matches when width <= N. */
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

const deps = {
  engine: vi.fn(async () => []) as unknown as EngineRunner,
  fetch: () => Promise.reject(new Error('offline')),
};

describe('R4-W4: below 480 px the first load shows a scene strip above the recorded cards', () => {
  it('at 375 px: a scrollable strip with stones sits before the cards, and the cards remain', () => {
    screenOf(375);
    render(<GraveyardPage deps={deps} />);
    const strip = document.querySelector('.preview .scene-strip')!;
    expect(strip).toBeTruthy();
    expect(strip.querySelectorAll('svg g.stone').length).toBeGreaterThanOrEqual(5);
    const cards = document.querySelectorAll('.preview ul.stone-list button.stone-row');
    expect(cards.length).toBe(strip.querySelectorAll('svg g.stone').length);
    expect(strip.compareDocumentPosition(cards[0]) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    // The cards are the accessible twin: the strip does not repeat them for a screen reader.
    expect(strip.getAttribute('aria-hidden')).toBe('true');
    expect(strip.querySelector('[role="button"], [tabindex]')).toBeNull();
    expect(screen.getByTestId('preview-label').textContent).toMatch(/tap a card/);
    // Nothing is pre-filled and no dig starts.
    expect((screen.getByRole('textbox') as HTMLTextAreaElement).value).toBe('');
    expect(deps.engine).not.toHaveBeenCalled();
  });

  it('tapping a stone in the strip opens its autopsy', () => {
    screenOf(375);
    render(<GraveyardPage deps={deps} />);
    fireEvent.click(document.querySelector('.scene-strip svg g.stone')!);
    expect(screen.getByRole('dialog')).toBeTruthy();
  });

  it.each([480, 640, 1024])('at %i px there is no strip', (w) => {
    screenOf(w);
    render(<GraveyardPage deps={deps} />);
    expect(document.querySelector('.scene-strip')).toBeNull();
  });

  it('keeps reduced motion: nothing in the strip animates outside the reduced-motion switch', () => {
    const css = (f: string) => readFileSync(join(styles, f), 'utf8');
    const scene = css('scene.css');
    const strip = scene.slice(scene.indexOf('.scene-strip'));
    expect(strip).toContain('.scene-strip');
    expect(strip).not.toMatch(/scroll-behavior:\s*smooth/);
    for (const m of scene.matchAll(
      /^(?!\s*html\[data-reduced-motion='false'\])[^\n{]*\{[^}]*animation:/gm
    ))
      throw new Error(`animation outside the reduced-motion switch: ${m[0]}`);
  });

  it('compacts the navigation below 480 px', () => {
    const layout = readFileSync(join(styles, 'layout.css'), 'utf8');
    const block = /@media \(max-width: 479px\)\s*\{([\s\S]*?)\n\}/.exec(layout)?.[1] ?? '';
    expect(block).toMatch(/\.nav a\s*\{[^}]*padding/);
    expect(block).toMatch(/\.wordmark\s*\{[^}]*font-size/);
  });
});

const styles = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'styles');
