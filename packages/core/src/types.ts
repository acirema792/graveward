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
  source: 'command' | 'package.json' | 'lockfile';
  path?: string[]; // lockfile only: dependency path from root
}

export interface ParseResult {
  specs: Spec[];
  skipped: { raw: string; reason: 'local-path' | 'git-url' | 'tarball' | 'file:' }[];
  error?: string; // descriptive; present only on hard failure (bad JSON etc.)
}

export interface Advisory {
  id: string;
  aliases: string[];
  cweIds: string[];
  isMalicious: boolean; // id/alias startsWith 'MAL-' or cweIds includes 'CWE-506'
  fixedRanges: { introduced: string; fixed: string }[];
  sourceUrl: string; // https://osv.dev/vulnerability/{id}
}

export interface Facts {
  name: string;
  registryOk: boolean; // false ⇒ 404 ⇒ PHANTOM
  timeCreated?: string; // npm registry time.created
  latestVersion?: string;
  latestDeprecated?: string; // deprecation message at latest
  specVersion?: string; // resolved from range via semver
  specVersionDeprecated?: string;
  isSecurityHolding: boolean; // latest matches security-holding pattern
  weeklyDownloads?: number;
  lastPublishAt?: string; // max publishedAt across versions
  advisories: Advisory[]; // affecting specVersion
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

export interface OsvBatchResult {
  results: Array<{ vulns: OsvVuln[] }>;
}

export interface OsvVuln {
  id: string;
  aliases: string[];
  affected: Array<{
    package: { name: string };
    ranges: Array<{
      type: string;
      events: Array<{
        introduced: string;
        fixed: string;
      }>;
    }>;
  }>;
  databaseSpecific?: {
    cweIds?: string[];
  };
  sourceUrl?: string;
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
