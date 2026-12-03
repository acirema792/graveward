import type { CheckResult } from '../engine';
import { summarise, verdictOfTheNight } from './summary';
import { VERDICT_ORDER } from './verdicts';

/** Make a value safe inside one Markdown table cell. */
export function cell(value: string): string {
  return value.replace(/\r?\n/g, ' ').replace(/\|/g, '\\|').trim();
}

export interface ExportMeta {
  /** e.g. "Recorded 2026-12-03" or "Live". Honest-UI label, always printed. */
  sourceLabel: string;
}

/** PR-ready report: counts, then one table row per package. */
export function toMarkdown(results: CheckResult[], meta: ExportMeta): string {
  const s = summarise(results);
  const lines: string[] = [];
  lines.push('## Graveward report', '');
  lines.push(`_${meta.sourceLabel}_`, '');
  lines.push(`**${verdictOfTheNight(s)}**`, '');
  lines.push('| Verdict | Count |', '| --- | ---: |');
  for (const v of VERDICT_ORDER) if (s.byVerdict[v] > 0) lines.push(`| ${v} | ${s.byVerdict[v]} |`);
  lines.push(`| **Total** | **${s.total}** |`, '');
  lines.push(
    '| Verdict | Package | Action | Evidence | Successor |',
    '| --- | --- | --- | --- | --- |'
  );
  for (const r of results) {
    const successor = r.successor ? `${r.successor.value} (${r.successor.kind})` : '';
    const evidence = r.evidence[0]?.detail ?? '';
    lines.push(
      `| ${r.verdict} | \`${cell(r.spec.rawSpec)}\` | ${r.action} | ${cell(evidence)} | ${cell(successor)} |`
    );
  }
  lines.push('');
  return lines.join('\n');
}
