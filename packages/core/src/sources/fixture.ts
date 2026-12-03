/**
 * Fixture-backed DataSource for offline testing.
 * Reads recorded HTTP bodies from test/fixtures/ keyed by URL hash.
 * Missing fixtures return SourceError so tests can deliberately exercise UNKNOWN.
 */

import { sha1Hex } from './sha1.js';
import { DataSource, SourceError } from './datasource.js';
import {
  DepsDevVersions,
  DepsDevVersionDetail,
  Scorecard,
  NpmRegistryDoc,
  OsvBatchResult,
  OsvVuln,
} from '../types.js';

export class FixtureDataSource implements DataSource {
  private fixtures: Map<string, unknown> = new Map();

  constructor(fixtureMap?: Record<string, unknown>) {
    if (fixtureMap) {
      for (const [key, value] of Object.entries(fixtureMap)) {
        this.fixtures.set(key, value);
      }
    }
  }

  /**
   * Register a fixture for a URL or custom key.
   */
  registerFixture(urlOrKey: string, body: unknown): void {
    // If it looks like a URL, hash it; otherwise use as-is
    const key = urlOrKey.startsWith('http') ? hashUrl(urlOrKey) : urlOrKey;
    this.fixtures.set(key, body);
  }

  async depsDevPackageVersions(name: string): Promise<DepsDevVersions | SourceError> {
    const url = `https://api.deps.dev/v3/systems/npm/packages/${encodePackageName(name)}`;
    return this.loadFixture<DepsDevVersions>(url);
  }

  async depsDevVersionDetail(
    name: string,
    version: string
  ): Promise<DepsDevVersionDetail | SourceError> {
    const url = `https://api.deps.dev/v3/systems/npm/packages/${encodePackageName(name)}/versions/${version}`;
    return this.loadFixture<DepsDevVersionDetail>(url);
  }

  async depsDevProjectScorecard(repoUrl: string): Promise<Scorecard | SourceError | 'NOT_FOUND'> {
    // Convert repoUrl to project key format: https://github.com/owner/repo -> github.com%2Fowner%2Frepo
    const projectKey = repoUrl
      .replace(/^https?:\/\//, '')
      .split('/')
      .join('%2F');
    const url = `https://api.deps.dev/v3/projects/${projectKey}`;
    // A fixture of 'NOT_FOUND' replays a 404; a missing fixture stays a source error
    return this.loadFixture<Scorecard | 'NOT_FOUND'>(url);
  }

  async npmRegistryMetadata(name: string): Promise<NpmRegistryDoc | SourceError | 'NOT_FOUND'> {
    const url = `https://registry.npmjs.org/${encodePackageName(name)}`;
    const key = hashUrl(url);
    const fixture = this.fixtures.get(key);

    if (fixture === undefined) {
      return { kind: 'source-error', source: 'npm-registry', error: `No fixture for ${url}` };
    }

    // Allow 'NOT_FOUND' as a special fixture value
    if (fixture === 'NOT_FOUND') {
      return 'NOT_FOUND';
    }

    return fixture as NpmRegistryDoc;
  }

  async npmWeeklyDownloads(name: string): Promise<{ downloads: number } | SourceError> {
    const url = `https://api.npmjs.org/downloads/point/last-week/${encodePackageName(name)}`;
    return this.loadFixture<{ downloads: number }>(url);
  }

  async osvQueryBatch(
    queries: { name: string; version: string }[]
  ): Promise<OsvBatchResult | SourceError> {
    // Deterministic key per first query. `osv-batch-1-<name>@<version>` is tried first (what
    // scripts/record-fixtures.js writes); `osv-batch-1-<name>` is the version-less fallback.
    const first = queries[0];
    const fixture = first
      ? (this.fixtures.get(`osv-batch-${queries.length}-${first.name}@${first.version}`) ??
        this.fixtures.get(`osv-batch-${queries.length}-${first.name}`))
      : this.fixtures.get('osv-batch-0');

    if (fixture === undefined) {
      return {
        kind: 'source-error',
        source: 'osv-batch',
        error: `No fixture for batch query`,
      };
    }

    return fixture as OsvBatchResult;
  }

  async osvPackageVulns(name: string): Promise<{ vulns: OsvVuln[] } | SourceError> {
    const fixture = this.fixtures.get(`osv-query-${name}`);
    if (fixture === undefined) {
      return { kind: 'source-error', source: 'osv-query', error: `No fixture for ${name}` };
    }
    return fixture as { vulns: OsvVuln[] };
  }

  async osvVulnDetail(id: string): Promise<OsvVuln | SourceError> {
    const url = `https://api.osv.dev/v1/vulns/${id}`;
    return this.loadFixture<OsvVuln>(url);
  }

  /**
   * Helper to load and validate fixture.
   */
  private async loadFixture<T>(url: string): Promise<T | SourceError> {
    const key = hashUrl(url);
    const fixture = this.fixtures.get(key);

    if (fixture === undefined) {
      return {
        kind: 'source-error',
        source: 'fixture',
        error: `No fixture for ${url}`,
      };
    }

    return fixture as T;
  }
}

/**
 * Hash a URL to create a fixture key.
 * Uses SHA-1 to match the documentation: keyed by sha1(url).
 */
function hashUrl(url: string): string {
  return sha1Hex(url);
}

/**
 * Encode package name for URLs: @scope/name -> @scope%2Fname
 */
function encodePackageName(name: string): string {
  if (name.startsWith('@')) {
    const [scope, pkgName] = name.split('/');
    return `${scope}%2F${pkgName}`;
  }
  return name;
}
