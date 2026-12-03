#!/usr/bin/env node
// Builds the committed single-file bundles:
//   bin/graveward.mjs      CLI (check, scan, hook)
//   bin/graveward-mcp.mjs  MCP server (stdio)
// Each bundle inlines every dependency and both curated data files (imported as JSON by
// packages/core/src/data/loader.ts), so users need no build step.
// Run `npm run bundle` after changing any source under packages/ and commit the result.

import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { build } from 'esbuild';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const shared = {
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node20',
  legalComments: 'none',
  logLevel: 'warning',
  // Resolve the engine from source, so bundling never depends on packages/core/dist.
  alias: { 'graveward-core': join(root, 'packages/core/src/index.ts') },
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
