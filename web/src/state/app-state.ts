import type { CheckResult, DepTree } from '../engine';
import { shouldOfferRecorded } from '../dig/failure-ratio';
import { idleProgress, progressReducer, type ProgressState } from '../dig/progress';
import type { RecordedResult } from '../results/recorded';

/** Live and recorded results are separate variants: a view never mixes the two. */
export type AppState =
  | { view: 'input'; input: string; error?: string }
  | { view: 'digging'; input: string; progress: ProgressState }
  | { view: 'offer'; input: string; results: CheckResult[]; depTree?: DepTree }
  | {
      view: 'results';
      source: 'live';
      input: string;
      results: CheckResult[];
      depTree?: DepTree;
      /** The user declined the recorded fallback. */
      declinedRecorded: boolean;
    }
  | {
      view: 'results';
      source: 'recorded';
      input: string;
      /** The input the user had typed; the recording may be of a different sample. */
      requestedInput: string;
      recorded: RecordedResult;
      results: CheckResult[];
    };

export type Action =
  | { type: 'edit'; input: string }
  /** A new input arrived from outside (a shared link, back/forward): drop whatever is on screen. */
  | { type: 'load-input'; input: string }
  | { type: 'dig-start' }
  | { type: 'dig-total'; total: number }
  | { type: 'dig-progress' }
  | { type: 'dig-done'; results: CheckResult[]; depTree?: DepTree }
  | { type: 'dig-failed'; message: string }
  | { type: 'cancel' }
  | { type: 'accept-recorded'; recorded: RecordedResult }
  | { type: 'decline-recorded' }
  | { type: 'show-recorded-demo'; recorded: RecordedResult }
  | { type: 'retry-live' }
  | { type: 'reset' };

export function initialState(input = ''): AppState {
  return { view: 'input', input };
}

export function appReducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'edit':
      return state.view === 'input' ? { view: 'input', input: action.input } : state;

    case 'load-input':
      return { view: 'input', input: action.input };

    case 'dig-start':
      if (state.view !== 'input') return state;
      return { view: 'digging', input: state.input, progress: idleProgress };

    case 'dig-total':
      if (state.view !== 'digging') return state;
      return {
        ...state,
        progress: progressReducer(state.progress, { type: 'start', total: action.total }),
      };

    case 'dig-progress':
      if (state.view !== 'digging') return state;
      return { ...state, progress: progressReducer(state.progress, { type: 'done' }) };

    case 'dig-done':
      if (state.view !== 'digging') return state;
      // The fallback offer is decided here, by a pure predicate, never by the view.
      if (shouldOfferRecorded(action.results)) {
        return {
          view: 'offer',
          input: state.input,
          results: action.results,
          depTree: action.depTree,
        };
      }
      return {
        view: 'results',
        source: 'live',
        input: state.input,
        results: action.results,
        depTree: action.depTree,
        declinedRecorded: false,
      };

    case 'dig-failed':
      return state.view === 'digging'
        ? { view: 'input', input: state.input, error: action.message }
        : state;

    case 'cancel':
      // Partial results are discarded: back to the input, text untouched.
      return state.view === 'digging' ? { view: 'input', input: state.input } : state;

    case 'accept-recorded':
      if (state.view !== 'offer') return state;
      return {
        view: 'results',
        source: 'recorded',
        input: action.recorded.input,
        requestedInput: state.input,
        recorded: action.recorded,
        results: action.recorded.results,
      };

    case 'decline-recorded':
      if (state.view !== 'offer') return state;
      return {
        view: 'results',
        source: 'live',
        input: state.input,
        results: state.results,
        depTree: state.depTree,
        declinedRecorded: true,
      };

    case 'show-recorded-demo':
      if (state.view === 'digging') return state;
      return {
        view: 'results',
        source: 'recorded',
        input: action.recorded.input,
        requestedInput: state.input,
        recorded: action.recorded,
        results: action.recorded.results,
      };

    case 'retry-live':
      if (state.view !== 'results' && state.view !== 'offer') return state;
      return {
        view: 'input',
        input:
          state.view === 'results' && state.source === 'recorded'
            ? state.requestedInput
            : state.input,
      };

    case 'reset':
      return state.view === 'digging' ? state : { view: 'input', input: state.input };
  }
}
