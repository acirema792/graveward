/**
 * Pure classifier: (spec, facts, thresholds) → Verdict with evidence.
 * Implements Req 6.1–6.17 (all 10 classification rules with precedence).
 * Completely deterministic and free of side effects.
 */

import { CheckResult, Evidence, Facts, Spec, Verdict } from '../types.js';
import { thresholds } from './thresholds.js';
import { detectChangeling } from './changeling.js';

export interface ClassifyOptions {
  spec: Spec;
  facts: Facts;
  popular?: Array<{ name: string; weeklyDownloads: number }>;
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
    return {
      verdict,
      action: 'WARN',
      evidence,
      successor: extractFixedVersion(facts.advisories, facts.latestVersion),
    };
  }

  // Rule 8: ABANDONED - only when repo is archived (per product spec)
  if (facts.repoArchived) {
    verdict = 'ABANDONED';
    evidence.push({
      kind: 'repo-archived',
      detail: 'Source repository is archived',
      sourceUrl: 'https://github.com', // Generic URL, scorecard URL unknown
    });
    return { verdict, action: 'WARN', evidence };
  }

  // Rule 9: Dormant or ALIVE based on release age (no negative evidence)
  if (facts.lastPublishAt) {
    const publishDate = new Date(facts.lastPublishAt);
    const now = new Date();
    const monthsAgo =
      (now.getFullYear() - publishDate.getFullYear()) * 12 +
      (now.getMonth() - publishDate.getMonth());

    // Rule 9a: DORMANT - no negative evidence AND last release > 24 months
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

  // Rule 10: UNKNOWN - data source failed (e.g., OSV query failed for ALIVE package)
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

  // Rule 11: ALIVE - maintained, no problems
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
 * For ZOMBIE verdicts, we want to suggest the minimum version that fixes the issue.
 */
function extractFixedVersion(
  advisories: { fixedRanges: { introduced: string; fixed: string }[] }[],
  latestVersion?: string
):
  | {
      kind: 'version';
      value: string;
      sourceUrl: string;
      reason: string;
    }
  | undefined {
  // Collect all fixed versions from advisories
  const fixedVersions: string[] = [];
  for (const advisory of advisories) {
    if (advisory.fixedRanges && advisory.fixedRanges.length > 0) {
      for (const range of advisory.fixedRanges) {
        if (range.fixed) {
          fixedVersions.push(range.fixed);
        }
      }
    }
  }

  // If no fixed ranges, use latest
  if (fixedVersions.length === 0 && latestVersion) {
    return {
      kind: 'version',
      value: latestVersion,
      sourceUrl: 'https://registry.npmjs.org/' + latestVersion,
      reason: 'latest version',
    };
  }

  // Sort by semver and return lowest fixed version
  if (fixedVersions.length > 0) {
    // Simple semver sort (numeric comparison of major.minor.patch)
    fixedVersions.sort((a, b) => {
      const aParts = a.split('.').map(Number);
      const bParts = b.split('.').map(Number);
      for (let i = 0; i < Math.max(aParts.length, bParts.length); i++) {
        const aNum = aParts[i] || 0;
        const bNum = bParts[i] || 0;
        if (aNum !== bNum) {
          return aNum - bNum;
        }
      }
      return 0;
    });

    return {
      kind: 'version',
      value: fixedVersions[0],
      sourceUrl: 'https://registry.npmjs.org/' + fixedVersions[0],
      reason: 'fixed version from advisory',
    };
  }

  return undefined;
}
