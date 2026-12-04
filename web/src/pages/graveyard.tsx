import { useEffect, useRef, useState } from 'react';
import { InputPanel } from '../components/input-panel';
import { RecordedPreview } from '../components/recorded-preview';
import { OfferRecorded, RecordedBanner } from '../components/recorded-banner';
import { ResultsView } from '../components/results-view';
import { SampleBar } from '../components/sample-bar';
import { failureCount } from '../dig/failure-ratio';
import { decodeHash, encodeHash, tooLargeToShare } from '../share/hash-codec';
import { recordedIdFor, loadRecorded, recordedLabel } from '../results/recorded';
import { DEFAULT_RECORDED } from '../results/recorded';
import { useDig } from '../state/use-dig';
import type { DigDeps } from '../dig/dig-controller';

/** The hash may carry a shared input: fill the box, detect, but never start a Dig by itself. */
function initialFromHash(): string {
  return decodeHash(window.location.hash) ?? '';
}

export function GraveyardPage({ deps }: { deps?: DigDeps }) {
  const { state, dispatch, start, cancel } = useDig(initialFromHash(), deps);
  const [busy, setBusy] = useState(false);
  const [recordedError, setRecordedError] = useState<string>();
  const resultsRef = useRef<HTMLDivElement>(null);

  // Share link: written after a finished live Dig when the input is at most 4 KB.
  const shared = state.view === 'results' && state.source === 'live' ? state.input : null;
  useEffect(() => {
    if (shared === null) return;
    const hash = encodeHash(shared);
    window.history.replaceState(
      null,
      '',
      hash ?? window.location.pathname + window.location.search
    );
  }, [shared]);

  // A shared link or back/forward changes the hash: drop what is on screen and dig the new input.
  const latest = useRef(state);
  latest.current = state;
  useEffect(() => {
    function onHashChange() {
      const next = decodeHash(window.location.hash);
      const s = latest.current;
      const shown = s.view === 'results' && s.source === 'recorded' ? s.requestedInput : s.input;
      if (next === null || next === shown) return;
      dispatch({ type: 'load-input', input: next });
      if (next.trim()) start(next);
    }
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [dispatch, start]);

  useEffect(() => {
    if (state.view === 'results') resultsRef.current?.scrollIntoView?.({ block: 'start' });
  }, [state.view]);

  async function acceptRecorded() {
    if (state.view !== 'offer') return;
    setBusy(true);
    setRecordedError(undefined);
    try {
      dispatch({
        type: 'accept-recorded',
        recorded: await loadRecorded(recordedIdFor(state.input)),
      });
    } catch (e) {
      setRecordedError(
        `The recorded result could not be loaded (${e instanceof Error ? e.message : 'unknown error'}). You can keep the live results.`
      );
    } finally {
      setBusy(false);
    }
  }

  async function showDemo() {
    setBusy(true);
    try {
      dispatch({ type: 'show-recorded-demo', recorded: await loadRecorded(DEFAULT_RECORDED) });
    } catch {
      setRecordedError('The recorded demo could not be loaded.');
    } finally {
      setBusy(false);
    }
  }

  function retryLive() {
    const input =
      state.view === 'results' && state.source === 'recorded'
        ? state.requestedInput
        : state.view !== 'digging'
          ? state.input
          : '';
    dispatch({ type: 'retry-live' });
    if (input.trim()) start(input);
  }

  const inputView = state.view === 'input' || state.view === 'digging';
  const input = state.input;
  const shareNote =
    state.view === 'results' && state.source === 'live' && tooLargeToShare(state.input)
      ? 'This input is too large to share by link (over 4 KB), so the URL was left as is.'
      : undefined;

  return (
    <div className="graveyard-page">
      <section className="hero hero-head">
        <h1 className="hero-title" tabIndex={-1} id="page-title">
          How haunted is your <span className="mono">node_modules</span>?
        </h1>
      </section>

      {inputView && <RecordedPreview />}

      <section className="hero">
        <p className="hero-sub">
          Graveward stands between your AI coding agent and{' '}
          <span className="mono">npm install</span>, so nothing dead, cursed or imaginary gets in.
          It runs entirely in your browser against public APIs. No account, no key, no server.
        </p>
      </section>

      {(inputView || state.view === 'offer') && (
        <>
          <InputPanel
            input={input}
            digging={state.view === 'digging'}
            progress={state.view === 'digging' ? state.progress : undefined}
            error={state.view === 'input' ? state.error : undefined}
            onChange={(text) => dispatch({ type: 'edit', input: text })}
            onDig={() => start()}
            onCancel={cancel}
          />
          {state.view !== 'offer' && (
            <>
              <SampleBar
                disabled={state.view === 'digging'}
                onLoad={(text, sample) =>
                  // A sample click digs at once. "Your own repo" only fills the box: the user
                  // typed that URL themselves and may want to check it before digging.
                  sample.id === 'own-repo' ? dispatch({ type: 'edit', input: text }) : start(text)
                }
              />
              <p className="muted demo-link">
                Or see{' '}
                <button
                  type="button"
                  className="link-button"
                  disabled={busy || state.view === 'digging'}
                  onClick={showDemo}
                >
                  a recorded demo
                </button>{' '}
                (saved results, dated, no network needed).
              </p>
              {recordedError && (
                <p className="alert" role="alert">
                  {recordedError}
                </p>
              )}
            </>
          )}
        </>
      )}

      {state.view === 'offer' && (
        <OfferRecorded
          failed={failureCount(state.results)}
          total={state.results.length}
          busy={busy}
          error={recordedError}
          onAccept={acceptRecorded}
          onDecline={() => dispatch({ type: 'decline-recorded' })}
        />
      )}

      {state.view === 'results' && (
        <div ref={resultsRef} className="results">
          <div className="results-top">
            <button
              type="button"
              className="btn btn-small"
              onClick={() => dispatch({ type: 'retry-live' })}
            >
              ← Edit input
            </button>
            {shareNote && <span className="muted">{shareNote}</span>}
          </div>
          {state.source === 'recorded' && (
            <RecordedBanner
              recorded={state.recorded}
              isOwnInput={state.requestedInput.trim() === state.recorded.input.trim()}
              onRetry={retryLive}
            />
          )}
          <ResultsView
            results={state.results}
            depTree={state.source === 'live' ? state.depTree : undefined}
            sourceLabel={
              state.source === 'recorded' ? recordedLabel(state.recorded.recordedAt) : 'Live'
            }
            onRetry={retryLive}
          />
        </div>
      )}
    </div>
  );
}
