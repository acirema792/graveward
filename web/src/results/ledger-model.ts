import type { CheckResult, Verdict } from '../engine';
import { severityRank } from './verdicts';

export type SortKey = 'verdict' | 'name' | 'version' | 'action' | 'evidence' | 'successor';
export type SortDir = 'asc' | 'desc';

export interface LedgerRow {
  /** Unique per result (index + spec), stable across sorting and filtering. */
  id: string;
  result: CheckResult;
  name: string;
  version: string;
  evidence: string;
  successor: string;
}

export const COLUMNS: { key: SortKey; label: string }[] = [
  { key: 'verdict', label: 'Verdict' },
  { key: 'name', label: 'Package' },
  { key: 'version', label: 'Version' },
  { key: 'action', label: 'Action' },
  { key: 'evidence', label: 'Evidence' },
  { key: 'successor', label: 'Resurrection / alternative' },
];

export function toRows(results: CheckResult[]): LedgerRow[] {
  return results.map((result, i) => ({
    id: `${i}:${result.spec.rawSpec}`,
    result,
    name: result.spec.name,
    version: result.spec.range ?? 'latest',
    evidence: result.evidence[0]?.detail ?? '',
    successor: result.successor?.value ?? '',
  }));
}

/**
 * A package name cut where a line may break: after "-", "/" or ".", and before an "@" that is
 * not first. Never inside a word, so "left-pad" can wrap as "left-" / "pad" but not "left-pa" / "d".
 */
export function nameParts(name: string): string[] {
  const parts: string[] = [];
  let start = 0;
  for (let i = 1; i < name.length; i++) {
    if ('-/.'.includes(name[i - 1]) || name[i] === '@') {
      parts.push(name.slice(start, i));
      start = i;
    }
  }
  if (name.length > 0) parts.push(name.slice(start));
  return parts;
}

const ACTION_RANK = { BLOCK: 0, WARN: 1, ALLOW: 2 } as const;

function compare(a: LedgerRow, b: LedgerRow, key: SortKey): number {
  switch (key) {
    case 'verdict':
      return severityRank(a.result.verdict) - severityRank(b.result.verdict);
    case 'action':
      return ACTION_RANK[a.result.action] - ACTION_RANK[b.result.action];
    default:
      return a[key].localeCompare(b[key], 'en', { numeric: true, sensitivity: 'base' });
  }
}

/** A stable sort: a permutation of the rows, ties keep their original order. */
export function sortRows(rows: LedgerRow[], key: SortKey, dir: SortDir): LedgerRow[] {
  const sign = dir === 'asc' ? 1 : -1;
  return rows
    .map((row, i) => ({ row, i }))
    .sort((a, b) => sign * compare(a.row, b.row, key) || a.i - b.i)
    .map((x) => x.row);
}

/** Keep only rows with this verdict; `null` keeps everything. */
export function filterByVerdict(rows: LedgerRow[], verdict: Verdict | null): LedgerRow[] {
  return verdict === null ? rows : rows.filter((r) => r.result.verdict === verdict);
}

export function ariaSort(
  active: SortKey,
  dir: SortDir,
  column: SortKey
): 'ascending' | 'descending' | 'none' {
  if (active !== column) return 'none';
  return dir === 'asc' ? 'ascending' : 'descending';
}
