/**
 * DataSource interface: abstraction for all network-dependent operations.
 * Implementations: live HTTP (packages/core/src/sources/live-http.ts)
 * and fixture-backed for tests (packages/core/src/sources/fixture.ts).
 */

import {
  DepsDevVersions,
  DepsDevVersionDetail,
  Scorecard,
  NpmRegistryDoc,
  OsvBatchResult,
  OsvVuln,
} from '../types.js';

export type SourceError = {
  kind: 'source-error';
  source: string;
  error: string;
};

export interface DataSource {
  /**
   * Fetch package versions from deps.dev v3.
   * GET https://api.deps.dev/v3/systems/npm/packages/{name}
   */
  depsDevPackageVersions(name: string): Promise<DepsDevVersions | SourceError>;

  /**
   * Fetch version detail from deps.dev v3.
   * GET https://api.deps.dev/v3/systems/npm/packages/{name}/versions/{version}
   */
  depsDevVersionDetail(name: string, version: string): Promise<DepsDevVersionDetail | SourceError>;

  /**
   * Fetch project scorecard from deps.dev (via github.com URL).
   * GET https://api.deps.dev/v3/projects/{github.com%2Fowner%2Frepo}
   * Returns 'NOT_FOUND' for 404 (deps.dev does not know the repo: no scorecard, not a failure),
   * SourceError on other errors.
   */
  depsDevProjectScorecard(repoUrl: string): Promise<Scorecard | SourceError | 'NOT_FOUND'>;

  /**
   * Fetch package metadata from npm registry.
   * GET https://registry.npmjs.org/{name}
   * Returns 'NOT_FOUND' for 404, SourceError on other errors.
   */
  npmRegistryMetadata(name: string): Promise<NpmRegistryDoc | SourceError | 'NOT_FOUND'>;

  /**
   * Fetch weekly download count from npm.
   * GET https://api.npmjs.org/downloads/point/last-week/{name}
   */
  npmWeeklyDownloads(name: string): Promise<{ downloads: number } | SourceError>;

  /**
   * Query OSV batch for advisories.
   * POST https://api.osv.dev/v1/querybatch
   * Returns: {"results":[{"vulns":[...]}, ...]} where results[i] corresponds to queries[i]
   */
  osvQueryBatch(
    queries: { name: string; version: string }[]
  ): Promise<OsvBatchResult | SourceError>;

  /**
   * Every OSV vulnerability record for a package, whatever the version.
   * POST https://api.osv.dev/v1/query {"package":{"name","ecosystem":"npm"}} (follows next_page_token)
   */
  osvPackageVulns(name: string): Promise<{ vulns: OsvVuln[] } | SourceError>;

  /**
   * Fetch vulnerability detail from OSV.
   * GET https://api.osv.dev/v1/vulns/{id}
   */
  osvVulnDetail(id: string): Promise<OsvVuln | SourceError>;
}
