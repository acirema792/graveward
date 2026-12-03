import { Component, useRef, useState, type ReactNode } from 'react';
import type { CheckResult, DepTree } from '../engine';
import { shouldOfferRecorded } from '../dig/failure-ratio';
import { summariseSourceFailures, sourceErrorMessage } from '../results/source-error-message';
import { AutopsyDrawer } from './autopsy-drawer';
import { ExportBar } from './export-bar';
import { GraveyardScene } from './graveyard-scene';
import { Ledger } from './ledger';
import { SummaryBanner } from './summary-banner';
import { useNarrow } from './use-narrow';

export class ResultsBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed) {
      return (
        <p className="alert" role="alert">
          Something went wrong drawing the results. Your input is untouched: change it or dig again.
        </p>
      );
    }
    return this.props.children;
  }
}

export interface ResultsViewProps {
  results: CheckResult[];
  depTree?: DepTree;
  /** "Live" or "Recorded 2026-12-03": always printed with the results. */
  sourceLabel: string;
  onRetry: () => void;
}

export function ResultsView({ results, depTree, sourceLabel, onRetry }: ResultsViewProps) {
  const narrow = useNarrow();
  const [view, setView] = useState<'scene' | 'ledger' | null>(null);
  const current = view ?? (narrow ? 'ledger' : 'scene');
  const [open, setOpen] = useState<number | null>(null);
  const invoker = useRef<HTMLElement | null>(null);
  const failures = summariseSourceFailures(results);
  // A few UNKNOWN packages get a quiet line; when most failed it stays a red alert.
  const mostFailed = shouldOfferRecorded(results);

  function openAutopsy(index: number, el: HTMLElement) {
    invoker.current = el;
    setOpen(index);
  }

  function closeAutopsy() {
    setOpen(null);
    const el = invoker.current;
    // Return focus after the drawer unmounts, to the stone or row that opened it.
    window.setTimeout(() => el?.isConnected && el.focus(), 0);
  }

  return (
    <ResultsBoundary>
      <SummaryBanner results={results} label={sourceLabel} />
      {failures.length > 0 && (
        <ul
          className={mostFailed ? 'alert-list' : 'alert-list quiet-list'}
          aria-label="Data source problems"
        >
          {failures.map((f) => (
            <li
              key={f.source}
              className={mostFailed ? 'alert' : 'quiet-note'}
              role={mostFailed ? 'alert' : undefined}
            >
              {sourceErrorMessage(f)}{' '}
              <button type="button" className="link-button" onClick={onRetry}>
                Retry
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="view-bar">
        <div className="tabs" role="group" aria-label="Choose a view">
          <button
            type="button"
            className="tab"
            aria-pressed={current === 'scene'}
            onClick={() => setView('scene')}
          >
            Graveyard
          </button>
          <button
            type="button"
            className="tab"
            aria-pressed={current === 'ledger'}
            onClick={() => setView('ledger')}
          >
            Ledger
          </button>
        </div>
        <span className="source-label" data-testid="source-label">
          {sourceLabel}
        </span>
        <ExportBar results={results} sourceLabel={sourceLabel} />
      </div>
      {current === 'scene' ? (
        <GraveyardScene
          results={results}
          depTree={depTree}
          onOpen={openAutopsy}
          onShowLedger={() => setView('ledger')}
        />
      ) : (
        <Ledger results={results} onOpen={openAutopsy} />
      )}
      {open !== null && results[open] && (
        <AutopsyDrawer result={results[open]} depTree={depTree} onClose={closeAutopsy} />
      )}
    </ResultsBoundary>
  );
}
