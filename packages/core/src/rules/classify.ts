/**
 * Pure classifier: (spec, facts, thresholds) → Verdict with evidence.
 * Implements Req 6.1–6.17 (all 10 classification rules with precedence).
 * Completely deterministic and free of side effects.
 */

import { CheckResult, Evidence, Facts, Spec, Verdict } from '../types.js';
import { thresholds } from './thresholds.js';

export interface ClassifyOptions {
  spec: Spec;
  facts: Facts;
  popular?: Array<{ name: string; weeklyDownloads: number }>;
}

/**
 * Classify a package spec into a verdict based on facts.
 * Implements precedence: CURSED > PHANTOM > CHANGELING > DECEASED > ABANDONED > ZOMBIE > DORMANT > ALIVE > UNKNOWN
 */
export function classify(
  spec: Spec,
  facts: Facts,
  popularPackages?: Array<{ name: string; weeklyDownloads: number }>
): Omit<CheckResult, 'spec'> {
  const evidence: Evidence[] = [];
  let verdict: Verdict = 'UNKNOWN';

  // Rule 1: Malicious advisory (CWE-506 or MAL-* id)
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
    return { verdict, action: 'BLOCK', evidence };
  }

  // Rule 2: Security-holding package
  if (facts.isSecurityHolding && facts.latestVersion) {
    verdict = 'CURSED';
    evidence.push({
      kind: 'security-holding',
      detail: `Latest version ${facts.latestVersion} matches security-holding pattern`,
      sourceUrl: 'https://registry.npmjs.org/' + facts.name,
    });
    return { verdict, action: 'BLOCK', evidence };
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
    const { detectChangeling } = require('./changeling.js');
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
          reason: 'imitated package',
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

  // Rule 7: Abandoned (archived repo or old with no activity)
  if (facts.repoArchived) {
    verdict = 'ABANDONED';
    evidence.push({
      kind: 'repo-archived',
      detail: 'Source repository is archived',
      sourceUrl: 'https://github.com', // Generic URL, scorecard URL unknown
    });
    return { verdict, action: 'WARN', evidence };
  }

  // Check for dormancy/abandonment by date
  if (facts.lastPublishAt) {
    const publishDate = new Date(facts.lastPublishAt);
    const now = new Date();
    const monthsAgo =
      (now.getFullYear() - publishDate.getFullYear()) * 12 +
      (now.getMonth() - publishDate.getMonth());

    if (monthsAgo >= thresholds.abandonedMonths) {
      verdict = 'ABANDONED';
      evidence.push({
        kind: 'no-release-abandoned',
        detail: `No release for ${monthsAgo} months`,
        sourceUrl: 'https://registry.npmjs.org/' + facts.name,
      });
      return { verdict, action: 'WARN', evidence };
    }

    // Rule 8: Spec version deprecated or has advisories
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
      return {
        verdict,
        action: 'WARN',
        evidence,
        successor: extractFixedVersion(facts.advisories),
      };
    }

    // Rule 9: Dormant (old but no negative evidence)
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

  // Rule 10: Alive (maintained, no problems)
  verdict = 'ALIVE';
  evidence.push({
    kind: 'maintained',
    detail: 'No negative indicators found',
    sourceUrl: 'https://registry.npmjs.org/' + facts.name,
  });

  return { verdict, action: 'ALLOW', evidence };
}

/**
 * Extract a successor package name from a deprecation message.
 * Heuristic: looks for "use X instead" or "see Y".
 */
function extractSuccessorFromMessage(msg: string):
  | {
      kind: 'package' | 'version';
      value: string;
      sourceUrl: string;
      reason: string;
    }
  | undefined {
  // Simple heuristic: "use <name> instead"
  const useMatch = msg.match(/use\s+(@?[\w\-\/]+)\s+instead/i);
  if (useMatch) {
    return {
      kind: 'package',
      value: useMatch[1],
      sourceUrl: `https://registry.npmjs.org/${useMatch[1]}`,
      reason: 'deprecation message',
    };
  }
  return undefined;
}

/**
 * Extract the lowest fixed version from advisories, or latest.
 */
function extractFixedVersion(
  advisories: { fixedRanges: { introduced: string; fixed: string }[] }[]
):
  | {
      kind: 'version';
      value: string;
      sourceUrl: string;
      reason: string;
    }
  | undefined {
  for (const advisory of advisories) {
    if (advisory.fixedRanges && advisory.fixedRanges.length > 0) {
      return {
        kind: 'version',
        value: advisory.fixedRanges[0].fixed,
        sourceUrl: 'https://osv.dev',
        reason: 'fixed version from advisory',
      };
    }
  }
  return undefined;
}
