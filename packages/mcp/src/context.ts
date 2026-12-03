/**
 * Everything the tool handlers need from the outside world. Injected so tests can supply a
 * fixture data source and an in-memory manifest reader.
 */

import type { DataSource } from 'graveward-core';

export interface ToolContext {
  dataSource: DataSource;
  /** Absolute directory. Manifest paths must resolve inside it. */
  workspaceRoot: string;
  /** Reads a manifest by absolute path. Throws on missing files or files over the size cap. */
  readManifest(absolutePath: string): Promise<string>;
}

/** Result of a tool handler. `isError` maps to the MCP tool error flag. */
export interface ToolResult {
  text: string;
  isError?: boolean;
}
