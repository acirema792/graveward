/**
 * Parse and format npm package spec tokens: name, name@version, @scope/name@tag, etc.
 * Grammar: bare name, name@range, @scope/name, @scope/name@version.
 */

import { Spec } from '../types.js';

/**
 * Parse a spec token into {name, range}.
 * Returns null if the token doesn't match the grammar (never throws).
 */
export function parseSpec(rawSpec: string): {
  name: string;
  range: string | undefined;
} | null {
  if (!rawSpec || typeof rawSpec !== 'string') {
    return null;
  }

  const trimmed = rawSpec.trim();
  if (!trimmed) {
    return null;
  }

  // Handle scoped packages: @scope/name or @scope/name@version
  if (trimmed.startsWith('@')) {
    const slashIdx = trimmed.indexOf('/');
    if (slashIdx === -1) {
      // Invalid scoped name: @ without /
      return null;
    }

    const scope = trimmed.substring(0, slashIdx); // includes @
    const rest = trimmed.substring(slashIdx + 1);

    // Check for valid scope syntax: @{alphanumeric-or-dash}
    if (!isValidScope(scope)) {
      return null;
    }

    // rest is name or name@version
    const atIdx = rest.indexOf('@');
    if (atIdx === -1) {
      // Bare scoped name
      if (!isValidName(rest)) {
        return null;
      }
      return { name: `${scope}/${rest}`, range: undefined };
    }

    const name = rest.substring(0, atIdx);
    const version = rest.substring(atIdx + 1);

    if (!isValidName(name) || !version) {
      return null;
    }

    return { name: `${scope}/${name}`, range: version };
  }

  // Unscoped package: name or name@version
  const atIdx = trimmed.indexOf('@');
  if (atIdx === -1) {
    // Bare name
    if (!isValidName(trimmed)) {
      return null;
    }
    return { name: trimmed, range: undefined };
  }

  const name = trimmed.substring(0, atIdx);
  const version = trimmed.substring(atIdx + 1);

  if (!isValidName(name) || !version) {
    return null;
  }

  return { name, range: version };
}

/**
 * Format a spec back to string form for round-tripping.
 */
export function formatSpec(spec: { name: string; range?: string }): string {
  if (spec.range) {
    return `${spec.name}@${spec.range}`;
  }
  return spec.name;
}

/**
 * Check if a name part (unscoped) is valid: lowercase alphanumeric, dash, dot, underscore.
 * npm name rules: cannot start/end with dot or dash.
 */
function isValidName(name: string): boolean {
  if (!name) {
    return false;
  }
  // Name must not start or end with dash or dot, but can contain them in the middle
  if (
    name[0] === '-' ||
    name[0] === '.' ||
    name[name.length - 1] === '-' ||
    name[name.length - 1] === '.'
  ) {
    return false;
  }
  // Allow alphanumeric, dash, dot, underscore
  return /^[a-z0-9_.-]+$/.test(name);
}

/**
 * Check if scope is valid: @ followed by alphanumeric and dash.
 */
function isValidScope(scope: string): boolean {
  if (!scope.startsWith('@') || scope.length < 2) {
    return false;
  }
  const name = scope.substring(1);
  return /^[a-z0-9-]+$/.test(name);
}

/**
 * Resolve an npm alias `alias@npm:real@range` to the real package. Returns the parsed real spec
 * and the alias name, or null when `rawSpec` is not an alias. The real package is what gets
 * downloaded, so it is the one to check.
 */
export function resolveAlias(rawSpec: string): {
  name: string;
  range: string | undefined;
  alias: string;
} | null {
  const outer = parseSpec(rawSpec);
  if (!outer?.range?.startsWith('npm:')) {
    return null;
  }
  const real = parseSpec(outer.range.slice('npm:'.length));
  return real ? { ...real, alias: outer.name } : null;
}
