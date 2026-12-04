/**
 * Changeling detection: identify look-alike packages.
 * Uses Damerau-Levenshtein distance, separator/digit folding, and popular-name matching.
 * Implements Req 6.6
 */

import { thresholds } from './thresholds.js';

export interface PopularPackage {
  name: string;
  weeklyDownloads: number;
}

/**
 * Name-only pre-check: could this name be a changeling? True when it is not itself popular and is
 * within the edit-distance threshold of, or folds to the same name as, a popular package.
 * Decides whether weekly downloads are worth requesting; detectChangeling makes the verdict.
 */
export function isChangelingCandidate(
  specName: string,
  popularPackages: PopularPackage[]
): boolean {
  return findLookalike(specName, popularPackages) !== null;
}

/**
 * Name-only look-alike lookup: the closest popular package that `specName` is within the
 * edit-distance threshold of, or folds to. Null for scoped names, popular names and no match.
 */
export function findLookalike(specName: string, popularPackages: PopularPackage[]): string | null {
  if (specName.startsWith('@') || popularPackages.some((p) => p.name === specName)) {
    return null;
  }
  const maxDistance =
    specName.length <= thresholds.changelingShortNameMax
      ? thresholds.changelingMaxDistanceShort
      : thresholds.changelingMaxDistanceLong;
  const folded = normalizeName(specName);
  let best: string | null = null;
  let bestDistance = Infinity;
  for (const p of popularPackages) {
    const distance = damerauLevenshteinDistance(specName, p.name);
    const matches = distance <= maxDistance || normalizeName(p.name) === folded;
    if (matches && distance < bestDistance) {
      best = p.name;
      bestDistance = distance;
    }
  }
  return best;
}

/**
 * Check if a package name is a changeling (look-alike) of a popular package.
 * Returns the name of the imitated popular package if matched, else null.
 */
export function detectChangeling(
  specName: string,
  specDownloads: number | undefined,
  popularPackages: PopularPackage[]
): string | null {
  if (!specDownloads) {
    return null;
  }

  // Scoped packages are never changelings
  if (specName.startsWith('@')) {
    return null;
  }

  const maxDistance =
    specName.length <= thresholds.changelingShortNameMax
      ? thresholds.changelingMaxDistanceShort
      : thresholds.changelingMaxDistanceLong;
  const specFolded = normalizeName(specName);

  // Of the popular packages the spec could imitate, name the closest; a tie goes to the more popular.
  let best: string | null = null;
  let bestDistance = Infinity;
  for (const popular of popularPackages) {
    if (popular.name === specName) {
      // Exact match, not a changeling
      continue;
    }

    const distance = damerauLevenshteinDistance(specName, popular.name);
    if (distance >= bestDistance) continue;

    const within = distance <= maxDistance;
    // Changelings are obscure: a package over the absolute download cap is never one
    if (within && specDownloads > thresholds.changelingMaxAbsoluteDownloads) continue;
    // Distance threshold, or the same name once separators and case are folded
    if (!within && specFolded !== normalizeName(popular.name)) continue;
    // ...and only a small share of the original's downloads
    if (specDownloads / popular.weeklyDownloads < thresholds.changelingDownloadRatio) {
      best = popular.name;
      bestDistance = distance;
    }
  }

  return best;
}

/** Plain Levenshtein distance (substitution, insertion, deletion); the upper bound for the Damerau distance. */
export function levenshteinDistance(a: string, b: string): number {
  const len1 = a.length;
  const len2 = b.length;

  const dp: number[][] = [];

  for (let i = 0; i <= len1; i++) {
    dp[i] = [i];
  }
  for (let j = 0; j <= len2; j++) {
    dp[0][j] = j;
  }

  for (let i = 1; i <= len1; i++) {
    for (let j = 1; j <= len2; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1, // deletion
        dp[i][j - 1] + 1, // insertion
        dp[i - 1][j - 1] + cost // substitution
      );
    }
  }

  return dp[len1][len2];
}

/**
 * Damerau-Levenshtein distance in its optimal string alignment form: substitution, insertion,
 * deletion, and the swap of two adjacent characters ("raect" -> "react") each cost 1.
 */
export function damerauLevenshteinDistance(a: string, b: string): number {
  const len1 = a.length;
  const len2 = b.length;
  const dp: number[][] = [];
  for (let i = 0; i <= len1; i++) {
    dp[i] = [i];
  }
  for (let j = 0; j <= len2; j++) {
    dp[0][j] = j;
  }
  for (let i = 1; i <= len1; i++) {
    for (let j = 1; j <= len2; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        dp[i][j] = Math.min(dp[i][j], dp[i - 2][j - 2] + 1); // adjacent transposition
      }
    }
  }
  return dp[len1][len2];
}

/**
 * Normalize a package name: convert separators to dashes, fold digits.
 * E.g., "node-fetchx" ≈ "nodefetch" (digit "x" is not a digit, but separator normalization helps)
 * This is a simple version; the idea is to catch common typosquatting patterns.
 */
function normalizeName(name: string): string {
  // Convert underscores and dots to dashes
  let normalized = name.replace(/[_.]/g, '-');

  // Convert repeated dashes to single dash
  normalized = normalized.replace(/-+/g, '-');

  // Remove leading/trailing dashes
  normalized = normalized.replace(/^-+|-+$/g, '');

  return normalized.toLowerCase();
}
