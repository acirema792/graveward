/**
 * Tool handlers for the Graveward MCP server. Each handler takes validated-looking input and a
 * ToolContext, and returns text. Invalid input and internal failures come back as `isError`
 * results. Nothing here throws.
 */

import { isAbsolute, relative, resolve, basename } from 'node:path';
import {
  check,
  loadSuccessors,
  parsePackageJson,
  parsePackageLock,
  parseSpec,
  scanFile,
} from 'graveward-core';
import type { ParseResult } from 'graveward-core';
import { formatCheck, formatScan, formatSuggestion } from './format.js';
import type { ToolContext, ToolResult } from './context.js';

export const MAX_SPECS = 50;
export const MAX_SPEC_LENGTH = 200;
export const MANIFEST_NAMES = ['package.json', 'package-lock.json'];

export interface CheckPackagesInput {
  specs: string[];
}
export interface ScanManifestInput {
  path: string;
}
export interface SuggestReplacementInput {
  name: string;
}

export async function checkPackages(
  input: CheckPackagesInput,
  ctx: ToolContext
): Promise<ToolResult> {
  const specs = input?.specs;
  if (!Array.isArray(specs) || specs.length === 0) {
    return error('specs must be a non-empty array of package names or specs.');
  }
  if (specs.length > MAX_SPECS) {
    return error(`At most ${MAX_SPECS} specs per call; got ${specs.length}.`);
  }
  const bad = specs.find((s) => typeof s !== 'string' || s.trim() === '');
  if (bad !== undefined) {
    return error('every spec must be a non-empty string.');
  }
  const tooLong = specs.find((s) => s.length > MAX_SPEC_LENGTH);
  if (tooLong !== undefined) {
    return error(`specs must be at most ${MAX_SPEC_LENGTH} characters.`);
  }

  try {
    const results = await check(
      specs.map((s) => s.trim()),
      ctx.dataSource
    );
    return ok(formatCheck(results));
  } catch (err) {
    return error(`check failed: ${messageOf(err)}`);
  }
}

export async function scanManifest(
  input: ScanManifestInput,
  ctx: ToolContext
): Promise<ToolResult> {
  const path = input?.path;
  if (typeof path !== 'string' || path.trim() === '') {
    return error('path must be a non-empty string.');
  }

  const absolute = resolve(ctx.workspaceRoot, path.trim());
  const rel = relative(ctx.workspaceRoot, absolute);
  if (rel === '' || rel.startsWith('..') || isAbsolute(rel)) {
    return error('path must point inside the workspace.');
  }
  const name = basename(absolute);
  if (!MANIFEST_NAMES.includes(name)) {
    return error('only package.json and package-lock.json can be scanned.');
  }

  let text: string;
  try {
    text = await ctx.readManifest(absolute);
  } catch (err) {
    return error(`could not read ${rel}: ${messageOf(err)}`);
  }

  const parsed: ParseResult =
    name === 'package.json' ? parsePackageJson(text) : parsePackageLock(text);
  if (parsed.error) {
    return error(`could not parse ${rel}: ${parsed.error}`);
  }

  try {
    const results = await scanFile(
      text,
      ctx.dataSource,
      name === 'package.json' ? 'package.json' : 'package-lock.json'
    );
    return ok(formatScan(rel, results));
  } catch (err) {
    return error(`scan failed: ${messageOf(err)}`);
  }
}

export async function suggestReplacement(
  input: SuggestReplacementInput,
  ctx: ToolContext
): Promise<ToolResult> {
  const raw = input?.name;
  if (typeof raw !== 'string' || raw.trim() === '') {
    return error('name must be a non-empty package name.');
  }

  const parsed = parseSpec(raw.trim());
  if (!parsed) {
    return error(`not a valid npm package name: ${raw}`);
  }

  try {
    const curated = (await loadSuccessors()).get(parsed.name);
    if (curated) {
      return ok(formatSuggestion(parsed.name, curated, 'curated successors.json'));
    }

    // Not curated: ask the live data whether the registry names a successor.
    const [result] = await check([parsed.name], ctx.dataSource);
    if (result?.successor) {
      const provenance = result.evidence[0]?.sourceUrl || 'npm registry deprecation message';
      return ok(formatSuggestion(parsed.name, result.successor, provenance));
    }
    return ok(formatSuggestion(parsed.name, undefined, ''));
  } catch (err) {
    return error(`lookup failed: ${messageOf(err)}`);
  }
}

function ok(text: string): ToolResult {
  return { text };
}

function error(text: string): ToolResult {
  return { text, isError: true };
}

function messageOf(err: unknown): string {
  return err instanceof Error ? err.message : String(err);
}
