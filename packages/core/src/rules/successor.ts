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

interface Fix {
  advisory: Advisory;
  introduced: string;
  fixed: string;
}

/**
 * The smallest fixed version, from the OSV ranges, that is at or above the fix of every advisory
 * containing `version` (introduced <= version < fixed). Within one advisory the lowest containing
 * fix counts. If the suggestion still falls inside another advisory's range, it moves up to that
 * range's fix, so it never lands in a range listed in the evidence. If the version is unknown or
 * no range contains it, the lowest fix above `version` is used. Falls back to `latest`.
 */
export function extractFixedVersion(
  advisories: Advisory[],
  version: string | undefined,
  latest: { name: string; version?: string }
): Successor | undefined {
  const v = version ? valid(version) : null;
  const all: Fix[] = [];
  for (const advisory of advisories) {
    for (const range of advisory.fixedRanges) {
      const fixed = valid(range.fixed);
      if (fixed) {
        all.push({ advisory, introduced: coerce(range.introduced)?.version ?? '0.0.0', fixed });
      }
    }
  }
  const above = v ? all.filter((f) => gt(f.fixed, v)) : all; // fix is above the version in question
  const containing = v ? above.filter((f) => lte(f.introduced, v)) : [];

  let best: Fix | undefined;
  if (containing.length > 0) {
    const perAdvisory = new Map<Advisory, Fix>();
    for (const f of containing) {
      const current = perAdvisory.get(f.advisory);
      if (!current || compare(f.fixed, current.fixed) < 0) perAdvisory.set(f.advisory, f);
    }
    best = [...perAdvisory.values()].reduce((a, b) => (compare(b.fixed, a.fixed) > 0 ? b : a));
  } else if (above.length > 0) {
    best = above.reduce((a, b) => (compare(b.fixed, a.fixed) < 0 ? b : a));
  }
  // Each step strictly raises the version and only fixed values are visited, so this ends.
  while (best) {
    const at = best.fixed;
    const hit = all.find((f) => lte(f.introduced, at) && gt(f.fixed, at));
    if (!hit) break;
    best = hit;
  }

  if (best) {
    return {
      kind: 'version',
      value: best.fixed,
      sourceUrl: best.advisory.sourceUrl,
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
