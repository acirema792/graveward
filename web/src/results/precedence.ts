import { thresholds, type Action, type Verdict, type Facts } from '../engine';

export interface PrecedenceRule {
  id: string;
  verdict: Verdict;
  action: Action;
  /** In plain words, what makes this rule fire. */
  when: string;
  /** Facts that make this rule (and, if it is the earliest one, only this rule) fire. Used to test the table. */
  trigger: (f: Facts) => Facts;
}

/**
 * The order in which the engine's classify() tries its rules: the first rule that matches wins.
 * This table is checked against the real classify() by the test suite, so it cannot drift.
 */
export const PRECEDENCE: PrecedenceRule[] = [
  {
    id: 'malicious',
    verdict: 'CURSED',
    action: 'BLOCK',
    when: 'An OSV advisory for this version is malware (MAL-* id or alias, or CWE-506).',
    trigger: (f) => ({
      ...f,
      advisories: [
        ...f.advisories,
        {
          id: 'MAL-0000-1',
          aliases: [],
          cweIds: [],
          isMalicious: true,
          fixedRanges: [],
          sourceUrl: 'https://osv.dev/vulnerability/MAL-0000-1',
        },
      ],
    }),
  },
  {
    id: 'security-holding',
    verdict: 'CURSED',
    action: 'BLOCK',
    when: 'npm replaced the package with a security holding package (a 0.0.x-security release).',
    trigger: (f) => ({ ...f, isSecurityHolding: true, latestVersion: '0.0.1-security' }),
  },
  {
    id: 'missing',
    verdict: 'PHANTOM',
    action: 'BLOCK',
    when: 'The name does not exist in the npm registry (HTTP 404). Likely hallucinated; anyone can register it.',
    trigger: (f) => ({ ...f, registryOk: false }),
  },
  {
    id: 'lookalike',
    verdict: 'CHANGELING',
    action: 'BLOCK',
    when: 'The name is within a small edit distance of a popular package and is obscure by comparison.',
    trigger: (f) => ({ ...f, name: 'expresss', weeklyDownloads: 12 }),
  },
  {
    id: 'typosquat-notice',
    verdict: 'CHANGELING',
    action: 'BLOCK',
    when: `The deprecation message contains "${thresholds.typosquatKeyword}".`,
    trigger: (f) => ({
      ...f,
      specVersionDeprecated: `${thresholds.typosquatKeyword} of another package`,
    }),
  },
  {
    id: 'lookalike-no-downloads',
    verdict: 'CHANGELING',
    action: 'WARN',
    when: 'The name is a look-alike of a popular package, but the npm download count could not be fetched, so the obscurity test cannot run. Warned, not blocked, and not waved through.',
    trigger: (f) => ({
      ...f,
      name: 'expresss',
      weeklyDownloads: undefined,
      sourceErrors: [...f.sourceErrors, { source: 'npm-downloads', error: 'timeout' }],
    }),
  },
  {
    id: 'deceased',
    verdict: 'DECEASED',
    action: 'WARN',
    when: 'The latest version is deprecated by its author.',
    trigger: (f) => ({ ...f, latestDeprecated: 'no longer maintained' }),
  },
  {
    id: 'zombie',
    verdict: 'ZOMBIE',
    action: 'WARN',
    when: 'The package lives, but this version is deprecated or has known vulnerabilities (with the fixed version when one exists).',
    trigger: (f) => ({
      ...f,
      advisories: [
        ...f.advisories,
        {
          id: 'GHSA-0000-0000-0000',
          aliases: [],
          cweIds: [],
          isMalicious: false,
          fixedRanges: [{ introduced: '0', fixed: '9.9.9' }],
          sourceUrl: 'https://osv.dev/vulnerability/GHSA-0000-0000-0000',
        },
      ],
    }),
  },
  {
    id: 'abandoned',
    verdict: 'ABANDONED',
    action: 'WARN',
    when: 'The source repository is archived (deps.dev Scorecard, Maintained check).',
    trigger: (f) => ({ ...f, repoArchived: true }),
  },
  {
    id: 'unknown',
    verdict: 'UNKNOWN',
    action: 'ALLOW',
    when: 'The package exists and none of the rules above matched, but a data source (for example OSV) failed to answer. “No negative evidence” cannot be claimed without that answer, so the package is not called DORMANT or ALIVE. The error is the evidence.',
    trigger: (f) => ({
      ...f,
      sourceErrors: [...f.sourceErrors, { source: 'osv', error: 'timeout' }],
    }),
  },
  {
    id: 'dormant',
    verdict: 'DORMANT',
    action: 'ALLOW',
    when: `Every data source answered, nothing above matched, and the last release was ${thresholds.dormancyMonths} or more months ago. Finished packages are never accused.`,
    trigger: (f) => ({ ...f, lastPublishAt: '2010-01-01T00:00:00.000Z' }),
  },
  {
    id: 'alive',
    verdict: 'ALIVE',
    action: 'ALLOW',
    when: 'Every data source answered and nothing above matched: maintained, no known problems.',
    trigger: (f) => f,
  },
];

export interface ThresholdDoc {
  label: string;
  note: string;
}

/** One entry per key of the engine's `thresholds`; the test suite fails if a key is undocumented. */
export const THRESHOLD_DOCS: Record<keyof typeof thresholds, ThresholdDoc> = {
  changelingMaxDistanceShort: {
    label: 'Look-alike distance, short names',
    note: 'Largest edit distance that still counts as a look-alike for names up to the short-name limit.',
  },
  changelingMaxDistanceLong: {
    label: 'Look-alike distance, long names',
    note: 'Largest edit distance for longer names.',
  },
  changelingShortNameMax: {
    label: 'Short-name limit (characters)',
    note: 'Names this long or shorter use the short distance.',
  },
  changelingDownloadRatio: {
    label: 'Look-alike download ratio',
    note: 'A look-alike must have fewer weekly downloads than this share of the package it resembles.',
  },
  changelingMaxAbsoluteDownloads: {
    label: 'Look-alike download ceiling (weekly)',
    note: 'Changelings are obscure: above this many weekly downloads a name is not accused.',
  },
  dormancyMonths: {
    label: 'Dormant after (months)',
    note: 'No release for this long, without negative evidence, reads DORMANT.',
  },
  abandonedMonths: {
    label: 'Abandoned after (months)',
    note: 'Defined by the engine but not yet used by classify(): ABANDONED currently fires only when the repository is archived.',
  },
  securityHoldingPattern: {
    label: 'Security holding version pattern',
    note: 'Version string npm uses when it replaces a malicious package.',
  },
  typosquatKeyword: {
    label: 'Typosquat keyword',
    note: 'Word in a deprecation message that marks a package as a typosquat.',
  },
};

export function formatThreshold(value: unknown): string {
  return String(value);
}
