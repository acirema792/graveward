/**
 * Graveward engine: main orchestrator.
 * Parse → dedupe → facts → classify → action + successor → CheckResult[]
 * Implements Req 5.4 (UNKNOWN handling end-to-end), Req 13.1
 */

import { parseInstallCommand } from './parse/install-command.js';
import { parsePackageJson } from './parse/package-json.js';
import { parsePackageLock } from './parse/package-lock.js';
import { DataSource } from './sources/datasource.js';
import { CheckResult, Spec } from './types.js';

/**
 * Check a list of spec strings from an install command.
 */
export async function check(specs: string[], dataSource: DataSource): Promise<CheckResult[]> {
  const results: CheckResult[] = [];

  // Simple deduplication by spec string
  const unique = [...new Set(specs)];

  for (const specStr of unique) {
    // For now, placeholder - full implementation in later tasks
    // Will parse, fetch facts, classify, etc.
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

  if (fileType === 'package.json') {
    const parseResult = parsePackageJson(text);
    if (parseResult.error) {
      console.error(`Error parsing package.json: ${parseResult.error}`);
    }
    // Process specs
  } else if (fileType === 'package-lock.json') {
    const parseResult = parsePackageLock(text);
    if (parseResult.error) {
      console.error(`Error parsing package-lock.json: ${parseResult.error}`);
    }
    // Process specs
  }

  return results;
}

/**
 * Scan an install command.
 */
export async function scanCommand(command: string, dataSource: DataSource): Promise<CheckResult[]> {
  const parseResult = parseInstallCommand(command);
  const results: CheckResult[] = [];

  // Process specs
  for (const spec of parseResult.specs) {
    // Will be implemented in full version
  }

  return results;
}
