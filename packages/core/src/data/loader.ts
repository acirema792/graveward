/**
 * Data file loader for successors and popular packages.
 * Reads JSON files from src/data/ at runtime.
 *
 * Inside the single-file bundles in bin/, scripts/bundle.mjs replaces `__GRAVEWARD_DATA__`
 * with the JSON text of both files, so the bundle needs no src/data/ on disk.
 */

import { readFileSync } from 'fs';
import { dirname, join, resolve } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// DATA_DIR points to src/data/ regardless of where the compiled code runs from
// We use a fixed relative path from the compiled output directory
const DATA_DIR = resolve(__dirname, '../../src/data');

// Injected by esbuild `define` in scripts/bundle.mjs. Undefined when running from source or dist.
declare const __GRAVEWARD_DATA__: Record<string, string> | undefined;

export interface Successor {
  kind: 'package' | 'version';
  value: string;
  sourceUrl: string;
  reason?: string;
}

let successorsCache: Map<string, Successor> | null = null;
let popularCache: Array<{ name: string; weeklyDownloads: number }> | null = null;

/**
 * Read a data file: from the bundled text when present, otherwise from src/data/.
 */
export function readDataFile(file: string): string {
  if (typeof __GRAVEWARD_DATA__ !== 'undefined' && __GRAVEWARD_DATA__?.[file] !== undefined) {
    return __GRAVEWARD_DATA__[file];
  }
  return readFileSync(join(DATA_DIR, file), 'utf8');
}

/**
 * Load successors.json from src/data/.
 */
export async function loadSuccessors(): Promise<Map<string, Successor>> {
  if (successorsCache) {
    return successorsCache;
  }

  try {
    const content = readDataFile('successors.json');
    const data = JSON.parse(content) as Record<string, Successor>;

    successorsCache = new Map(Object.entries(data));
    return successorsCache;
  } catch (error) {
    // If file doesn't exist or is invalid, return empty map
    successorsCache = new Map();
    return successorsCache;
  }
}

/**
 * Load popular.json from src/data/.
 */
export async function loadPopularPackages(): Promise<
  Array<{ name: string; weeklyDownloads: number }>
> {
  if (popularCache) {
    return popularCache;
  }

  try {
    const content = readDataFile('popular.json');
    popularCache = JSON.parse(content) as Array<{ name: string; weeklyDownloads: number }>;
    return popularCache;
  } catch (error) {
    // If file doesn't exist or is invalid, return empty array
    popularCache = [];
    return popularCache;
  }
}
