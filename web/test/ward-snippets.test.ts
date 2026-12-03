import { describe, it, expect } from 'vitest';
import { existsSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CURL_LINE, HOOK_JSON, MCP_CURL_LINE, MCP_JSON, REPO } from '../src/ward/snippets';

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '..', '..');

/** The `bin/<file>` that a curl line downloads, and where it saves it. */
function downloaded(curl: string): { repoFile: string; savedAs: string } {
  const url = new RegExp(`raw\\.githubusercontent\\.com/${REPO}/main/(bin/[\\w.-]+)`).exec(curl);
  const out = /-o (\S+)/.exec(curl);
  expect(url, `no raw URL for ${REPO} in: ${curl}`).toBeTruthy();
  expect(out, `no -o target in: ${curl}`).toBeTruthy();
  return { repoFile: url![1], savedAs: out![1] };
}

describe('F3: Ward your agent snippets run files that exist', () => {
  it('the MCP config runs the file its curl line saves, and that file is in the repo bin/', () => {
    const server = JSON.parse(MCP_JSON).mcpServers.graveward;
    expect(server.command).toBe('node');
    expect(server.args).toEqual(['.kiro/graveward-mcp.mjs']);
    const { repoFile, savedAs } = downloaded(MCP_CURL_LINE);
    expect(repoFile).toBe('bin/graveward-mcp.mjs');
    expect(existsSync(join(repoRoot, repoFile))).toBe(true);
    expect(savedAs).toBe(server.args[0]);
    expect(basename(savedAs)).toBe(basename(repoFile));
  });

  it('the hook runs the file its curl line saves, and that file is in the repo bin/', () => {
    const command: string = JSON.parse(HOOK_JSON).hooks[0].action.command;
    const { repoFile, savedAs } = downloaded(CURL_LINE);
    expect(existsSync(join(repoRoot, repoFile))).toBe(true);
    expect(command.split(' ')[1]).toBe(savedAs);
  });
});
