/**
 * Compact plain-text output for agents. Pure functions, no I/O.
 */

import type { CheckResult, Successor, Verdict } from 'graveward-core';

export const INSTRUCTION = 'Do not install BLOCK packages; prefer the successor.';

const MAX_EVIDENCE_CHARS = 200;
const MAX_LISTED_ITEMS = 50;

/** Verdicts in the order a reader should see them. */
const VERDICT_ORDER: Verdict[] = [
  'CURSED',
  'PHANTOM',
  'CHANGELING',
  'DECEASED',
  'ZOMBIE',
  'ABANDONED',
  'DORMANT',
  'ALIVE',
  'UNKNOWN',
];

export function formatCheck(results: CheckResult[]): string {
  const lines = results.map((r) => {
    const evidence = truncate(`${r.evidence[0]?.kind ?? 'none'}: ${r.evidence[0]?.detail ?? ''}`);
    return `${r.verdict} ${r.spec.rawSpec} [${r.action}] ${evidence}${successorSuffix(r.successor)}`;
  });
  const blocks = results.filter((r) => r.action === 'BLOCK').length;
  const warns = results.filter((r) => r.action === 'WARN').length;
  const allows = results.length - blocks - warns;

  return [
    ...lines,
    '',
    `Summary: ${blocks} BLOCK, ${warns} WARN, ${allows} ALLOW`,
    `Instruction: ${INSTRUCTION}`,
  ].join('\n');
}

export function formatScan(scanned: string, results: CheckResult[]): string {
  const counts = new Map<Verdict, number>();
  for (const r of results) {
    counts.set(r.verdict, (counts.get(r.verdict) ?? 0) + 1);
  }
  const countLine = VERDICT_ORDER.filter((v) => counts.has(v))
    .map((v) => `${v} ${counts.get(v)}`)
    .join(', ');

  const blocked = results.filter((r) => r.action === 'BLOCK');
  const warned = results.filter((r) => r.action === 'WARN');

  const out = [
    `Scanned ${scanned}: ${results.length} package(s).`,
    `Verdicts: ${countLine || 'none'}`,
    '',
    ...section('BLOCK', blocked),
    ...section('WARN', warned),
  ];
  if (blocked.length === 0 && warned.length === 0) {
    out.push('No BLOCK or WARN items.', '');
  }
  out.push(`Instruction: ${INSTRUCTION}`);
  return out.join('\n');
}

export function formatSuggestion(name: string, successor: Successor | undefined, source: string) {
  if (!successor) {
    return `${name}: no known successor.`;
  }
  const reason = successor.reason ? ` (${successor.reason})` : '';
  return `${name}: successor ${successor.value}${reason}. Source: ${successor.sourceUrl}. Provenance: ${source}.`;
}

function section(title: string, items: CheckResult[]): string[] {
  if (items.length === 0) {
    return [];
  }
  const listed = items.slice(0, MAX_LISTED_ITEMS).map((r) => {
    const evidence = truncate(`${r.evidence[0]?.kind ?? 'none'}: ${r.evidence[0]?.detail ?? ''}`);
    return `  - ${r.verdict} ${r.spec.rawSpec}: ${evidence}${successorSuffix(r.successor)}`;
  });
  const more =
    items.length > MAX_LISTED_ITEMS ? [`  ... and ${items.length - MAX_LISTED_ITEMS} more`] : [];
  return [`${title} (${items.length}):`, ...listed, ...more, ''];
}

function successorSuffix(successor: Successor | undefined): string {
  return successor ? ` | successor: ${successor.value}` : '';
}

function truncate(text: string): string {
  const oneLine = text.replace(/\s+/g, ' ').trim();
  return oneLine.length > MAX_EVIDENCE_CHARS
    ? `${oneLine.slice(0, MAX_EVIDENCE_CHARS - 1)}…`
    : oneLine;
}
