/**
 * Parse package.json files to extract specs from dependency fields.
 * Supports dependencies, devDependencies, optionalDependencies, peerDependencies.
 * Never throws; invalid JSON yields descriptive error.
 */

import { ParseResult, Spec } from '../types.js';
import { parseSpec } from './npm-spec.js';

const DEPENDENCY_FIELDS = [
  'dependencies',
  'devDependencies',
  'optionalDependencies',
  'peerDependencies',
];

type SkipReason = ParseResult['skipped'][number]['reason'];

/** What the caller knows about the project that the manifest alone does not say. */
export interface PackageJsonOptions {
  /** Names of the packages in the same workspace (npm/yarn `workspaces`, pnpm-workspace.yaml). */
  workspaceNames?: readonly string[];
  /** Scopes (`@corp`) that .npmrc maps to a registry other than npmjs.org. */
  privateScopes?: readonly string[];
}

/** Why a dependency range is not looked up on the registry, or undefined when it is. */
function nonRegistryReason(range: string): SkipReason | undefined {
  if (/^(?:github:|git\+|git:\/\/)/.test(range)) return 'git-url';
  if (range.startsWith('file:')) return 'file:';
  if (range.startsWith('link:') || range.startsWith('portal:')) return 'local-path';
  if (range.startsWith('workspace:') || range.startsWith('catalog:')) return 'workspace';
  if (/^https?:/.test(range)) return 'tarball';
  return undefined;
}

export function parsePackageJson(text: string, options: PackageJsonOptions = {}): ParseResult {
  if (!text || typeof text !== 'string') {
    return { specs: [], skipped: [] };
  }

  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let pkg: any;
    try {
      pkg = JSON.parse(text);
    } catch (e) {
      const errorMsg = e instanceof Error ? e.message : 'unknown error';
      return {
        specs: [],
        skipped: [],
        error: `Invalid JSON in package.json: ${errorMsg}`,
      };
    }

    if (!pkg || typeof pkg !== 'object' || Array.isArray(pkg)) {
      return { specs: [], skipped: [], error: 'package.json must be a JSON object' };
    }

    const siblings = new Set(options.workspaceNames ?? []);
    const privateScopes = new Set(options.privateScopes ?? []);
    const specs: Spec[] = [];
    const skipped: ParseResult['skipped'] = [];

    // Extract from each dependency field
    for (const field of DEPENDENCY_FIELDS) {
      const depsObj = pkg[field];
      if (!depsObj || typeof depsObj !== 'object') {
        continue; // absent or empty field
      }

      for (const [name, version] of Object.entries(depsObj)) {
        if (typeof version !== 'string') {
          continue; // skip non-string values
        }

        // Build the spec string as name@version
        const rawSpec = `${name}@${version}`;
        const reason =
          nonRegistryReason(version) ??
          (siblings.has(name) ? 'workspace' : undefined) ??
          (privateScopes.has(name.split('/')[0]) ? 'private-registry' : undefined);
        if (reason) {
          skipped.push({ raw: rawSpec, reason });
          continue;
        }
        const parsed = parseSpec(rawSpec);

        if (parsed) {
          specs.push({
            rawSpec,
            name: parsed.name,
            range: parsed.range,
            source: 'package.json',
          });
        }
      }
    }

    return { specs, skipped };
  } catch {
    // Should never reach here, but be defensive
    return {
      specs: [],
      skipped: [],
      error: 'Unexpected error parsing package.json',
    };
  }
}
