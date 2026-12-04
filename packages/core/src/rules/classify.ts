/**
 * Pure classifier: (spec, facts, thresholds) → Verdict with evidence.
 * Implements Req 6.1–6.17 (all 10 classification rules with precedence).
 * Completely deterministic and free of side effects.
 */

import { Advisory, CheckResult, Evidence, Facts, Spec, Successor, Verdict } from '../types.js';
import { thresholds } from './thresholds.js';
import { detectChangeling, findLookalike } from './changeling.js';
import {
  NO_FIXED_VERSION,
  extractFixedVersion,
  extractSuccessorFromMessage,
  hasCleanVersion,
  lastCleanVersion,
} from './successor.js';

/** `reason` of a successor that is the popular package a look-alike imitates. */
export const IMITATED_REASON = 'imitated package';

export interface ClassifyOptions {
  spec: Spec;
  facts: Facts;
  popular?: Array<{ name: string; weeklyDownloads: number }>;
}

/** A CURSED name that imitates a popular package points at it; the real package is the way out. */
function lookalikeSuccessor(imitated: string | null): Pick<CheckResult, 'successor'> {
  if (!imitated) return {};
  return {
    successor: {
      kind: 'package',
      value: imitated,
      sourceUrl: 'https://registry.npmjs.org/' + imitated,
      reason: IMITATED_REASON,
    },
  };
}

/** Every advisory known for the package: the ones for the queried version plus the package-wide list. */
function allAdvisories(facts: Facts): Advisory[] {
  const byId = new Map(facts.advisories.map((a) => [a.id, a]));
  for (const a of facts.packageAdvisories ?? []) if (!byId.has(a.id)) byId.set(a.id, a);
  return [...byId.values()];
}

/**
 * The version to move to from the queried one: lowest published version above it that is not
 * deprecated and sits in no advisory range. When none exists the evidence says so.
 */
function versionSuccessor(
  facts: Facts,
  cursed = false
): { successor?: Successor; note?: Evidence } {
  const advisories = allAdvisories(facts);
  const successor =
    extractFixedVersion(
      advisories,
      facts.queriedVersion,
      { name: facts.name, version: facts.latestVersion },
      facts.versionCatalog
    ) ??
    // A hijacked package has no clean version above the bad one: step back to the last clean one.
    (cursed
      ? lastCleanVersion(advisories, facts.queriedVersion, facts.versionCatalog, facts.name)
      : undefined);
  if (successor || !facts.versionCatalog?.length) return { successor };
  return {
    note: {
      kind: 'no-fixed-version',
      detail: NO_FIXED_VERSION,
      sourceUrl: 'https://registry.npmjs.org/' + facts.name,
    },
  };
}

/**
 * Classify a package spec into a verdict based on facts.
 * Implements precedence: CURSED > PHANTOM > CHANGELING > DECEASED > ZOMBIE > ABANDONED > DORMANT > ALIVE > UNKNOWN
 */
