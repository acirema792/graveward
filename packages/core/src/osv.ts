/**
 * OSV advisory lookup for one exact package version.
 * querybatch returns only {id, modified} per vulnerability, so the details
 * (aliases, database_specific.cwe_ids, affected ranges) are fetched per id.
 */

import { Advisory, OsvVuln, SourceError } from './types.js';
import { DataSource } from './sources/datasource.js';

export interface AdvisoryLookup {
  advisories: Advisory[];
  sourceErrors: { source: string; error: string }[];
}

/**
 * Query OSV for `name@version`. `version` is sent verbatim, so versions that were
 * unpublished from npm (coa@2.0.3, rc@1.2.9) are still looked up.
 */
export async function fetchAdvisories(
  name: string,
  version: string,
  dataSource: DataSource
): Promise<AdvisoryLookup> {
  const sourceErrors: AdvisoryLookup['sourceErrors'] = [];
  const batch = await dataSource.osvQueryBatch([{ name, version }]);
  if (isSourceError(batch)) {
    return { advisories: [], sourceErrors: [{ source: 'osv', error: batch.error }] };
  }

  const ids = new Set<string>();
  for (const result of batch.results ?? []) {
    for (const vuln of result.vulns ?? []) {
      if (vuln.id) ids.add(vuln.id);
    }
  }

  const details = await Promise.all(
    [...ids].map(async (id) => ({ id, detail: await dataSource.osvVulnDetail(id) }))
  );

  const advisories: Advisory[] = [];
  for (const { id, detail } of details) {
    if (!isSourceError(detail)) {
      advisories.push(convertOsvVuln(detail, name));
    } else if (id.startsWith('MAL-')) {
      // The id alone proves "malicious"; a failed detail fetch must not hide it.
      advisories.push(convertOsvVuln({ id }, name));
    } else {
      sourceErrors.push({ source: 'osv', error: `${id}: ${detail.error}` });
    }
  }
  return { advisories, sourceErrors };
}

/**
 * Every advisory OSV holds for `name`, whatever the version. Used to check candidate versions
 * for a suggestion: a version outside the advisories that hit the queried one can still sit
 * inside another advisory's range.
 */
export async function fetchPackageAdvisories(
  name: string,
  dataSource: DataSource
): Promise<AdvisoryLookup> {
  const result = await dataSource.osvPackageVulns(name);
  if (isSourceError(result)) {
    return { advisories: [], sourceErrors: [{ source: 'osv', error: result.error }] };
  }
  return {
    advisories: result.vulns.map((vuln) => convertOsvVuln(vuln, name)),
    sourceErrors: [],
  };
}

/**
 * Convert a raw OSV record (snake_case, as served by api.osv.dev) to an Advisory.
 * Malicious = id or alias starts with "MAL-", or database_specific.cwe_ids has CWE-506.
 */
export function convertOsvVuln(vuln: OsvVuln, packageName: string): Advisory {
  const aliases = vuln.aliases ?? [];
  const cweIds = vuln.database_specific?.cwe_ids ?? [];
  const isMalicious =
    vuln.id.startsWith('MAL-') ||
    aliases.some((a) => a.startsWith('MAL-')) ||
    cweIds.includes('CWE-506');

  // OSV lists each range as a flat event list: {introduced}, {fixed}, {introduced}, ...
  // An introduced event with no closing event stays open ("affected, no fix known"); last_affected
  // closes a range without a fix. GIT ranges hold commit hashes, not versions, and are skipped.
  const fixedRanges: Advisory['fixedRanges'] = [];
  const affectedRanges: NonNullable<Advisory['affectedRanges']> = [];
  const affectedVersions: string[] = [];
  for (const affected of vuln.affected ?? []) {
    if (affected.package?.name !== packageName) continue;
    affectedVersions.push(...(affected.versions ?? []));
    for (const range of affected.ranges ?? []) {
      let introduced: string | undefined;
      for (const event of range.events ?? []) {
        if (event.introduced !== undefined) {
          if (introduced !== undefined && range.type !== 'GIT') affectedRanges.push({ introduced });
          introduced = event.introduced;
        }
        if (event.fixed !== undefined && introduced !== undefined) {
          fixedRanges.push({ introduced, fixed: event.fixed });
          if (range.type !== 'GIT') affectedRanges.push({ introduced, fixed: event.fixed });
          introduced = undefined;
        } else if (event.last_affected !== undefined && introduced !== undefined) {
          if (range.type !== 'GIT')
            affectedRanges.push({ introduced, lastAffected: event.last_affected });
          introduced = undefined;
        }
      }
      if (introduced !== undefined && range.type !== 'GIT') affectedRanges.push({ introduced });
    }
  }

  return {
    id: vuln.id,
    aliases,
    cweIds,
    isMalicious,
    fixedRanges,
    affectedRanges,
    affectedVersions,
    sourceUrl: `https://osv.dev/vulnerability/${vuln.id}`,
  };
}

function isSourceError<T>(result: T | SourceError): result is SourceError {
  return (result as SourceError).kind === 'source-error';
}
