/**
 * Core types for the Graveward engine.
 * All types used across parsing, fact gathering, classification, and reporting.
 */

export type Verdict =
  | 'PHANTOM'
  | 'CURSED'
  | 'CHANGELING'
  | 'DECEASED'
  | 'ABANDONED'
  | 'ZOMBIE'
  | 'DORMANT'
  | 'ALIVE'
  | 'UNKNOWN';

export type Action = 'BLOCK' | 'WARN' | 'ALLOW';

export interface Evidence {
  kind: string;
  detail: string;
  sourceUrl: string;
}

export interface Spec {
  rawSpec: string; // as typed, e.g. "lodash@^4.0.0"
  name: string; // unscoped name or "@scope/name"
  range?: string; // version, range or tag; undefined for bare name
  runner?: true; // found behind npx, npm exec, dlx, bunx: the package is downloaded to run, not added
  alias?: string; // set for `alias@npm:real@range`; name and range are then the real package's
  source: 'command' | 'package.json' | 'lockfile';
  path?: string[]; // lockfile only: dependency path from root
}

export interface ParseResult {
  specs: Spec[];
  skipped: {
    raw: string;
    reason:
      | 'local-path'
      | 'git-url'
      | 'tarball'
      | 'file:'
      | 'workspace' // workspace:/catalog: range, or the name of a workspace package
      | 'private-registry'; // scope mapped to another registry in .npmrc
  }[];
  error?: string; // descriptive; present only on hard failure (bad JSON etc.)
}

export interface Advisory {
  id: string;
  aliases: string[];
  cweIds: string[];
  isMalicious: boolean; // id/alias startsWith 'MAL-' or cweIds includes 'CWE-506'
  fixedRanges: { introduced: string; fixed: string }[];
  /** Every affected range for the package, including open ones (no fix) and last_affected ones. */
  affectedRanges?: { introduced: string; fixed?: string; lastAffected?: string }[];
  /** Versions OSV lists one by one in `affected[].versions` (how most MAL-* records name them). */
  affectedVersions?: string[];
  sourceUrl: string; // https://osv.dev/vulnerability/{id}
}

export interface Facts {
  name: string;
  registryOk: boolean; // false only when registry.npmjs.org answered 404 ⇒ PHANTOM (a registry error is a sourceError, not a 404)
  timeCreated?: string; // npm registry time.created
  latestVersion?: string;
  latestDeprecated?: string; // deprecation message at latest
  specVersion?: string; // resolved from range via semver (undefined if the version is not on the registry)
  queriedVersion?: string; // exact version string sent to OSV (may be an unpublished version)
  specVersionDeprecated?: string;
  isSecurityHolding: boolean; // latest matches security-holding pattern
  weeklyDownloads?: number;
  lastPublishAt?: string; // max publishedAt across versions
  advisories: Advisory[]; // affecting specVersion
  packageAdvisories?: Advisory[]; // every OSV advisory for the package (any version); only looked up when a version successor may be needed
  versionCatalog?: { version: string; deprecated: boolean }[]; // every version in the packument
  repoUrl?: string; // source repository from the packument (https://github.com/owner/repo)
  repoArchived?: boolean; // Scorecard Maintained reason contains 'archived'
  sourceErrors: { source: string; error: string }[]; // non-empty ⇒ UNKNOWN path
}

export interface Successor {
  kind: 'package' | 'version';
  value: string;
  sourceUrl: string;
  reason: string;
}

export interface CheckResult {
  spec: Spec;
  verdict: Verdict;
  action: Action;
  evidence: Evidence[]; // ≥ 1 item always
  successor?: Successor;
}

// DataSource response types (raw API shapes)

export interface DepsDevVersions {
  name: string;
  versions: {
    versionKey: { system: string; version: string };
    isDefault: boolean;
    publishedAt: string;
  }[];
}

export interface DepsDevVersionDetail {
  versionKey: { system: string; version: string };
  isDeprecated: boolean;
  deprecatedReason?: string;
  advisoryKeys: { id: string }[];
  relatedProjects?: Array<{ relatedProject: { url: string } }>;
}

export interface Scorecard {
  score: number;
  checks: Array<{
    name: string;
    score: number;
    reason?: string;
  }>;
}

export interface NpmRegistryDoc {
  name: string;
  'dist-tags': Record<string, string>;
  time: Record<string, string>;
  versions: Record<
    string,
    {
      version: string;
      deprecated?: string;
    }
  >;
}

// querybatch returns only {id, modified} per vulnerability; details need GET /v1/vulns/{id}.
export interface OsvBatchResult {
  results: Array<{ vulns?: Array<{ id: string; modified?: string }> }>;
}

// Raw OSV record as returned by GET /v1/vulns/{id}. Field names are OSV's own (snake_case).
export interface OsvVuln {
  id: string;
  aliases?: string[];
  affected?: Array<{
    package?: { name: string; ecosystem?: string };
    ranges?: Array<{
      type: string;
      events: Array<{
        introduced?: string;
        fixed?: string;
        last_affected?: string;
      }>;
    }>;
    versions?: string[];
  }>;
  database_specific?: {
    cwe_ids?: string[];
  };
}

export type SourceError = {
  kind: 'source-error';
  source: string;
  error: string;
};

export interface LockfileEntry {
  name: string;
  version: string;
  resolved: string;
  path: string[]; // dependency path from root
}
