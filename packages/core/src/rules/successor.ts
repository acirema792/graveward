/**
 * Successor extraction: where to go instead of a flagged package or version.
 * Pure helpers used by classify().
 */

import { Advisory } from '../types.js';
import { coerce, gt, lte, compare, valid } from 'semver';

type Successor = {
  kind: 'package' | 'version';
  value: string;
  sourceUrl: string;
  reason: string;
};

/**
 * Extract a successor package name from a deprecation message.
 * Heuristic: looks for "use X instead".
 */
export function extractSuccessorFromMessage(msg: string): Successor | undefined {
  const useMatch = msg.match(/use\s+(@?[\w\-/]+)\s+instead/i);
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
 * The lowest fixed version, from the OSV ranges, that moves `version` out of the advisories.
 * Only ranges that contain `version` (introduced <= version < fixed) count; if the version is
 * unknown or no range contains it, any fix above `version` counts. Falls back to `latest`.
 */
export function extractFixedVersion(
  advisories: Advisory[],
  version: string | undefined,
  latest: { name: string; version?: string }
): Successor | undefined {
  const v = version ? valid(version) : null;
  const candidates: { fixed: string; sourceUrl: string }[] = [];
  const containing: typeof candidates = [];
  for (const advisory of advisories) {
    for (const range of advisory.fixedRanges) {
      const fixed = valid(range.fixed);
      if (!fixed) continue;
      const entry = { fixed, sourceUrl: advisory.sourceUrl };
      if (v && !gt(fixed, v)) continue; // fix is not above the version in question
      candidates.push(entry);
      const introduced = coerce(range.introduced)?.version ?? '0.0.0';
      if (v && lte(introduced, v)) containing.push(entry);
    }
  }

  const pool = containing.length > 0 ? containing : candidates;
  if (pool.length > 0) {
    const best = pool.reduce((a, b) => (compare(b.fixed, a.fixed) < 0 ? b : a));
    return {
      kind: 'version',
      value: best.fixed,
      sourceUrl: best.sourceUrl,
      reason: 'fixed version from advisory',
    };
  }
  if (latest.version) {
    return {
      kind: 'version',
      value: latest.version,
      sourceUrl: `https://registry.npmjs.org/${latest.name}`,
      reason: 'latest version',
    };
  }
  return undefined;
}
