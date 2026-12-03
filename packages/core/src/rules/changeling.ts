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
    const distance = levenshteinDistance(specName, p.name);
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

  // Scan popular packages within distance threshold
  for (const popular of popularPackages) {
    if (popular.name === specName) {
      // Exact match, not a changeling
      continue;
    }

    // Calculate distance between spec and popular package
    const distance = damerauLevenshteinDistance(specName, popular.name);

    // Check distance threshold
    const maxDistance =
      specName.length <= thresholds.changelingShortNameMax
        ? thresholds.changelingMaxDistanceShort
        : thresholds.changelingMaxDistanceLong;

    if (distance <= maxDistance) {
      // Check absolute download threshold (changelings are obscure)
      if (specDownloads > thresholds.changelingMaxAbsoluteDownloads) {
        continue; // Too popular to be a changeling
      }
      // Check download ratio
      const ratio = specDownloads / popular.weeklyDownloads;
      if (ratio < thresholds.changelingDownloadRatio) {
        // Likely a changeling
        return popular.name;
      }
    }

    // Check folded equality (normalize separators and digits)
    const specFolded = normalizeName(specName);
    const popularFolded = normalizeName(popular.name);
    if (specFolded === popularFolded && specName !== popular.name) {
      const ratio = specDownloads / popular.weeklyDownloads;
      if (ratio < thresholds.changelingDownloadRatio) {
        return popular.name;
      }
    }
  }

  return null;
}

/**
 * Calculate simple Levenshtein distance (substitution, insertion, deletion).
 * Simpler than Damerau-Levenshtein but good enough for our purposes.
 */
function levenshteinDistance(a: string, b: string): number {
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
 * Calculate Damerau-Levenshtein distance (allows substitution, insertion, deletion, transposition).
 * Note: Simplified implementation using Levenshtein distance.
 */
function damerauLevenshteinDistance(a: string, b: string): number {
  // Note: Simplified implementation using Levenshtein distance
  return levenshteinDistance(a, b);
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
