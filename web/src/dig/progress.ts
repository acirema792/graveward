/** Pure progress model for a Dig. `done` never exceeds `total`. */
export type ProgressEvent =
  { type: 'start'; total: number } | { type: 'done' } | { type: 'cancel' };

export interface ProgressState {
  status: 'idle' | 'running' | 'cancelled';
  done: number;
  total: number;
}

export const idleProgress: ProgressState = { status: 'idle', done: 0, total: 0 };

export function progressReducer(state: ProgressState, event: ProgressEvent): ProgressState {
  switch (event.type) {
    case 'start':
      return { status: 'running', done: 0, total: Math.max(0, Math.floor(event.total)) };
    case 'done':
      if (state.status !== 'running') return state;
      return { ...state, done: Math.min(state.done + 1, state.total) };
    case 'cancel':
      return { status: 'cancelled', done: 0, total: 0 };
  }
}

export function progressLabel(p: { done: number; total: number }): string {
  return `Digging… ${p.done} / ${p.total} packages examined`;
}
