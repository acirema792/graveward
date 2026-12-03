/**
 * Successor extraction: where to go instead of a flagged package or version.
 * Pure helpers used by classify().
 */

import { Advisory } from '../types.js';
import { coerce, gt, lt, lte, gte, compare, rcompare, valid, prerelease } from 'semver';
import { thresholds } from './thresholds.js';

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

/** One entry of the packument's version list. */
export interface VersionInfo {
  version: string;
  deprecated: boolean;
}

/** Why no version could be suggested; shown as evidence. */
export const NO_FIXED_VERSION = 'no fixed version known; consider replacing';

function lowerBound(introduced: string): string {
  return valid(introduced) ?? coerce(introduced)?.version ?? '0.0.0';
}

/**
 * True when `version` is inside any affected range of the advisory, or is listed by name.
 * A range with a fix ends before it, one with last_affected ends at it (inclusive), and one with
 * neither is open: every version from `introduced` on is affected. Advisories built without
 * affectedRanges fall back to their fixedRanges.
 */
export function isAffectedBy(advisory: Advisory, version: string): boolean {
  if (advisory.affectedVersions?.includes(version)) return true;
  const ranges = advisory.affectedRanges ?? advisory.fixedRanges;
  return ranges.some((r) => {
    if (!gte(version, lowerBound(r.introduced))) return false;
    const fixed = 'fixed' in r && r.fixed !== undefined ? valid(r.fixed) : null;
    if (fixed) return lt(version, fixed);
    const last = 'lastAffected' in r && r.lastAffected ? valid(r.lastAffected) : null;
    return last ? lte(version, last) : true;
  });
}

/**
 * The lowest published version above `version` that is not deprecated and inside no advisory
 * range. Prereleases are only offered to a prerelease. Undefined when nothing qualifies.
 */
function nearestCleanVersion(
  advisories: Advisory[],
  version: string,
  catalog: VersionInfo[]
): string | undefined {
  const stable = prerelease(version) === null;
  const candidates = catalog
    .filter((c) => !c.deprecated && valid(c.version) && gt(c.version, version))
    .filter((c) => !stable || prerelease(c.version) === null)
    .filter((c) => !advisories.some((a) => isAffectedBy(a, c.version)))
    .map((c) => c.version);
  return candidates.sort(compare)[0];
}

/** Published, not deprecated, not a security-holding placeholder, outside every advisory range. */
function isClean(c: VersionInfo, advisories: Advisory[]): boolean {
  return (
    !c.deprecated &&
    valid(c.version) !== null &&
    !thresholds.securityHoldingPattern.test(c.version) &&
    !advisories.some((a) => isAffectedBy(a, c.version))
  );
}

/** True when the catalog holds a clean version other than `queried` (which is the one flagged). */
export function hasCleanVersion(
  advisories: Advisory[],
  queried: string | undefined,
  catalog: VersionInfo[] | undefined
): boolean {
  return (catalog ?? []).some((c) => c.version !== queried && isClean(c, advisories));
}

/**
 * The highest clean version below `version`, for a package whose later versions are all flagged
 * (a hijacked package). Prereleases are only offered to a prerelease. Undefined when none qualifies.
 */
export function lastCleanVersion(
  advisories: Advisory[],
  version: string | undefined,
  catalog: VersionInfo[] | undefined,
  name: string
): Successor | undefined {
  const v = version ? valid(version) : null;
  if (!v || !catalog) return undefined;
  const stable = prerelease(v) === null;
  const below = catalog
    .filter((c) => isClean(c, advisories) && lt(c.version, v))
    .filter((c) => !stable || prerelease(c.version) === null)
    .map((c) => c.version)
    .sort(rcompare)[0];
  return below
    ? {
        kind: 'version',
        value: below,
        sourceUrl: `https://registry.npmjs.org/${name}`,
        reason: 'last clean version',
      }
    : undefined;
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
  latest: { name: string; version?: string },
  catalog?: VersionInfo[]
): Successor | undefined {
  const v = version ? valid(version) : null;
  if (v && catalog && catalog.length > 0) {
    const clean = nearestCleanVersion(advisories, v, catalog);
    if (!clean) return undefined;
    // Credit the advisory that hits the queried version and has the highest fix at or below the pick
    const hits = advisories.filter((a) => isAffectedBy(a, v));
    const fixOf = (a: Advisory) =>
      a.fixedRanges.map((r) => valid(r.fixed)).filter((f): f is string => !!f && lte(f, clean));
    const credited = hits
      .filter((a) => fixOf(a).length > 0)
      .sort((a, b) => compare(fixOf(b).sort(compare).pop()!, fixOf(a).sort(compare).pop()!))[0];
    const source = credited ?? hits[0];
    return {
      kind: 'version',
      value: clean,
      sourceUrl: source?.sourceUrl ?? `https://registry.npmjs.org/${latest.name}`,
      reason: credited
        ? 'fixed version from advisory'
        : source
          ? 'nearest clean version'
          : 'nearest non-deprecated version',
    };
  }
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
  if (latest.version && valid(latest.version) && (!v || gt(latest.version, v))) {
    return {
      kind: 'version',
      value: latest.version,
      sourceUrl: `https://registry.npmjs.org/${latest.name}`,
      reason: 'latest version',
    };
  }
  return undefined;
}
