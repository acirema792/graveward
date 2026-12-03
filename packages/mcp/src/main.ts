#!/usr/bin/env node
// Graveward MCP server (stdio).
// Env:
//   GRAVEWARD_WORKSPACE     workspace root for manifest paths (default: current directory)
//   GRAVEWARD_FIXTURE_MAP   JSON fixture map instead of live HTTP (tests and demos only)
// stdout carries the MCP protocol, so nothing else may be written there.

import { resolve } from 'node:path';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { createServer } from './server.js';
import { createDataSource } from './data-source.js';
import { readManifest } from './manifest.js';
import type { ToolContext } from './context.js';

async function main() {
  const ctx: ToolContext = {
    dataSource: createDataSource(process.env),
    workspaceRoot: resolve(process.env.GRAVEWARD_WORKSPACE || process.cwd()),
    readManifest,
  };
  const server = createServer(ctx);
  await server.connect(new StdioServerTransport());
}

main().catch((err) => {
  console.error(`graveward-mcp fatal: ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
});
