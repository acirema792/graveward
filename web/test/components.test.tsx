// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import fc from 'fast-check';
import { render, screen, cleanup, fireEvent, within, waitFor, act } from '@testing-library/react';
import { Ledger } from '../src/components/ledger';
import { AutopsyDrawer } from '../src/components/autopsy-drawer';
import { ResultsView } from '../src/components/results-view';
import { GraveyardScene } from '../src/components/graveyard-scene';
import { MotionToggle, useReducedMotion } from '../src/components/motion-toggle';
import { InputPanel } from '../src/components/input-panel';
import { GraveyardPage } from '../src/pages/graveyard';
import { SAMPLES } from '../src/samples';
import type { CheckResult, EngineRunner } from '../src/engine';
import { arbCheckResult, result } from './generators';

afterEach(() => {
  cleanup();
  window.history.replaceState(null, '', '/');
  vi.unstubAllGlobals();
});

const mixed: CheckResult[] = [
  result('ALIVE', 'zod'),
  result('CURSED', 'lodahs'),
  result('DECEASED', 'request', {
    action: 'WARN',
    successor: {
      kind: 'package',
      value: 'node-fetch',
      sourceUrl: 'https://registry.npmjs.org/node-fetch',
      reason: 'request is deprecated',
    },
  }),
];

describe('Ledger (Req 4)', () => {
  it('has one row per result, scoped headers and aria-sort', () => {
    render(<Ledger results={mixed} onOpen={() => {}} />);
    const table = screen.getByRole('table');
    expect(within(table).getAllByRole('row')).toHaveLength(1 + mixed.length);
    const headers = within(table).getAllByRole('columnheader');
    expect(headers.map((h) => h.getAttribute('scope'))).toEqual(Array(6).fill('col'));
    expect(headers[0].getAttribute('aria-sort')).toBe('ascending'); // verdict, worst first
    expect(headers[1].getAttribute('aria-sort')).toBe('none');
    const rows = within(table).getAllByRole('row').slice(1);
    expect(within(rows[0]).getByText('lodahs')).toBeTruthy(); // CURSED first
  });

  it('sorts from the keyboard-operable header buttons and flips direction', () => {
    render(<Ledger results={mixed} onOpen={() => {}} />);
    const nameBtn = screen.getByRole('button', { name: /Package/ });
    fireEvent.click(nameBtn);
    expect(screen.getAllByRole('columnheader')[1].getAttribute('aria-sort')).toBe('ascending');
    fireEvent.click(nameBtn);
    expect(screen.getAllByRole('columnheader')[1].getAttribute('aria-sort')).toBe('descending');
    const firstRow = screen.getAllByRole('row')[1];
    expect(within(firstRow).getByText('zod')).toBeTruthy();
  });

  it('filters by verdict with toggle chips', () => {
    render(<Ledger results={mixed} onOpen={() => {}} />);
    const chip = screen.getByRole('button', { name: /^CURSED/ });
    fireEvent.click(chip);
    expect(chip.getAttribute('aria-pressed')).toBe('true');
    expect(screen.getAllByRole('row')).toHaveLength(2);
    expect(screen.getByRole('status').textContent).toBe('Showing 1 of 3 packages');
    fireEvent.click(screen.getByRole('button', { name: /^All/ }));
    expect(screen.getAllByRole('row')).toHaveLength(4);
  });

  it('rows are focusable and open the autopsy with Enter and Space', () => {
    const onOpen = vi.fn();
    render(<Ledger results={mixed} onOpen={onOpen} />);
    const row = screen.getAllByRole('row')[1];
    expect(row.getAttribute('tabindex')).toBe('0');
    fireEvent.keyDown(row, { key: 'Enter' });
    fireEvent.keyDown(row, { key: ' ' });
    fireEvent.click(row);
    expect(onOpen).toHaveBeenCalledTimes(3);
    expect(onOpen.mock.calls[0][0]).toBe(1); // index of the CURSED result in the original array
  });

  it('every verdict badge carries the verdict name as text', () => {
    render(<Ledger results={mixed} onOpen={() => {}} />);
    for (const r of mixed)
      expect(within(screen.getByRole('table')).getAllByText(r.verdict).length).toBeGreaterThan(0);
  });
});

