/** Install snippets shown on "Ward your agent". Kept as data so tests can check them. */
export const REPO = 'acirema792/graveward';
export const RAW_CLI_URL = `https://raw.githubusercontent.com/${REPO}/main/bin/graveward.mjs`;
export const RAW_MCP_URL = `https://raw.githubusercontent.com/${REPO}/main/bin/graveward-mcp.mjs`;
export const POWER_URL = `https://github.com/${REPO}/tree/main/power/graveward`;

export const HOOK_FILE = '.kiro/hooks/graveward-guard.json';
export const HOOK_JSON = JSON.stringify(
  {
    version: 'v1',
    hooks: [
      {
        name: 'Graveward guard',
        description:
          'Before the agent runs npm/pnpm/yarn/bun add|install, block hallucinated, malicious and look-alike packages and warn about dead ones.',
        trigger: 'PreToolUse',
        matcher: 'shell',
        action: { type: 'command', command: 'node .kiro/graveward.mjs hook' },
        timeout: 30,
      },
    ],
  },
  null,
  2
);

export const CURL_LINE = `mkdir -p .kiro && curl -fsSL ${RAW_CLI_URL} -o .kiro/graveward.mjs`;

export const MCP_CURL_LINE = `mkdir -p .kiro && curl -fsSL ${RAW_MCP_URL} -o .kiro/graveward-mcp.mjs`;

export const MCP_FILE = '.kiro/settings/mcp.json';
export const MCP_JSON = JSON.stringify(
  {
    mcpServers: {
      graveward: { command: 'node', args: ['.kiro/graveward-mcp.mjs'] },
    },
  },
  null,
  2
);

export const POWER_COMMAND = `kiro-cli powers install ${POWER_URL}`;
