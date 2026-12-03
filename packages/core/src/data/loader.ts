/**
 * Data file loader for successors and popular packages.
 * Reads JSON files from src/data/ at runtime.
 */

import { readFileSync } from 'fs';
import { dirname, join, resolve } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// DATA_DIR points to src/data/ regardless of where the compiled code runs from
// We use a fixed relative path from the compiled output directory
const DATA_DIR = resolve(__dirname, '../../src/data');

export interface Successor {
  kind: 'package' | 'version';
  value: string;
  sourceUrl: string;
  reason?: string;
}

let successorsCache: Map<string, Successor> | null = null;
let popularCache: Array<{ name: string; weeklyDownloads: number }> | null = null;

/**
 * Load successors.json from src/data/.
 */
export async function loadSuccessors(): Promise<Map<string, Successor>> {
  if (successorsCache) {
    return successorsCache;
  }

  try {
    const dataPath = join(DATA_DIR, 'successors.json');
    const content = readFileSync(dataPath, 'utf8');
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
    const dataPath = join(DATA_DIR, 'popular.json');
    const content = readFileSync(dataPath, 'utf8');
    popularCache = JSON.parse(content) as Array<{ name: string; weeklyDownloads: number }>;
    return popularCache;
  } catch (error) {
    // If file doesn't exist or is invalid, return empty array
    popularCache = [];
    return popularCache;
  }
}
