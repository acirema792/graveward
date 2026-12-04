import type { CheckResult, Verdict } from '../engine';
import { VERDICT_ORDER } from './verdicts';

export interface Summary {
  total: number;
  byVerdict: Record<Verdict, number>;
  /** Packages whose action is BLOCK. */
  block: number;
  /** Packages whose action is WARN. */
  warn: number;
  fogDensity: number;
  /** Blocked rows that name something to use instead (a package or a clean version). */
  named: number;
}

export function summarise(results: CheckResult[]): Summary {
  const byVerdict = Object.fromEntries(VERDICT_ORDER.map((v) => [v, 0])) as Record<Verdict, number>;
  let block = 0;
  let warn = 0;
  for (const r of results) {
    byVerdict[r.verdict] += 1;
    if (r.action === 'BLOCK') block += 1;
    if (r.action === 'WARN') warn += 1;
  }
  const named = results.filter((r) => r.action === 'BLOCK' && r.successor).length;
  return {
    total: results.length,
    byVerdict,
    block,
    warn,
    fogDensity: fogDensity(results),
    named,
  };
}

/** Share of packages that are not ALIVE: 0 is a clear night, 1 is pea soup. */
export function fogDensity(results: Pick<CheckResult, 'verdict'>[]): number {
  if (results.length === 0) return 0;
  const alive = results.filter((r) => r.verdict === 'ALIVE').length;
  return 1 - alive / results.length;
}

/**
 * The verdict of the night. The numbers in the sentence are the BLOCK count, how many of those
 * name an alternative (when any do) and the WARN count. A WARN count of 0 next to blocked rows
 * is not repeated as "0 need resurrection", which reads as "nothing can be saved".
 */
export function verdictOfTheNight(
  s: Pick<Summary, 'block' | 'warn' | 'total'> & Partial<Pick<Summary, 'named'>>
): string {
  const named = s.named ? ` — ${s.named} with an alternative named` : '';
  const stop = `${s.block} must be stopped at the gate${named}`;
  const resurrect = `${s.warn} ${s.warn === 1 ? 'needs' : 'need'} resurrection`;
  if (s.total === 0) return `Nothing to examine. ${stop}, ${resurrect}.`;
  if (s.block === 0 && s.warn === 0) return `A quiet night. ${stop}, ${resurrect}.`;
  if (s.warn === 0) return `${stop}, and nothing else needs resurrection.`;
  return `${stop}, ${resurrect}.`;
}
