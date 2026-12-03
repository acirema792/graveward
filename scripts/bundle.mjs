#!/usr/bin/env node
// Builds the committed single-file bundles:
//   bin/graveward.mjs      CLI (check, scan, hook)
//   bin/graveward-mcp.mjs  MCP server (stdio)
// Each bundle inlines every dependency and both curated data files, so users need no build step.
// Run `npm run bundle` after changing any source under packages/ and commit the result.

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { build } from 'esbuild';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dataDir = join(root, 'packages/core/src/data');

// JSON text of the curated data, injected where loader.ts reads `__GRAVEWARD_DATA__`.
const bundledData = {
  'successors.json': readFileSync(join(dataDir, 'successors.json'), 'utf8'),
  'popular.json': readFileSync(join(dataDir, 'popular.json'), 'utf8'),
};

const shared = {
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node20',
  legalComments: 'none',
  logLevel: 'warning',
  // Resolve the engine from source, so bundling never depends on packages/core/dist.
  alias: { 'graveward-core': join(root, 'packages/core/src/index.ts') },
  define: { __GRAVEWARD_DATA__: JSON.stringify(bundledData) },
};

const targets = [
  { entry: 'packages/cli/src/main.ts', outfile: 'bin/graveward.mjs' },
  { entry: 'packages/mcp/src/main.ts', outfile: 'bin/graveward-mcp.mjs' },
];

for (const { entry, outfile } of targets) {
  await build({
    ...shared,
    entryPoints: [join(root, entry)],
    outfile: join(root, outfile),
  });
  console.log(`bundled ${outfile}`);
}
