#!/usr/bin/env node
// Copies the committed CLI and MCP bundles into the Power, so it installs without any hand copying:
//   bin/graveward.mjs      -> power/graveward/bin/graveward.mjs
//   bin/graveward-mcp.mjs  -> power/graveward/bin/graveward-mcp.mjs
// Run `npm run bundle` first, then `npm run bundle:power`, and commit the result.

import { copyFileSync, existsSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'power/graveward/bin');
const files = ['graveward.mjs', 'graveward-mcp.mjs'];

for (const name of files) {
  const from = join(root, 'bin', name);
  if (!existsSync(from)) {
    console.error(`bin/${name} is missing. Run \`npm run bundle\` first.`);
    process.exit(1);
  }
}
mkdirSync(outDir, { recursive: true });
for (const name of files) {
  copyFileSync(join(root, 'bin', name), join(outDir, name));
  console.log(`copied bin/${name} -> power/graveward/bin/${name}`);
}