describe('Feature: graveward-web, Property 8: Autopsy render completeness', () => {
  it('shows every evidence field/value/source link and every successor field', () => {
    fc.assert(
      fc.property(arbCheckResult, (r) => {
        const { container, unmount } = render(<AutopsyDrawer result={r} onClose={() => {}} />);
        const text = container.textContent ?? '';
        const hrefs = [...container.querySelectorAll('a[href]')].map((a) => a.getAttribute('href'));
        for (const e of r.evidence) {
          expect(text).toContain(e.kind);
          expect(text).toContain(e.detail.trim().slice(0, 20));
          if (e.sourceUrl) expect(hrefs).toContain(e.sourceUrl);
        }
        if (r.successor) {
          expect(text).toContain(r.successor.value);
          expect(text).toContain(r.successor.kind);
          expect(text).toContain(r.successor.reason.trim().slice(0, 20));
          expect(hrefs).toContain(r.successor.sourceUrl);
        }
        unmount();
      }),
      { numRuns: 40 }
    );
  });

  it('shows who invited the ghost for lockfile packages', () => {
    const r = result('ZOMBIE', 'b@1.0.0', {
      spec: { rawSpec: 'b@1.0.0', name: 'b', range: '1.0.0', source: 'lockfile' },
    });
    const tree = {
      'b@1.0.0': { name: 'b', version: '1.0.0', depth: 1, dependents: 4, path: ['a', 'b'] },
    };
    render(<AutopsyDrawer result={r} depTree={tree} onClose={() => {}} />);
    expect(screen.getByText('your project › a › b')).toBeTruthy();
    expect(screen.getByText(/4 packages depend/)).toBeTruthy();
  });

  it('closes on Escape and with the labelled button', () => {
    const onClose = vi.fn();
    render(<AutopsyDrawer result={mixed[2]} onClose={onClose} />);
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Close autopsy');
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });
    fireEvent.click(screen.getByRole('button', { name: 'Close autopsy' }));
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});

describe('ResultsView: drawer focus return and honest labels', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout'] });
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('returns focus to the invoking ledger row on close', () => {
    render(<ResultsView results={mixed} sourceLabel="Live" onRetry={() => {}} />);
    fireEvent.click(screen.getByRole('button', { name: 'Ledger' }));
    const row = screen.getAllByRole('row')[1];
    row.focus();
    fireEvent.click(row);
    expect(screen.getByRole('dialog')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Close autopsy' }));
    act(() => void vi.runAllTimers());
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(row);
  });

  it('labels a recorded view with its date in the banner, the view bar and the export', () => {
    render(<ResultsView results={mixed} sourceLabel="Recorded 2026-12-03" onRetry={() => {}} />);
    expect(screen.getByTestId('source-label').textContent).toBe('Recorded 2026-12-03');
    expect(screen.getByText(/Verdict of the night · Recorded 2026-12-03/)).toBeTruthy();
  });

  it('the ledger is one click from the graveyard', () => {
    render(<ResultsView results={mixed} sourceLabel="Live" onRetry={() => {}} />);
    expect(screen.getByRole('region', { name: 'Graveyard scene' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'View the ledger' }));
    expect(screen.getByRole('table')).toBeTruthy();
  });

  it('shows the ledger by default below 640 px', () => {
    vi.stubGlobal('matchMedia', (q: string) => ({
      matches: q.includes('max-width: 639px'),
      media: q,
      addEventListener: () => {},
      removeEventListener: () => {},
    }));
    render(<ResultsView results={mixed} sourceLabel="Live" onRetry={() => {}} />);
    expect(screen.getByRole('table')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Ledger' }).getAttribute('aria-pressed')).toBe(
      'true'
    );
  });
});

describe('Graveyard scene (Req 3)', () => {
  it('renders one focusable stone per package with its verdict and shape, and shows a tooltip on focus', () => {
    render(<GraveyardScene results={mixed} onOpen={() => {}} onShowLedger={() => {}} />);
    const stones = screen.getAllByRole('button').filter((b) => b.getAttribute('data-shape'));
    expect(stones).toHaveLength(3);
    const cursed = stones.find((s) => s.getAttribute('data-verdict') === 'CURSED')!;
    expect(cursed.getAttribute('data-shape')).toBe('runes');
    expect(cursed.getAttribute('tabindex')).toBe('0');
    fireEvent.focus(cursed);
    const tip = document.querySelector('.tooltip')!;
    expect(tip.textContent).toContain('lodahs');
    expect(tip.textContent).toContain('CURSED');
  });

  it('caps at 150 stones and says how many more are in the ledger', () => {
    const many = Array.from({ length: 200 }, (_, i) => result(i % 2 ? 'ALIVE' : 'ZOMBIE', `p${i}`));
    render(<GraveyardScene results={many} onOpen={() => {}} onShowLedger={() => {}} />);
    expect(document.querySelectorAll('g.stone')).toHaveLength(150);
    expect(document.querySelector('.scene-more')?.textContent).toBe('+50 more in the ledger');
  });

  it('fog density follows the share of non-ALIVE packages', () => {
    const { container, rerender } = render(
      <GraveyardScene results={[result('ALIVE', 'a')]} onOpen={() => {}} onShowLedger={() => {}} />
    );
    expect(container.querySelector('.scene')!.getAttribute('data-fog')).toBe('0.00');
    rerender(
      <GraveyardScene
        results={[result('ALIVE', 'a'), result('CURSED', 'b')]}
        onOpen={() => {}}
        onShowLedger={() => {}}
      />
    );
    expect(container.querySelector('.scene')!.getAttribute('data-fog')).toBe('0.50');
  });
});

