/**
 * Registers the three Graveward tools on an MCP server. Input schemas are validated by the SDK,
 * so a bad call becomes a tool error before it reaches a handler.
 */

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { ToolContext, ToolResult } from './context.js';
import {
  MAX_SPECS,
  MAX_SPEC_LENGTH,
  checkPackages,
  scanManifest,
  suggestReplacement,
} from './tools.js';

export const SERVER_NAME = 'graveward';
export const SERVER_VERSION = '1.0.0';

export function createServer(ctx: ToolContext): McpServer {
  const server = new McpServer({ name: SERVER_NAME, version: SERVER_VERSION });

  server.registerTool(
    'graveward_check_packages',
    {
      title: 'Check npm packages',
      description:
        'Check npm packages before adding them as dependencies. Returns a verdict per package ' +
        '(PHANTOM, CURSED, CHANGELING = BLOCK; DECEASED, ABANDONED, ZOMBIE = WARN; ALIVE, DORMANT, ' +
        'UNKNOWN = ALLOW; a CHANGELING is WARN, not BLOCK, when its download count is unavailable), ' +
        'the evidence and a successor when one exists. Call this before every ' +
        'npm install, pnpm add, yarn add or bun add.',
      inputSchema: {
        specs: z
          .array(z.string().min(1).max(MAX_SPEC_LENGTH))
          .min(1)
          .max(MAX_SPECS)
          .describe('Package names or specs, e.g. ["lodash", "request@^2.0.0", "@scope/pkg"].'),
      },
    },
    async ({ specs }) => toMcp(await checkPackages({ specs }, ctx))
  );

  server.registerTool(
    'graveward_scan_manifest',
    {
      title: 'Scan a manifest',
      description:
        'Scan package.json or package-lock.json in the workspace. Returns the count of packages ' +
        'per verdict and the BLOCK and WARN items. The path is relative to the workspace root.',
      inputSchema: {
        path: z
          .string()
          .min(1)
          .max(1024)
          .describe('Workspace-relative path, e.g. "package-lock.json".'),
      },
    },
    async ({ path }) => toMcp(await scanManifest({ path }, ctx))
  );

  server.registerTool(
    'graveward_suggest_replacement',
    {
      title: 'Suggest a replacement',
      description:
        'Name the successor for a deprecated, abandoned or look-alike npm package, with the source ' +
        'of the suggestion. Returns "no known successor" when none is known.',
      inputSchema: {
        name: z.string().min(1).max(MAX_SPEC_LENGTH).describe('Package name, e.g. "request".'),
      },
    },
    async ({ name }) => toMcp(await suggestReplacement({ name }, ctx))
  );

  return server;
}

function toMcp(result: ToolResult) {
  return {
    content: [{ type: 'text' as const, text: result.text }],
    isError: result.isError === true,
  };
}
