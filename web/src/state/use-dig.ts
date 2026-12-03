import { useCallback, useEffect, useReducer, useRef } from 'react';
import { runEngine } from '../engine';
import { DigRefused, runDig, type DigDeps } from '../dig/dig-controller';
import { appReducer, initialState, type AppState, type Action } from './app-state';
import type { Dispatch } from 'react';

const defaultDeps = (): DigDeps => ({
  engine: runEngine,
  fetch: (url, init) => fetch(url, init),
});

export interface UseDig {
  state: AppState;
  dispatch: Dispatch<Action>;
  /** Start a Dig on `input` (defaults to the text currently in the input box). */
  start: (input?: string) => void;
  cancel: () => void;
}

/** One reducer plus the Dig lifecycle: start, real progress, cancel, and failure. */
export function useDig(initialInput = '', deps: DigDeps = defaultDeps()): UseDig {
  const [state, dispatch] = useReducer(appReducer, initialInput, initialState);
  const controller = useRef<AbortController | null>(null);
  const latest = useRef(state);
  latest.current = state;
  const depsRef = useRef(deps);

  const start = useCallback((input?: string) => {
    controller.current?.abort();
    const ctl = new AbortController();
    controller.current = ctl;
    const text = input ?? (latest.current.view === 'input' ? latest.current.input : '');
    if (input !== undefined) dispatch({ type: 'edit', input });
    dispatch({ type: 'dig-start' });
    runDig(
      text,
      depsRef.current,
      {
        onStart: (total) => dispatch({ type: 'dig-total', total }),
        onProgress: () => dispatch({ type: 'dig-progress' }),
      },
      ctl.signal
    ).then(
      (outcome) => {
        if (!ctl.signal.aborted) dispatch({ type: 'dig-done', ...outcome });
      },
      (error: unknown) => {
        if (ctl.signal.aborted) return;
        const message =
          error instanceof DigRefused
            ? error.message
            : `The dig failed unexpectedly (${error instanceof Error ? error.message : 'unknown error'}). Your input is untouched. Try again.`;
        dispatch({ type: 'dig-failed', message });
      }
    );
  }, []);

  const cancel = useCallback(() => {
    controller.current?.abort();
    dispatch({ type: 'cancel' });
  }, []);

  useEffect(() => () => controller.current?.abort(), []);

  return { state, dispatch, start, cancel };
}
