// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, cleanup, fireEvent, waitFor } from '@testing-library/react';
import { GraveyardPage } from '../src/pages/graveyard';
import { GraveyardScene } from '../src/components/graveyard-scene';
import { ResultsView } from '../src/components/results-view';
import { layoutScene } from '../src/results/scene-layout';
import { toStones } from '../src/results/stone-model';
import { SAMPLES } from '../src/samples';
import type { CheckResult, EngineRunner } from '../src/engine';
import { result } from './generators';

afterEach(() => {
  cleanup();
  window.history.replaceState(null, '', '/');
});

const offline = (engine: EngineRunner) => ({
  engine,
  fetch: () => Promise.reject(new Error('no network in tests')),
});

describe('F10: the costume is visible on first load', () => {
  it('shows a recorded Hijack week scene above the input, labelled with its date', () => {
    const never: EngineRunner = vi.fn(async () => []);
    render(<GraveyardPage deps={offline(never)} />);
    expect(screen.getByTestId('preview-label').textContent).toBe(
      'Recorded Dec 3, 2026 — click a stone'
    );
    const stones = document.querySelectorAll('.preview g.stone');
    expect(stones.length).toBeGreaterThanOrEqual(5);
    const names = [...stones].map((s) => s.getAttribute('aria-label') ?? '');
    expect(names.some((n) => n.startsWith('chalk,'))).toBe(true);
    // The scene sits above the input, and the input is still empty (nothing is pre-filled).
    const box = screen.getByRole('textbox') as HTMLTextAreaElement;
    expect(box.value).toBe('');
    const scene = document.querySelector('.preview')!;
    expect(scene.compareDocumentPosition(box) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(never).not.toHaveBeenCalled();
  });

  it('opens the autopsy when a preview stone is clicked', () => {
    render(<GraveyardPage deps={offline(vi.fn(async () => []))} />);
    const chalk = [...document.querySelectorAll('.preview g.stone')].find((s) =>
      s.getAttribute('aria-label')?.startsWith('chalk,')
    )!;
    fireEvent.click(chalk);
    expect(screen.getByRole('dialog').textContent).toContain('chalk');
  });

  it('a sample click starts the Dig immediately', async () => {
    const engine: EngineRunner = vi.fn(async ({ specs, onProgress }) =>
      specs.map((s, i) => {
        onProgress(i + 1, specs.length);
        return result('ALIVE', s.name);
      })
    );
    render(<GraveyardPage deps={offline(engine)} />);
    const sample = SAMPLES.find((s) => s.id === 'express-2019')!;
    fireEvent.click(screen.getByRole('button', { name: new RegExp(`Sample\\s*${sample.title}`) }));
    await waitFor(() => expect(engine).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(screen.getByTestId('source-label').textContent).toBe('Live'));
    expect(document.querySelector('.preview')).toBeNull();
  });
});

describe('F10: larger stones with full names', () => {
  // The scale each stone line had before F10.
  const oldSize = (count: number) => (count <= 5 ? 1.5 : count <= 8 ? 1.3 : 1);
  const oldScale = (count: number, line: number) =>
    oldSize(count) * Math.max(0.52, 1 - line * 0.07);

  it('draws every stone at least 1.5x its previous size', () => {
    for (const n of [1, 3, 5, 7, 11, 25]) {
      const stones = toStones(Array.from({ length: n }, (_, i) => result('ALIVE', `p${i}`)));
      const { placed } = layoutScene(stones);
      const perLine = new Map<number, number>();
      for (const p of placed) perLine.set(p.line, (perLine.get(p.line) ?? 0) + 1);
      for (const p of placed)
        expect(p.scale).toBeGreaterThanOrEqual(1.5 * oldScale(perLine.get(p.line)!, p.line) - 1e-9);
    }
  });

  it('keeps neighbours in a line from overlapping', () => {
    const stones = toStones(Array.from({ length: 11 }, (_, i) => result('ALIVE', `p${i}`)));
    const { placed } = layoutScene(stones);
    const byLine = new Map<number, typeof placed>();
    for (const p of placed) byLine.set(p.line, [...(byLine.get(p.line) ?? []), p]);
    for (const line of byLine.values()) {
      const sorted = [...line].sort((a, b) => a.x - b.x);
      for (let i = 1; i < sorted.length; i++) {
        const half = 26 * (sorted[i].scale + sorted[i - 1].scale);
        expect(sorted[i].x - sorted[i - 1].x).toBeGreaterThanOrEqual(half * 0.95);
      }
    }
  });

  it('keeps the whole package name in the accessible name and the tooltip', () => {
    const long = '@very-long-scope/an-extremely-long-package-name';
    render(
      <GraveyardScene results={[result('ALIVE', long)]} onOpen={() => {}} onShowLedger={() => {}} />
    );
    const stone = document.querySelector('g.stone')!;
    expect(stone.getAttribute('aria-label')).toContain(long);
    fireEvent.focus(stone);
    expect(document.querySelector('.tooltip-name')?.textContent).toBe(long);
  });
});

describe('F10: a few UNKNOWN packages get a quiet line, not a red banner', () => {
  const unknown = (name: string): CheckResult =>
    result('UNKNOWN', name, {
      evidence: [{ kind: 'source-error', detail: 'osv: Failed to fetch', sourceUrl: '' }],
    });

  it('shows a quiet status line below the summary when a minority failed', () => {
    const results = [
      result('ALIVE', 'a'),
      result('ALIVE', 'b'),
      result('ALIVE', 'c'),
      unknown('d'),
    ];
    const { container } = render(
      <ResultsView results={results} sourceLabel="Live" onRetry={() => {}} />
    );
    expect(container.querySelector('.alert')).toBeNull();
    expect(screen.queryByRole('alert')).toBeNull();
    const note = container.querySelector('.quiet-note')!;
    expect(note.textContent).toMatch(
      /OSV \(osv\) did not answer for 1 package — marked UNKNOWN\. Retry/
    );
    expect(screen.getByRole('button', { name: 'Retry' })).toBeTruthy();
    const banner = container.querySelector('.banner')!;
    expect(banner.compareDocumentPosition(note) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('keeps the red alert when most packages failed', () => {
    const { container } = render(
      <ResultsView
        results={[unknown('a'), unknown('b'), result('ALIVE', 'c')]}
        sourceLabel="Live"
        onRetry={() => {}}
      />
    );
    expect(screen.getAllByRole('alert')).toHaveLength(1);
    expect(container.querySelector('.quiet-note')).toBeNull();
  });
});