export function classify(
  spec: Spec,
  facts: Facts,
  popularPackages?: Array<{ name: string; weeklyDownloads: number }>
): Omit<CheckResult, 'spec'> {
  const evidence: Evidence[] = [];
  let verdict: Verdict = 'UNKNOWN';

  // Rule 1: Malicious advisory (CWE-506 or MAL-* id)
  // This must come BEFORE the PHANTOM check because unpublished malicious packages
  // will have registryOk=false but still have OSV advisories (e.g., event-stream@3.3.6)
  const malAdvisory = facts.advisories.find(
    (a) =>
      a.isMalicious ||
      a.id.startsWith('MAL-') ||
      a.aliases?.some((alias) => alias.startsWith('MAL-')) ||
      a.cweIds?.includes('CWE-506')
  );
  if (malAdvisory) {
    verdict = 'CURSED';
    evidence.push({
      kind: 'malicious-advisory',
      detail: `${malAdvisory.id}: ${malAdvisory.sourceUrl}`,
      sourceUrl: malAdvisory.sourceUrl,
    });
    // Point at the imitated package only for an obscure look-alike (the CHANGELING test) or a name
    // with no clean version. A real package that merely resembles a popular one is not sent there.
    const imitated =
      (popularPackages && detectChangeling(facts.name, facts.weeklyDownloads, popularPackages)) ||
      (popularPackages &&
      !hasCleanVersion(allAdvisories(facts), facts.queriedVersion, facts.versionCatalog)
        ? findLookalike(facts.name, popularPackages)
        : null);
    const lookalike = lookalikeSuccessor(imitated);
    const { successor, note } = lookalike.successor ? {} : versionSuccessor(facts, true);
    if (note) evidence.push(note);
    return {
      verdict,
      action: 'BLOCK',
      evidence,
      ...lookalike,
      ...(successor && { successor }),
    };
  }

  // Rule 2: Security-holding package
  if (facts.isSecurityHolding && facts.latestVersion) {
    verdict = 'CURSED';
    evidence.push({
      kind: 'security-holding',
      detail: `Latest version ${facts.latestVersion} matches security-holding pattern`,
      sourceUrl: 'https://registry.npmjs.org/' + facts.name,
    });
    return {
      verdict,
      action: 'BLOCK',
      evidence,
      ...lookalikeSuccessor(popularPackages ? findLookalike(facts.name, popularPackages) : null),
    };
  }

  // Rule 3: Registry 404 (name does not exist)
  if (!facts.registryOk) {
    verdict = 'PHANTOM';
    evidence.push({
      kind: 'not-found',
      detail: `Package not found in npm registry`,
      sourceUrl: 'https://registry.npmjs.org/' + facts.name,
    });
    return { verdict, action: 'BLOCK', evidence };
  }

  // Rule 4: Changeling (look-alike package)
  if (popularPackages && facts.weeklyDownloads !== undefined) {
    const imitated = detectChangeling(facts.name, facts.weeklyDownloads, popularPackages);
    if (imitated) {
      verdict = 'CHANGELING';
      evidence.push({
        kind: 'changeling-pattern',
        detail: `Similar to popular package "${imitated}"`,
        sourceUrl: 'https://registry.npmjs.org/' + imitated,
      });
      return {
        verdict,
        action: 'BLOCK',
        evidence,
        successor: {
          kind: 'package',
          value: imitated,
          sourceUrl: 'https://registry.npmjs.org/' + imitated,
          reason: IMITATED_REASON,
        },
      };
    }
  }

  // Rule 5: Typosquat keyword in deprecation message
  if (
    facts.latestDeprecated?.includes(thresholds.typosquatKeyword) ||
    facts.specVersionDeprecated?.includes(thresholds.typosquatKeyword)
  ) {
    verdict = 'CHANGELING';
    const msg = facts.latestDeprecated || facts.specVersionDeprecated || '';
    evidence.push({
      kind: 'typosquat-deprecation',
      detail: `Deprecation message: "${msg}"`,
      sourceUrl: 'https://registry.npmjs.org/' + facts.name,
    });
    // Try to extract successor from message
    const successor = extractSuccessorFromMessage(msg);
    return {
      verdict,
      action: 'BLOCK',
      evidence,
      ...(successor && { successor }),
    };
  }

  // Rule 5b: a look-alike whose download count could not be fetched. The ratio test cannot run,
  // and "allow" would let an attacker's rate limit (or a CORS-blocked 429) switch the check off,
  // so it is a WARN, below the BLOCK of Rule 4/5 and above every remaining verdict.
  const downloadsError = facts.sourceErrors?.find((e) => e.source === 'npm-downloads');
  const lookalike =
    downloadsError && popularPackages ? findLookalike(facts.name, popularPackages) : null;
  if (downloadsError && lookalike) {
    return {
      verdict: 'CHANGELING',
      action: 'WARN',
      evidence: [
        {
          kind: 'changeling-pattern',
          detail: `1–2 edits from ${lookalike}; download count unavailable (${downloadsError.error})`,
          sourceUrl: 'https://registry.npmjs.org/' + lookalike,
        },
      ],
      successor: {
        kind: 'package',
        value: lookalike,
        sourceUrl: 'https://registry.npmjs.org/' + lookalike,
        reason: IMITATED_REASON,
      },
    };
  }

  // Rule 6: Latest version deprecated
  if (facts.latestDeprecated) {
    verdict = 'DECEASED';
    evidence.push({
      kind: 'deprecated-latest',
      detail: facts.latestDeprecated,
      sourceUrl: 'https://registry.npmjs.org/' + facts.name,
    });
    return {
      verdict,
      action: 'WARN',
      evidence,
      successor: extractSuccessorFromMessage(facts.latestDeprecated),
    };
  }

  // Rule 7: ZOMBIE - spec version deprecated or has advisories (but latest is fine)
  if (facts.specVersionDeprecated || (facts.advisories && facts.advisories.length > 0)) {
    verdict = 'ZOMBIE';
    if (facts.specVersionDeprecated) {
      evidence.push({
        kind: 'deprecated-version',
        detail: facts.specVersionDeprecated,
        sourceUrl: 'https://registry.npmjs.org/' + facts.name,
      });
    }
    if (facts.advisories && facts.advisories.length > 0) {
      for (const advisory of facts.advisories) {
        evidence.push({
          kind: 'advisory',
          detail: `${advisory.id}: ${advisory.sourceUrl}`,
          sourceUrl: advisory.sourceUrl,
        });
      }
    }
    const { successor, note } = versionSuccessor(facts);
    if (note) evidence.push(note);
    return { verdict, action: 'WARN', evidence, successor };
  }

  // Rule 8: ABANDONED - only when repo is archived (per product spec)
  if (facts.repoArchived) {
    verdict = 'ABANDONED';
    evidence.push({
      kind: 'repo-archived',
      detail: 'Source repository is archived',
      sourceUrl: facts.repoUrl ?? 'https://github.com',
    });
    return { verdict, action: 'WARN', evidence };
  }

  // Rule 9: UNKNOWN - a data source failed, so "no negative evidence" cannot be claimed.
  // Sits after every rule that has positive evidence and before DORMANT/ALIVE.
  if (facts.sourceErrors && facts.sourceErrors.length > 0) {
    verdict = 'UNKNOWN';
    for (const err of facts.sourceErrors) {
      evidence.push({
        kind: 'source-error',
        detail: `${err.source}: ${err.error}`,
        sourceUrl: '',
      });
    }
    return { verdict, action: 'ALLOW', evidence };
  }

  // Rule 10: Dormant or ALIVE based on release age (no negative evidence)
  if (facts.lastPublishAt) {
    const publishDate = new Date(facts.lastPublishAt);
    const now = new Date();
    const monthsAgo =
      (now.getFullYear() - publishDate.getFullYear()) * 12 +
      (now.getMonth() - publishDate.getMonth());

    // Rule 10a: DORMANT - no negative evidence AND last release > 24 months
    if (monthsAgo >= thresholds.dormancyMonths) {
      verdict = 'DORMANT';
      evidence.push({
        kind: 'no-recent-activity',
        detail: `No release for ${monthsAgo} months (finished package)`,
        sourceUrl: 'https://registry.npmjs.org/' + facts.name,
      });
      return { verdict, action: 'ALLOW', evidence };
    }
  }

  // Rule 11: ALIVE - maintained, no problems
  verdict = 'ALIVE';
  evidence.push({
    kind: 'maintained',
    detail: 'No negative indicators found',
    sourceUrl: 'https://registry.npmjs.org/' + facts.name,
  });

  return { verdict, action: 'ALLOW', evidence };
}
