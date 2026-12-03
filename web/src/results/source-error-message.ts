import type { CheckResult } from '../engine';

/** Human names for the engine's source identifiers (the prefix of source-error evidence). */
const SOURCE_NAMES: Record<string, string> = {
  'npm-registry': 'The npm registry',
  'npm-downloads': 'npm downloads',
  osv: 'OSV',
  'osv-batch': 'OSV',
  'deps-dev-scorecard': 'deps.dev',
  'deps-dev': 'deps.dev',
  http: 'A data source',
};

export interface SourceFailure {
  source: string;
  /** Packages affected. */
  count: number;
  /** True when the source answered with an HTTP client error (e.g. 404) instead of failing. */
  answered: boolean;
  samples: string[];
}

function sourceErrors(r: CheckResult): { source: string; error: string }[] {
  return r.evidence
    .filter((e) => e.kind === 'source-error')
    .map((e) => {
      const i = e.detail.indexOf(': ');
      return i === -1
        ? { source: 'http', error: e.detail }
        : { source: e.detail.slice(0, i), error: e.detail.slice(i + 2) };
    });
}

/** An HTTP 4xx other than 408/429 means the source answered; it did not fail. */
function isAnswer(error: string): boolean {
  const m = /^HTTP (\d{3})$/.exec(error.trim());
  return !!m && Number(m[1]) >= 400 && Number(m[1]) < 500 && ![408, 429].includes(Number(m[1]));
}

/** Packages whose data source failed to answer (not merely answered "no"). */
export function failedSourceResults(results: CheckResult[]): CheckResult[] {
  return results.filter((r) => {
    if (r.verdict !== 'UNKNOWN') return false;
    const errors = sourceErrors(r);
    return errors.length > 0 && errors.some((e) => !isAnswer(e.error));
  });
}

/** One entry per failing source, with the number of affected packages. */
export function summariseSourceFailures(results: CheckResult[]): SourceFailure[] {
  const bySource = new Map<
    string,
    { names: Set<string>; answered: boolean; errors: Set<string> }
  >();
  for (const r of results) {
    if (r.verdict !== 'UNKNOWN') continue;
    for (const e of sourceErrors(r)) {
      const entry = bySource.get(e.source) ?? {
        names: new Set(),
        answered: true,
        errors: new Set(),
      };
      entry.names.add(r.spec.rawSpec);
      entry.errors.add(e.error);
      if (!isAnswer(e.error)) entry.answered = false;
      bySource.set(e.source, entry);
    }
  }
  return [...bySource.entries()].map(([source, v]) => ({
    source,
    count: v.names.size,
    answered: v.answered,
    samples: [...v.errors].slice(0, 2),
  }));
}

/** "deps.dev did not answer for 3 packages — marked UNKNOWN. Retry" (source and count always present). */
export function sourceErrorMessage(f: SourceFailure): string {
  const name = SOURCE_NAMES[f.source] ?? f.source;
  const pkgs = `${f.count} ${f.count === 1 ? 'package' : 'packages'}`;
  if (f.answered) {
    return `${name} (${f.source}) replied "${f.samples.join('", "')}" for ${pkgs}, so they are marked UNKNOWN. Retry to check again.`;
  }
  return `${name} (${f.source}) did not answer for ${pkgs} — marked UNKNOWN. Retry`;
}
