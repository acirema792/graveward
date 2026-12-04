/**
 * Graveward engine: main orchestrator.
 * Parse → dedupe → facts → classify → action + successor → CheckResult[]
 * Implements Req 5.4 (UNKNOWN handling end-to-end), Req 13.1
 */

import { parseInstallCommand } from './parse/install-command.js';
import { parsePackageJson } from './parse/package-json.js';
import { parsePackageLock } from './parse/package-lock.js';
import { parseSpec } from './parse/npm-spec.js';
import { DataSource } from './sources/datasource.js';
import { IMITATED_REASON, classify } from './rules/classify.js';
import { gatherFacts } from './facts.js';
import { loadSuccessors, loadPopularPackages } from './data/loader.js';
import { CheckResult, Spec } from './types.js';

/** Optional controls shared by `check`, `scanFile` and `scanCommand`. All fields are optional. */
export interface CheckOptions {
  /** Called after each spec is fully classified (real completions, not a timer). */
  onProgress?: (done: number, total: number) => void;
  /** Aborting stops starting new specs and rejects with the signal's reason. */
  signal?: AbortSignal;
  /** Specs examined in parallel. Default 1 (sequential). Results keep input order. */
  concurrency?: number;
}

/**
 * Gather facts, classify and attach a successor for each spec.
 * Results are returned in input order regardless of concurrency.
 */
export async function checkSpecs(
  specs: Spec[],
  dataSource: DataSource,
  options: CheckOptions = {}
): Promise<CheckResult[]> {
  const { onProgress, signal } = options;
  const limit = Math.max(1, Math.floor(options.concurrency ?? 1));
  const successors = await loadSuccessors();
  const popularPackages = await loadPopularPackages();
  const results: CheckResult[] = new Array(specs.length);
  let next = 0;
  let done = 0;

  async function worker(): Promise<void> {
    while (next < specs.length) {
      signal?.throwIfAborted();
      const i = next++;
      const spec = specs[i];
      const facts = await gatherFacts(spec, dataSource, popularPackages);
      signal?.throwIfAborted();
      const classification = classify(spec, facts, popularPackages);

      // Look up a curated successor if the classifier did not provide one
      let successor = classification.successor;
      // A look-alike's successor is the package it imitates; when that one is itself dead, say where to go
      const imitated =
        successor?.reason === IMITATED_REASON ? successors.get(successor.value) : undefined;
      if (successor && imitated) {
        successor = {
          kind: 'package',
          value: `${successor.value} — itself deprecated; use ${imitated.value}`,
          sourceUrl: imitated.sourceUrl,
          reason: imitated.reason || 'curated successor',
        };
      }
      if (!successor && successors.has(spec.name)) {
        const s = successors.get(spec.name)!;
        successor = {
          kind: s.kind,
          value: s.value,
          sourceUrl: s.sourceUrl,
          reason: s.reason || 'curated successor',
        };
      }

      const evidence = spec.alias
        ? [
            ...classification.evidence,
            {
              kind: 'alias',
              detail: `installed as alias "${spec.alias}" via npm:${spec.rawSpec}; the real package is checked`,
              sourceUrl: '',
            },
          ]
        : classification.evidence;

      results[i] = {
        spec,
        verdict: classification.verdict,
        action: classification.action,
        evidence,
        successor,
      };
      done++;
      onProgress?.(done, specs.length);
    }
  }

  await Promise.all(Array.from({ length: Math.min(limit, specs.length) }, () => worker()));
  return results;
}

/**
 * Check a list of spec strings from an install command.
 */
export async function check(
  specs: string[],
  dataSource: DataSource,
  options: CheckOptions = {}
): Promise<CheckResult[]> {
  const uniqueSpecs = [...new Set(specs)];
  const valid: Spec[] = [];
  const invalid = new Map<number, CheckResult>();

  uniqueSpecs.forEach((specStr, index) => {
    const parsed = parseSpec(specStr);
    if (!parsed) {
      // Invalid spec: report UNKNOWN in its original position
      invalid.set(index, {
        spec: { rawSpec: specStr, name: specStr, source: 'command' },
        verdict: 'UNKNOWN',
        action: 'ALLOW',
        evidence: [
          {
            kind: 'invalid-spec',
            detail: `Could not parse package spec: ${specStr}`,
            sourceUrl: '',
          },
        ],
      });
      return;
    }
    valid.push({ rawSpec: specStr, name: parsed.name, range: parsed.range, source: 'command' });
  });

  const checked = await checkSpecs(valid, dataSource, options);
  const merged: CheckResult[] = [];
  let k = 0;
  for (let i = 0; i < uniqueSpecs.length; i++) {
    merged.push(invalid.get(i) ?? checked[k++]);
  }
  return merged;
}

/**
 * Scan a package.json or package-lock file text.
 */
export async function scanFile(
  text: string,
  dataSource: DataSource,
  fileType: 'package.json' | 'package-lock.json' = 'package.json',
  options: CheckOptions = {}
): Promise<CheckResult[]> {
  const parseResult = fileType === 'package.json' ? parsePackageJson(text) : parsePackageLock(text);
  if (parseResult.error) {
    console.error(`Error parsing ${fileType}: ${parseResult.error}`);
    return [];
  }
  if (parseResult.specs.length === 0) {
    return [];
  }
  return checkSpecs(parseResult.specs, dataSource, options);
}

/**
 * Scan an install command.
 */
export async function scanCommand(
  command: string,
  dataSource: DataSource,
  options: CheckOptions = {}
): Promise<CheckResult[]> {
  const parseResult = parseInstallCommand(command);
  if (parseResult.specs.length === 0) {
    return [];
  }
  return checkSpecs(parseResult.specs, dataSource, options);
}