describe('Motion toggle (Req 11.1)', () => {
  function Harness() {
    const [reduced, set] = useReducedMotion();
    return <MotionToggle reduced={reduced} onChange={set} />;
  }
  it('defaults to the system preference and overrides it both ways', () => {
    vi.stubGlobal('matchMedia', (q: string) => ({
      matches: q.includes('reduce'),
      media: q,
      addEventListener: () => {},
      removeEventListener: () => {},
    }));
    render(<Harness />);
    expect(document.documentElement.dataset.reducedMotion).toBe('true');
    fireEvent.click(screen.getByRole('button', { name: /Motion/ }));
    expect(document.documentElement.dataset.reducedMotion).toBe('false');
    fireEvent.click(screen.getByRole('button', { name: /Motion/ }));
    expect(document.documentElement.dataset.reducedMotion).toBe('true');
  });
});

describe('InputPanel (Req 2.5)', () => {
  const base = { input: 'npm i zod', onChange: () => {}, onDig: () => {}, onCancel: () => {} };
  it('while digging, input and Dig are disabled, Cancel is enabled, and the real count shows', () => {
    render(<InputPanel {...base} digging progress={{ status: 'running', done: 37, total: 212 }} />);
    expect((screen.getByRole('textbox') as HTMLTextAreaElement).disabled).toBe(true);
    expect((screen.getByRole('button', { name: 'Dig' }) as HTMLButtonElement).disabled).toBe(true);
    expect((screen.getByRole('button', { name: 'Cancel' }) as HTMLButtonElement).disabled).toBe(
      false
    );
    expect(document.querySelector('.progress-text')?.textContent).toBe(
      'Digging… 37 / 212 packages examined'
    );
  });
  it('Dig is disabled for empty or undetectable input and enabled for detectable input', async () => {
    const { rerender } = render(<InputPanel {...base} input="" digging={false} />);
    expect((screen.getByRole('button', { name: 'Dig' }) as HTMLButtonElement).disabled).toBe(true);
    rerender(<InputPanel {...base} input="hello world!" digging={false} />);
    await waitFor(() =>
      expect(screen.getByRole('status').textContent).toMatch(/Graveward accepts/)
    );
    expect((screen.getByRole('button', { name: 'Dig' }) as HTMLButtonElement).disabled).toBe(true);
    rerender(<InputPanel {...base} digging={false} />);
    await waitFor(() =>
      expect((screen.getByRole('button', { name: 'Dig' }) as HTMLButtonElement).disabled).toBe(
        false
      )
    );
    expect(document.querySelector('#detect-line')?.textContent).toBe(
      'Detected: install command, parsed 1 package'
    );
  });
});

