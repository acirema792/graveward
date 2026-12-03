/**
 * Facts gathering module.
 * Takes a Spec and DataSource, returns Facts with resolved version, deprecation status,
 * advisories, downloads, repo status, etc.
 * Implements Req 6.2 (facts gathering), Req 6.3 (data sources), Req 6.4 (resilience)
 */

import { Spec, Facts } from './types.js';
import { DataSource, SourceError } from './sources/datasource.js';
import { maxSatisfying, valid } from 'semver';
import { fetchAdvisories, fetchPackageAdvisories } from './osv.js';
import { isChangelingCandidate, type PopularPackage } from './rules/changeling.js';

/**
 * Gather all facts for a package spec.
 *
 * The registry answer comes first: a 404 means the name does not exist (PHANTOM), and no other
 * source has anything to say about it, so their failures are not recorded. OSV is only consulted
 * for an exact version, to keep "known malicious" ahead of "nonexistent".
 *
 * Weekly downloads are only requested for changeling candidates (see isChangelingCandidate), so
 * the downloads API is not hit for ordinary packages. Without a popular list nothing is a candidate.
 */
export async function gatherFacts(
  spec: Spec,
  dataSource: DataSource,
  popularPackages: PopularPackage[] = []
): Promise<Facts> {
  const facts: Facts = {
    name: spec.name,
    registryOk: true,
    isSecurityHolding: false,
    advisories: [],
    sourceErrors: [],
  };
  const exactVersion = valid(spec.range ?? '') ?? undefined;

  // Step 1: registry metadata decides existence
  const registryResult = await dataSource.npmRegistryMetadata(spec.name);
  if (registryResult === 'NOT_FOUND') {
    facts.registryOk = false;
    if (exactVersion) {
      facts.queriedVersion = exactVersion;
      facts.advisories = (await fetchAdvisories(spec.name, exactVersion, dataSource)).advisories;
    }
    return facts;
  }

  // any: the npm packument is untyped JSON and only a few fields are read
  let registry: any = null;
  if (isSourceError(registryResult)) {
    facts.sourceErrors.push({ source: 'npm-registry', error: registryResult.error });
  } else {
    registry = registryResult;
  }

  // Step 2: latest version, its deprecation and publish time
  if (registry) {
    const latestVersion: string | undefined = registry['dist-tags']?.latest;
    facts.latestVersion = latestVersion;
    if (latestVersion) {
      facts.latestDeprecated = registry.versions?.[latestVersion]?.deprecated || undefined;
      facts.lastPublishAt = registry.time?.[latestVersion] ?? registry.time?.created;
    } else {
      facts.lastPublishAt = registry.time?.created;
    }
    facts.timeCreated = registry.time?.created;
    facts.versionCatalog = Object.entries(registry.versions ?? {}).map(([version, v]) => ({
      version,
      // any: a packument version entry is untyped JSON; only `deprecated` is read
      deprecated: Boolean((v as any)?.deprecated),
    }));

    // Step 3: resolve the requested version and check its deprecation
    const tagged = spec.range ? registry['dist-tags']?.[spec.range] : undefined;
    facts.specVersion =
      tagged ??
      (!spec.range || spec.range === '*'
        ? latestVersion
        : resolveSpecVersion(spec.range, Object.keys(registry.versions || {})));
    if (facts.specVersion) {
      facts.specVersionDeprecated = registry.versions?.[facts.specVersion]?.deprecated || undefined;
    }
  }
  facts.isSecurityHolding = isSecurityHoldingVersion(facts.latestVersion);

  // Step 4: weekly downloads, needed only by the CHANGELING rule
  if (isChangelingCandidate(spec.name, popularPackages)) {
    const downloads = await dataSource.npmWeeklyDownloads(spec.name);
    if (isSourceError(downloads)) {
      facts.sourceErrors.push({ source: 'npm-downloads', error: downloads.error });
    } else {
      facts.weeklyDownloads = downloads.downloads;
    }
  }

  // Step 5: OSV for the exact requested version. An exact version that is not on the registry
  // (unpublished, e.g. coa@2.0.3) is still queried verbatim.
  const versionToQuery = exactVersion ?? facts.specVersion ?? facts.latestVersion;
  if (versionToQuery) {
    facts.queriedVersion = versionToQuery;
    const lookup = await fetchAdvisories(spec.name, versionToQuery, dataSource);
    facts.advisories = lookup.advisories;
    facts.sourceErrors.push(...lookup.sourceErrors);

    // A version successor must avoid every advisory range of the package, not only the ones that
    // hit the queried version, so ask OSV for all of them. If that lookup fails the advisories for
    // the queried version are all there is; the verdict does not depend on it, so it is not an error.
    if (registry && (facts.advisories.length > 0 || facts.specVersionDeprecated)) {
      facts.packageAdvisories = (await fetchPackageAdvisories(spec.name, dataSource)).advisories;
    }
  }

  // Step 6: archived source repo (Scorecard "Maintained" check)
  const repoUrl = registry ? extractRepoUrl(registry) : undefined;
  if (repoUrl) {
    facts.repoUrl = repoUrl;
    const scorecard = await dataSource.depsDevProjectScorecard(repoUrl);
    if (isSourceError(scorecard)) {
      facts.sourceErrors.push({ source: 'deps-dev-scorecard', error: scorecard.error });
    } else if (scorecard !== 'NOT_FOUND') {
      // 404: deps.dev does not know the repo, so there is no scorecard and repoArchived stays unknown
      facts.repoArchived =
        Array.isArray(scorecard.checks) &&
        scorecard.checks.some(
          (c) => c.name === 'Maintained' && c.reason?.toLowerCase().includes('archived')
        );
    }
  }

  return facts;
}

/**
 * Resolve the spec version from range.
 * If no range, returns latest.
 * If range, returns max satisfying version.
 */
export function resolveSpecVersion(
  range: string | undefined,
  availableVersions: string[]
): string | undefined {
  if (!range || range === '*') {
    // Return latest (last in array since npm sorts by publish date)
    return availableVersions[availableVersions.length - 1];
  }

  // Use semver to find max satisfying version
  // Convert range to valid semver format
  const version = maxSatisfying(availableVersions, range);
  return version || undefined;
}

/**
 * Extract repository URL from npm registry metadata.
 */
// any: the npm packument is untyped JSON and only a few fields are read
export function extractRepoUrl(registry: any): string | undefined {
  const repo = registry?.repository;
  const raw: unknown = typeof repo === 'string' ? repo : repo?.url;
  if (typeof raw !== 'string') {
    return undefined;
  }
  // Accepts git+https://, git+ssh://git@, git://, https://, git@github.com:o/r and github:o/r
  const match = raw.match(
    /(?:github\.com[:/]+|^github:)([^/\s:]+)\/([^/\s#?]+?)(?:\.git)?(?:[/#?].*)?$/
  );
  return match ? `https://github.com/${match[1]}/${match[2]}` : undefined;
}

/**
 * Check if a version is a security-holding package (0.0.1-security or similar).
 */
export function isSecurityHoldingVersion(version?: string): boolean {
  if (!version) {
    return false;
  }
  return version.startsWith('0.0.1-security') || version.includes('-security');
}

/**
 * Helper to check if result is a SourceError.
 */
function isSourceError<T>(result: T | SourceError): result is SourceError {
  return (result as SourceError).kind === 'source-error';
}
