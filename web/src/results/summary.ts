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
  /** What the blocked rows name to use instead, when every one of them names something. */
  gateNamed: 'versions' | 'alternatives' | null;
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
  const blocked = results.filter((r) => r.action === 'BLOCK');
  const gateNamed =
    blocked.length === 0 || blocked.some((r) => !r.successor)
      ? null
      : blocked.every((r) => r.successor?.kind === 'version')
        ? 'versions'
        : 'alternatives';
  return {
    total: results.length,
    byVerdict,
    block,
    warn,
    fogDensity: fogDensity(results),
    gateNamed,
  };
}

/** Share of packages that are not ALIVE: 0 is a clear night, 1 is pea soup. */
export function fogDensity(results: Pick<CheckResult, 'verdict'>[]): number {
  if (results.length === 0) return 0;
  const alive = results.filter((r) => r.verdict === 'ALIVE').length;
  return 1 - alive / results.length;
}

/**
 * The verdict of the night. The only numbers in the sentence are the BLOCK and WARN counts.
 * When every blocked row names a way out, say so: "0 need resurrection" alone would read as
 * "nothing can be saved".
 */
export function verdictOfTheNight(
  s: Pick<Summary, 'block' | 'warn' | 'total'> & Partial<Pick<Summary, 'gateNamed'>>
): string {
  const named = s.gateNamed
    ? ` — ${s.gateNamed === 'versions' ? 'clean versions' : 'alternatives'} named`
    : '';
  const stop = `${s.block} must be stopped at the gate${named}`;
  const more = s.gateNamed ? ' more' : '';
  const resurrect = `${s.warn}${more} ${s.warn === 1 ? 'needs' : 'need'} resurrection`;
  if (s.total === 0) return `Nothing to examine. ${stop}, ${resurrect}.`;
  if (s.block === 0 && s.warn === 0) return `A quiet night. ${stop}, ${resurrect}.`;
  return `${stop}, ${resurrect}.`;
}
