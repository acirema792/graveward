/**
 * Data file loader for successors and popular packages.
 * Browser-safe: the JSON files are imported (bundled by Vite in the browser,
 * resolved by Node's ESM loader on the server), so no Node built-ins are needed.
 */

import successorsJson from './successors.json' with { type: 'json' };
import popularJson from './popular.json' with { type: 'json' };

export interface Successor {
  kind: 'package' | 'version';
  value: string;
  sourceUrl: string;
  reason?: string;
}

let successorsCache: Map<string, Successor> | null = null;

/**
 * Load the curated successors map (src/data/successors.json).
 */
export async function loadSuccessors(): Promise<Map<string, Successor>> {
  if (!successorsCache) {
    successorsCache = new Map(
      Object.entries(successorsJson as unknown as Record<string, Successor>)
    );
  }
  return successorsCache;
}

/**
 * Load the popular-package list (src/data/popular.json).
 */
export async function loadPopularPackages(): Promise<
  Array<{ name: string; weeklyDownloads: number }>
> {
  return popularJson as unknown as Array<{ name: string; weeklyDownloads: number }>;
}
