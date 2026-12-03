/**
 * Facts gathering module.
 * Takes a Spec and DataSource, returns Facts with resolved version, deprecation status,
 * advisories, downloads, repo status, etc.
 * Implements Req 6.2 (facts gathering), Req 6.3 (data sources), Req 6.4 (resilience)
 */

import { Spec, Facts, Advisory, SourceError } from './types.js';
import { DataSource } from './sources/datasource.js';
import { maxSatisfying } from 'semver';

/**
 * Gather all facts for a package spec.
 */
export async function gatherFacts(spec: Spec, dataSource: DataSource): Promise<Facts> {
  const facts: Facts = {
    name: spec.name,
    registryOk: true,
    isSecurityHolding: false,
    advisories: [],
    sourceErrors: [],
  };

  // Step 1: Get registry metadata to check existence and get versions
  const registryResult = await dataSource.npmRegistryMetadata(spec.name);

  if (registryResult === 'NOT_FOUND') {
    facts.registryOk = false;
    return facts;
  }

  if (isSourceError(registryResult)) {
    facts.sourceErrors.push({
      source: 'npm-registry',
      error: registryResult.error,
    });
    facts.registryOk = false;
    return facts;
  }

  const registry = registryResult as any;

  // Step 2: Get latest version and check if deprecated
  const latestVersion = registry['dist-tags']?.latest;
  facts.latestVersion = latestVersion;

  if (latestVersion && registry.versions) {
    const latestVerInfo = registry.versions[latestVersion];
    if (latestVerInfo?.deprecated) {
      facts.latestDeprecated = latestVerInfo.deprecated;
    }
  }

  // Step 3: Resolve spec version
  const versionsInRegistry = Object.keys(registry.versions || {});
  facts.specVersion = resolveSpecVersion(spec.range, versionsInRegistry);

  // Step 4: Check if spec version is deprecated
  if (facts.specVersion && registry.versions) {
    const specVerInfo = registry.versions[facts.specVersion];
    if (specVerInfo?.deprecated) {
      facts.specVersionDeprecated = specVerInfo.deprecated;
    }
  }

  // Step 5: Check for security-holding version (0.0.1-security or similar)
  facts.isSecurityHolding = isSecurityHoldingVersion(latestVersion);

  // Step 6: Get weekly downloads
  const downloadsResult = await dataSource.npmWeeklyDownloads(spec.name);
  if (isSourceError(downloadsResult)) {
    facts.sourceErrors.push({
      source: 'npm-downloads',
      error: downloadsResult.error,
    });
  } else {
    facts.weeklyDownloads = downloadsResult.downloads;
  }

  // Step 7: Get deps.dev version details for advisory info
  if (latestVersion) {
    const versionDetail = await dataSource.depsDevVersionDetail(spec.name, latestVersion);
    if (isSourceError(versionDetail)) {
      facts.sourceErrors.push({
        source: 'deps-dev-version',
        error: versionDetail.error,
      });
    } else {
      // Use time.created from npm registry as fallback
      facts.lastPublishAt = registry.time?.created;
    }
  }

  // Step 8: Fetch OSV advisories
  const advisoryResults = await fetchAdvisories(spec.name, spec.range, dataSource);
  facts.advisories = advisoryResults.advisories;
  facts.sourceErrors.push(...advisoryResults.sourceErrors);

  // Step 9: Check repo archived status if we can find the repo
  const repoUrl = extractRepoUrl(registry);
  if (repoUrl) {
    const scorecardResult = await dataSource.depsDevProjectScorecard(repoUrl);
    if (isSourceError(scorecardResult)) {
      facts.sourceErrors.push({
        source: 'deps-dev-scorecard',
        error: scorecardResult.error,
      });
    } else {
      // Check if repo is archived (Scorecard Maintained check)
      facts.repoArchived = Array.isArray(scorecardResult.checks) && 
        scorecardResult.checks.some((c: any) => c.name === 'Maintained' && c.reason?.toLowerCase().includes('archived'));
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
export function extractRepoUrl(registry: any): string | undefined {
  if (!registry.repository) {
    return undefined;
  }

  let repoUrl: string | undefined;

  if (typeof registry.repository === 'string') {
    repoUrl = registry.repository;
  } else if (registry.repository?.url) {
    repoUrl = registry.repository.url;
  }

  if (!repoUrl) {
    return undefined;
  }

  // Clean up git+https:// or git:// prefixes
  repoUrl = repoUrl.replace(/^git\+/, '');
  repoUrl = repoUrl.replace(/^git:/, 'https:');

  // Convert github.com/user/repo.git to github.com/user/repo
  repoUrl = repoUrl.replace(/\.git$/, '');

  // Check if it's a GitHub URL
  if (repoUrl.includes('github.com')) {
    return repoUrl;
  }

  return undefined;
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
 * Fetch OSV advisories for a package.
 */
async function fetchAdvisories(
  name: string,
  range: string | undefined,
  dataSource: DataSource
): Promise<{ advisories: Advisory[]; sourceErrors: { source: string; error: string }[] }> {
  const advisories: Advisory[] = [];
  const sourceErrors: { source: string; error: string }[] = [];

  // First, get the actual version we're checking
  const registryResult = await dataSource.npmRegistryMetadata(name);
  if (isSourceError(registryResult)) {
    sourceErrors.push({
      source: 'npm-registry',
      error: registryResult.error,
    });
    return { advisories, sourceErrors };
  }

  const registry = registryResult as any;
  const latestVersion = registry['dist-tags']?.latest;
  if (!latestVersion) {
    return { advisories, sourceErrors };
  }

  // Query OSV for advisories
  const queries = [{ name, version: latestVersion || 'latest' }];
  const osvResult = await dataSource.osvQueryBatch(queries);

  if (isSourceError(osvResult)) {
    sourceErrors.push({
      source: 'osv',
      error: osvResult.error,
    });
    return { advisories, sourceErrors };
  }

  // Process batch results
  for (const batch of osvResult) {
    for (const vuln of batch.vulns || []) {
      const advisory = convertOsvVulnToAdvisory(vuln, name);
      if (advisory) {
        advisories.push(advisory);
      }
    }
  }

  return { advisories, sourceErrors };
}

/**
 * Convert OSV vuln to our Advisory type.
 */
function convertOsvVulnToAdvisory(
  vuln: any,
  packageName: string
): Advisory | undefined {
  // Check if this vuln affects our package
  const affected = vuln.affected?.find((a: any) => a.package?.name === packageName);
  if (!affected) {
    return undefined;
  }

  // Check for malicious indicators
  const isMalicious =
    vuln.id.startsWith('MAL-') ||
    vuln.aliases?.some((a: string) => a.startsWith('MAL-')) ||
    vuln.databaseSpecific?.cweIds?.includes('CWE-506') ||
    vuln.aliases?.some((a: string) => a.includes('CWE-506'));

  // Extract fixed versions from ranges
  const fixedRanges: { introduced: string; fixed: string }[] = [];
  for (const range of affected.ranges || []) {
    for (const event of range.events || []) {
      if (event.introduced && event.fixed) {
        fixedRanges.push({
          introduced: event.introduced,
          fixed: event.fixed,
        });
      }
    }
  }

  return {
    id: vuln.id,
    aliases: vuln.aliases || [],
    cweIds: vuln.databaseSpecific?.cweIds || [],
    isMalicious,
    fixedRanges,
    sourceUrl: vuln.sourceUrl || `https://osv.dev/vulnerability/${vuln.id}`,
  };
}

/**
 * Helper to check if result is a SourceError.
 */
function isSourceError<T>(result: T | { kind: string; source: string; error: string }): result is { kind: string; source: string; error: string } {
  return (result as any).kind === 'source-error';
}
