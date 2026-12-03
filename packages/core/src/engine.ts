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
import { classify } from './rules/classify.js';
import { detectChangeling } from './rules/changeling.js';
import { thresholds } from './rules/thresholds.js';
import { gatherFacts } from './facts.js';
import { loadSuccessors, loadPopularPackages } from './data/loader.js';
import { CheckResult, Spec } from './types.js';

/**
 * Check a list of spec strings from an install command.
 */
export async function check(specs: string[], dataSource: DataSource): Promise<CheckResult[]> {
  const results: CheckResult[] = [];
  const uniqueSpecs = [...new Set(specs)];

  // Load data files
  const successors = await loadSuccessors();
  const popularPackages = await loadPopularPackages();

  for (const specStr of uniqueSpecs) {
    const parsed = parseSpec(specStr);
    if (!parsed) {
      // Invalid spec, skip with UNKNOWN
      results.push({
        spec: {
          rawSpec: specStr,
          name: specStr,
          source: 'command',
        },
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
      continue;
    }

    const spec: Spec = {
      rawSpec: specStr,
      name: parsed.name,
      range: parsed.range,
      source: 'command',
    };

    // Gather facts
    const facts = await gatherFacts(spec, dataSource);

    // Classify
    const classification = classify(spec, facts, popularPackages);

    // Look up successor if not already provided
    let successor = classification.successor;
    if (!successor && successors.has(spec.name)) {
      const s = successors.get(spec.name)!;
      successor = {
        kind: s.kind,
        value: s.value,
        sourceUrl: s.sourceUrl,
        reason: s.reason || 'curated successor',
      };
    }

    // Attach successor to evidence
    const checkResult: CheckResult = {
      spec,
      verdict: classification.verdict,
      action: classification.action,
      evidence: classification.evidence,
      successor,
    };

    results.push(checkResult);
  }

  return results;
}

/**
 * Scan a package.json or package-lock file text.
 */
export async function scanFile(
  text: string,
  dataSource: DataSource,
  fileType: 'package.json' | 'package-lock.json' = 'package.json'
): Promise<CheckResult[]> {
  const results: CheckResult[] = [];
  let specs: Spec[] = [];

  if (fileType === 'package.json') {
    const parseResult = parsePackageJson(text);
    if (parseResult.error) {
      console.error(`Error parsing package.json: ${parseResult.error}`);
      return [];
    }
    specs = parseResult.specs;
  } else if (fileType === 'package-lock.json') {
    const parseResult = parsePackageLock(text);
    if (parseResult.error) {
      console.error(`Error parsing package-lock.json: ${parseResult.error}`);
      return [];
    }
    specs = parseResult.specs;
  }

  if (specs.length === 0) {
    return [];
  }

  // Load data files
  const successors = await loadSuccessors();
  const popularPackages = await loadPopularPackages();

  for (const spec of specs) {
    // Gather facts
    const facts = await gatherFacts(spec, dataSource);

    // Classify
    const classification = classify(spec, facts, popularPackages);

    // Look up successor if not already provided
    let successor = classification.successor;
    if (!successor && successors.has(spec.name)) {
      const s = successors.get(spec.name)!;
      successor = {
        kind: s.kind,
        value: s.value,
        sourceUrl: s.sourceUrl,
        reason: s.reason || 'curated successor',
      };
    }

    const checkResult: CheckResult = {
      spec,
      verdict: classification.verdict,
      action: classification.action,
      evidence: classification.evidence,
      successor,
    };

    results.push(checkResult);
  }

  return results;
}

/**
 * Scan an install command.
 */
export async function scanCommand(command: string, dataSource: DataSource): Promise<CheckResult[]> {
  const parseResult = parseInstallCommand(command);
  const results: CheckResult[] = [];

  if (parseResult.specs.length === 0) {
    return [];
  }

  // Load data files
  const successors = await loadSuccessors();
  const popularPackages = await loadPopularPackages();

  for (const spec of parseResult.specs) {
    // Gather facts
    const facts = await gatherFacts(spec, dataSource);

    // Classify
    const classification = classify(spec, facts, popularPackages);

    // Look up successor if not already provided
    let successor = classification.successor;
    if (!successor && successors.has(spec.name)) {
      const s = successors.get(spec.name)!;
      successor = {
        kind: s.kind,
        value: s.value,
        sourceUrl: s.sourceUrl,
        reason: s.reason || 'curated successor',
      };
    }

    const checkResult: CheckResult = {
      spec,
      verdict: classification.verdict,
      action: classification.action,
      evidence: classification.evidence,
      successor,
    };

    results.push(checkResult);
  }

  return results;
}
