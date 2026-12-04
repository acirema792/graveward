/**
 * Parse pnpm-lock.yaml (lockfileVersion 5.x, 6.x, 9.x) by reading the keys of the `packages:`
 * section line by line, so no YAML library is needed. One spec per unique name@version.
 * Never throws; text that is not a pnpm lockfile yields a descriptive error.
 */

import { ParseResult } from '../types.js';
import { LockCollector, nonRegistryReason } from './lock-entries.js';

const SEMVER = /^\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.+-]*)?$/;
const MIN_MAJOR = 5;
const MAX_MAJOR = 9;

export function parsePnpmLock(text: string): ParseResult {
  if (!text || typeof text !== 'string') {
    return { specs: [], skipped: [] };
  }

  try {
    const lines = text.split(/\r?\n/);
    const versionLine = lines.find((l) => /^lockfileVersion\s*:/.test(l));
    if (!versionLine) {
      return { specs: [], skipped: [], error: 'No lockfileVersion found in pnpm-lock.yaml' };
    }
    const declared = versionLine.replace(/^lockfileVersion\s*:/, '').replace(/#.*/, '');
    const major = Number.parseInt(declared.trim().replace(/^['"]/, ''), 10);
    if (!Number.isInteger(major)) {
      return {
        specs: [],
        skipped: [],
        error: `Invalid lockfileVersion in pnpm-lock.yaml: ${declared.trim()}`,
      };
    }
    if (major < MIN_MAJOR || major > MAX_MAJOR) {
      return { specs: [], skipped: [], error: `Unsupported lockfileVersion: ${declared.trim()}` };
    }

    const out = new LockCollector();
    let inPackages = false;
    for (const line of lines) {
      if (/^\S/.test(line)) {
        if (line.startsWith('#')) continue;
        inPackages = /^packages\s*:\s*(?:#.*)?$/.test(line);
        continue;
      }
      if (!inPackages) continue;
      const key = entryKey(line);
      if (key !== undefined) addEntry(out, key);
    }
    return out.result;
  } catch {
    return { specs: [], skipped: [], error: 'Unexpected error parsing pnpm-lock.yaml' };
  }
}

/** The package key of a two-space-indented `key:` line, without quotes, colon or leading slash. */
function entryKey(line: string): string | undefined {
  const m = /^ {2}(\S.*?)\s*:\s*(?:\{\s*\})?\s*$/.exec(line);
  if (!m) return undefined;
  const key = m[1].replace(/^(['"])(.*)\1$/, '$2').replace(/^\//, '');
  return key || undefined;
}

function addEntry(out: LockCollector, key: string): void {
  const unlocated = nonRegistryReason(key);
  if (unlocated) {
    out.skip(key, unlocated);
    return;
  }
  const nameVersion = splitKey(key);
  if (!nameVersion) return;
  const version = stripPeers(nameVersion.version);
  if (SEMVER.test(version)) {
    out.add(nameVersion.name, version);
  } else if (/\//.test(key) || /:/.test(key)) {
    // Not a registry version: a git checkout or a tarball URL that no marker above matched.
    out.skip(key, /^https?:/.test(version) ? 'tarball' : 'git-url');
  }
}

/** Split `name@1.0.0`, `name/1.0.0` (v5) or the scoped forms into name and the rest. */
function splitKey(key: string): { name: string; version: string } | undefined {
  const scopeEnd = key.startsWith('@') ? key.indexOf('/') : 0;
  if (scopeEnd === -1) return undefined;
  const afterScope = key.slice(scopeEnd === 0 ? 0 : scopeEnd + 1);
  const at = afterScope.indexOf('@');
  const slash = afterScope.indexOf('/');
  const prefix = scopeEnd === 0 ? '' : key.slice(0, scopeEnd + 1);
  if (at > 0 && (slash === -1 || at < slash)) {
    return { name: prefix + afterScope.slice(0, at), version: afterScope.slice(at + 1) };
  }
  if (slash > 0) {
    return { name: prefix + afterScope.slice(0, slash), version: afterScope.slice(slash + 1) };
  }
  return undefined;
}

/** `18.2.0(react@18.2.0)` (v6, v9) and `18.2.0_react@18.2.0` (v5) -> `18.2.0`. */
function stripPeers(version: string): string {
  const paren = version.indexOf('(');
  const base = paren === -1 ? version : version.slice(0, paren);
  const underscore = base.indexOf('_');
  return underscore === -1 ? base : base.slice(0, underscore);
}
