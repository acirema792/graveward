/**
 * Helpers shared by the pnpm and yarn lockfile parsers: collecting one spec per unique
 * name@version, and naming the reason an entry is not looked up on the registry.
 */

import { ParseResult, Spec } from '../types.js';
import { dependencySpec } from './npm-spec.js';

type SkipReason = ParseResult['skipped'][number]['reason'];

/** Why `text` (a version, range or key) points somewhere other than the npm registry, if it does. */
export function nonRegistryReason(text: string): SkipReason | undefined {
  if (text.includes('workspace:')) return 'workspace';
  if (/(?:^|[@/])(?:link|portal|patch|exec):/.test(text)) return 'local-path';
  if (/(?:^|[@/])file:/.test(text)) return 'file:';
  if (
    /git\+|git:\/\/|(?:^|[@/])(?:github|gitlab|bitbucket|gist):|(?:github|gitlab)\.com|bitbucket\.org|codeload\.|\.git(?:#|$)/.test(
      text
    )
  ) {
    return 'git-url';
  }
  if (/(?:^|[@/])https?:/.test(text)) return 'tarball';
  return undefined;
}

/** Accumulates lockfile specs and skipped entries without duplicates. */
export class LockCollector {
  private readonly seen = new Set<string>();
  private readonly seenSkipped = new Set<string>();
  readonly result: ParseResult = { specs: [], skipped: [] };

  add(name: string, version: string): void {
    const spec: Spec | null = dependencySpec(name, version, 'lockfile');
    if (!spec) return;
    const key = `${spec.name}@${spec.range}`;
    if (this.seen.has(key)) return;
    this.seen.add(key);
    this.result.specs.push(spec);
  }

  skip(raw: string, reason: SkipReason): void {
    if (this.seenSkipped.has(raw)) return;
    this.seenSkipped.add(raw);
    this.result.skipped.push({ raw, reason });
  }
}