describe('Feature: graveward-web, Property 14: Samples are never pre-filled; a sample click loads and starts the Dig', () => {
  const never: EngineRunner = vi.fn(async () => []);
  const deps = { engine: never, fetch: () => Promise.reject(new Error('no network in tests')) };

  it('starts empty and labels every sample "Sample"; nothing is pre-filled or dug on load', () => {
    render(<GraveyardPage deps={deps} />);
    const box = screen.getByRole('textbox') as HTMLTextAreaElement;
    expect(box.value).toBe('');
    expect(screen.getAllByText('Sample')).toHaveLength(4);
    expect(never).not.toHaveBeenCalled();
  });

  it('a sample click loads the sample and starts the Dig at once (F10)', async () => {
    for (const s of SAMPLES.filter((x) => x.text !== null)) {
      vi.mocked(never).mockClear();
      render(<GraveyardPage deps={deps} />);
      fireEvent.click(
        screen.getByRole('button', {
          name: new RegExp(`Sample\\s*${s.title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`),
        })
      );
      expect((screen.getByRole('textbox') as HTMLTextAreaElement).value).toBe(s.text);
      await waitFor(() => expect(never).toHaveBeenCalledTimes(1));
      cleanup();
    }
    vi.mocked(never).mockClear(); // later tests in this block assert it was never called
  });

  it('"Your own repo" prompts for a GitHub URL and treats it as a github-url input', async () => {
    render(<GraveyardPage deps={deps} />);
    fireEvent.click(screen.getByRole('button', { name: /Your own repo/ }));
    fireEvent.change(screen.getByLabelText('GitHub repository URL'), {
      target: { value: 'https://github.com/acirema792/graveward' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Use this repo' }));
    expect((screen.getByRole('textbox') as HTMLTextAreaElement).value).toBe(
      'https://github.com/acirema792/graveward'
    );
    await waitFor(() =>
      expect(screen.getByRole('status').textContent).toMatch(
        /GitHub repository acirema792\/graveward/
      )
    );
  });

  it('a shared link fills the box and detects, but never starts a Dig', async () => {
    window.history.replaceState(null, '', '#input=' + encodeURIComponent('npm i left-pad'));
    render(<GraveyardPage deps={deps} />);
    expect((screen.getByRole('textbox') as HTMLTextAreaElement).value).toBe('npm i left-pad');
    await waitFor(() => expect(screen.getByRole('status').textContent).toMatch(/install command/));
    expect(never).not.toHaveBeenCalled();
  });
});

describe('Graveyard page: dig, share link, fallback', () => {
  const live =
    (verdict: 'ALIVE' | 'UNKNOWN'): EngineRunner =>
    async ({ specs, onProgress }) =>
      specs.map((s, i) => {
        onProgress(i + 1, specs.length);
        return verdict === 'ALIVE'
          ? result('ALIVE', s.name)
          : result('UNKNOWN', s.name, {
              evidence: [{ kind: 'source-error', detail: 'osv: Failed to fetch', sourceUrl: '' }],
            });
      });

  const recorded = {
    sampleId: 'express-2019',
    title: 'A 2019 Express app',
    recordedAt: '2026-12-03',
    input: 'x',
    results: [result('DECEASED', 'request')],
  };

  async function digOn(engine: EngineRunner) {
    render(<GraveyardPage deps={{ engine, fetch: () => Promise.reject(new Error('offline')) }} />);
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'npm i a b' } });
    await waitFor(() =>
      expect((screen.getByRole('button', { name: 'Dig' }) as HTMLButtonElement).disabled).toBe(
        false
      )
    );
    fireEvent.click(screen.getByRole('button', { name: 'Dig' }));
  }

  it('shows results with a verdict of the night and writes the share hash', async () => {
    await digOn(live('ALIVE'));
    await waitFor(() => expect(screen.getByText(/must be stopped at the gate/)).toBeTruthy());
    expect(screen.getByTestId('source-label').textContent).toBe('Live');
    expect(window.location.hash).toBe('#input=' + encodeURIComponent('npm i a b'));
  });

  it('offers the recorded fallback only when sources fail, shows it only after acceptance, never mixing', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({ ok: true, status: 200, json: async () => recorded }))
    );
    await digOn(live('UNKNOWN'));
    await waitFor(() => expect(screen.getByRole('alertdialog')).toBeTruthy());
    expect(screen.queryByRole('table')).toBeNull();
    expect(screen.queryByTestId('source-label')).toBeNull(); // nothing shown before the offer is accepted
    fireEvent.click(screen.getByRole('button', { name: 'Show the recorded result' }));
    await waitFor(() =>
      expect(screen.getByTestId('source-label').textContent).toBe('Recorded 2026-12-03')
    );
    expect(screen.getByText(/Recorded 2026-12-03\./)).toBeTruthy();
    expect(screen.queryByText('a')).toBeNull();
    expect(screen.getByRole('button', { name: 'Retry live' })).toBeTruthy();
  });

  it('declining keeps the live UNKNOWN results with actionable errors', async () => {
    await digOn(live('UNKNOWN'));
    await waitFor(() => expect(screen.getByRole('alertdialog')).toBeTruthy());
    fireEvent.click(screen.getByRole('button', { name: 'Keep the live results' }));
    await waitFor(() => expect(screen.getByTestId('source-label').textContent).toBe('Live'));
    expect(
      screen.getByText(/OSV \(osv\) did not answer for 2 packages — marked UNKNOWN\. Retry/)
    ).toBeTruthy();
  });

  it('cancel returns to the input with the text kept and no results', async () => {
    const hang: EngineRunner = () => new Promise(() => {});
    await digOn(hang);
    await waitFor(() =>
      expect((screen.getByRole('button', { name: 'Cancel' }) as HTMLButtonElement).disabled).toBe(
        false
      )
    );
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect((screen.getByRole('textbox') as HTMLTextAreaElement).value).toBe('npm i a b');
    expect((screen.getByRole('textbox') as HTMLTextAreaElement).disabled).toBe(false);
    expect(screen.queryByTestId('source-label')).toBeNull();
  });
});
