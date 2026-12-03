/**
 * Parse package-lock.json v1, v2, v3 to extract all packages including transitives.
 * Records dependency path from root for entries with resolved URLs.
 * Never throws; invalid JSON yields descriptive error.
 */

import { LockfileEntry, ParseResult, Spec } from '../types.js';
import { parseSpec } from './npm-spec.js';

export function parsePackageLock(text: string): ParseResult {
  if (!text || typeof text !== 'string') {
    return { specs: [], skipped: [] };
  }

  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let lock: any;
    try {
      lock = JSON.parse(text);
    } catch (e) {
      const errorMsg = e instanceof Error ? e.message : 'unknown error';
      return {
        specs: [],
        skipped: [],
        error: `Invalid JSON in package-lock.json: ${errorMsg}`,
      };
    }

    if (!lock || typeof lock !== 'object') {
      return { specs: [], skipped: [] };
    }

    const { lockfileVersion } = lock;
    if (!lockfileVersion) {
      return {
        specs: [],
        skipped: [],
        error: 'No lockfileVersion found',
      };
    }

    const version = Number(lockfileVersion);
    if (!Number.isInteger(version) || version < 1 || version > 3) {
      return {
        specs: [],
        skipped: [],
        error: `Unsupported lockfileVersion: ${version}`,
      };
    }

    const specs: Spec[] = [];

    if (version === 1) {
      extractFromV1(lock, specs);
    } else if (version === 2 || version === 3) {
      extractFromV2V3(lock, specs);
    }

    return { specs, skipped: [] };
  } catch {
    return {
      specs: [],
      skipped: [],
      error: 'Unexpected error parsing package-lock.json',
    };
  }
}

/**
 * Extract specs from lockfile v1 format.
 * v1 uses flat `dependencies` structure.
 */
function extractFromV1(lock: Record<string, unknown>, specs: Spec[]): void {
  const dependencies = lock.dependencies as Record<string, unknown> | undefined;
  if (!dependencies || typeof dependencies !== 'object') {
    return;
  }

  for (const [name, depData] of Object.entries(dependencies)) {
    if (typeof depData !== 'object' || !depData) {
      continue;
    }

    const dep = depData as Record<string, unknown>;
    const version = dep.version as string | undefined;
    if (!version || typeof version !== 'string') {
      continue;
    }

    const rawSpec = `${name}@${version}`;
    const parsed = parseSpec(rawSpec);
    if (parsed) {
      specs.push({
        rawSpec,
        name: parsed.name,
        range: parsed.range,
        source: 'lockfile',
      });
    }

    // Recursively extract nested dependencies
    const nested = dep.dependencies as Record<string, unknown> | undefined;
    if (nested && typeof nested === 'object') {
      extractFromV1Nested(nested, specs, [name]);
    }
  }
}

/**
 * Recursively extract nested dependencies in v1 format.
 */
function extractFromV1Nested(
  dependencies: Record<string, unknown>,
  specs: Spec[],
  path: string[]
): void {
  for (const [name, depData] of Object.entries(dependencies)) {
    if (typeof depData !== 'object' || !depData) {
      continue;
    }

    const dep = depData as Record<string, unknown>;
    const version = dep.version as string | undefined;
    if (!version || typeof version !== 'string') {
      continue;
    }

    const rawSpec = `${name}@${version}`;
    const parsed = parseSpec(rawSpec);
    if (parsed) {
      specs.push({
        rawSpec,
        name: parsed.name,
        range: parsed.range,
        source: 'lockfile',
        path: path.length > 0 ? path : undefined,
      });
    }

    // Recursively extract further nested dependencies
    const nested = dep.dependencies as Record<string, unknown> | undefined;
    if (nested && typeof nested === 'object') {
      extractFromV1Nested(nested, specs, [...path, name]);
    }
  }
}

/**
 * Extract specs from lockfile v2/v3 format.
 * v2/v3 use hierarchical `packages` structure.
 */
function extractFromV2V3(lock: Record<string, unknown>, specs: Spec[]): void {
  const packages = lock.packages as Record<string, unknown> | undefined;
  if (!packages || typeof packages !== 'object') {
    return;
  }

  for (const [pkgPath, pkgData] of Object.entries(packages)) {
    if (typeof pkgData !== 'object' || !pkgData) {
      continue;
    }

    // Skip root entry (empty string path)
    if (pkgPath === '' || pkgPath === '.') {
      continue;
    }

    const pkg = pkgData as Record<string, unknown>;
    // Real lockfiles omit `name` on installed packages; it is the last node_modules/ segment of the key.
    const name = (pkg.name as string | undefined) || nameFromInstallPath(pkgPath);
    const version = pkg.version as string | undefined;

    // Skip entries without name/version
    if (!name || !version || typeof name !== 'string' || typeof version !== 'string') {
      continue;
    }

    const rawSpec = `${name}@${version}`;
    const parsed = parseSpec(rawSpec);
    if (parsed) {
      // Extract path from package path: "node_modules/lodash" -> ["lodash"]
      const path = extractPath(pkgPath);
      specs.push({
        rawSpec,
        name: parsed.name,
        range: parsed.range,
        source: 'lockfile',
        path: path.length > 0 ? path : undefined,
      });
    }
  }
}

/**
 * Extract package name path from "node_modules/scope/name" format.
 * Returns ["scope/name"] or ["name"] as appropriate.
 */
function extractPath(pkgPath: string): string[] {
  if (!pkgPath || pkgPath === '' || pkgPath === '.') {
    return [];
  }

  // Remove leading "node_modules/"
  let normalized = pkgPath;
  if (normalized.startsWith('node_modules/')) {
    normalized = normalized.substring('node_modules/'.length);
  }

  // Handle nested paths: "node_modules/x/node_modules/y" -> return ["y"]
  // (we extract the last component after the last node_modules)
  const parts = normalized.split('/node_modules/');
  const lastPart = parts[parts.length - 1];

  if (!lastPart) {
    return [];
  }

  // Return as single entry (represents the package name, potentially scoped)
  return [lastPart];
}

/**
 * "node_modules/a/node_modules/@s/b" -> "@s/b". Undefined for keys that are not installed
 * packages (workspace folders), which carry their own `name` when they matter.
 */
function nameFromInstallPath(pkgPath: string): string | undefined {
  const marker = 'node_modules/';
  const idx = pkgPath.lastIndexOf(marker);
  if (idx === -1) return undefined;
  return pkgPath.slice(idx + marker.length) || undefined;
}
