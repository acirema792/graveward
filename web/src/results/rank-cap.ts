import { severityRank } from './verdicts';
import type { Stone } from './stone-model';

export const SCENE_CAP = 150;

/** Negative when `a` outranks `b`: worse verdict first, then larger blast radius. */
export function compareStones(
  a: Pick<Stone, 'verdict' | 'dependents'>,
  b: Pick<Stone, 'verdict' | 'dependents'>
): number {
  return severityRank(a.verdict) - severityRank(b.verdict) || b.dependents - a.dependents;
}

export interface Capped {
  shown: Stone[];
  /** "+N more in the ledger". */
  overflow: number;
}

/** Keep the `cap` most important stones (stable for ties). */
export function rankCap(stones: Stone[], cap = SCENE_CAP): Capped {
  const ranked = stones
    .map((s, i) => ({ s, i }))
    .sort((a, b) => compareStones(a.s, b.s) || a.i - b.i)
    .map((x) => x.s);
  const shown = ranked.slice(0, Math.max(0, cap));
  return { shown, overflow: stones.length - shown.length };
}
