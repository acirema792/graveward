# Design: graveward-agent-integrations

## Overview

Two esbuild bundles wrap the existing engine. The CLI bundle gains a `hook` decision module and a
fixture-map seam for tests. A new `packages/mcp` workspace exposes the engine as three MCP tools.
Kiro configuration, the power, the agents and the GitHub workflow are plain files that point at the
bundles.

```
packages/core  ──(alias)──┐
packages/cli/src/main.ts ─┤─ esbuild ─> bin/graveward.mjs       (CLI + hook)
packages/mcp/src/main.ts ─┤─ esbuild ─> bin/graveward-mcp.mjs   (MCP, stdio)
                          └─ define: __GRAVEWARD_DATA__ = successors.json + popular.json
```

## Decisions

| Question                                   | Choice                                                                                                                                                                      | Why                                                                                                                                                                                                               |
| ------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| How does the bundle get the data files?    | esbuild `define` injects both JSON files as `__GRAVEWARD_DATA__`. `loader.ts` reads that first and falls back to `fs`.                                                      | The old loader resolves `src/data` relative to `__dirname`, which is wrong inside `bin/`. `define` needs no plugin and no runtime file.                                                                           |
| How does the bundle reach core?            | esbuild `alias` maps `graveward-core` to `packages/core/src/index.ts`.                                                                                                      | The bundle does not depend on `dist/` being built first.                                                                                                                                                          |
| How do tests inject fixtures into the bin? | Env var `GRAVEWARD_FIXTURE_MAP=<json file>`. The file maps URL or fixture key to body. Both bins honour it. Unset means live HTTP.                                          | A child process cannot receive an in-memory data source. The seam is explicit and documented, and the sample file is labelled as a sample.                                                                        |
| Where does hook logic live?                | `packages/cli/src/hook.ts`, a pure `decideHook(stdinText, dataSource)` returning `{exitCode, stderr}`.                                                                      | Unit and property tests can call it without a process.                                                                                                                                                            |
| Install detection in the hook              | `parseInstallCommand(cmd).specs.length > 0`. The regex prefilter is removed.                                                                                                | The regex matched `npm info` (as `npm i`). Using the parser makes "no install specs" equal "no network".                                                                                                          |
| Hook exit codes                            | BLOCK → exit 2, stderr lists verdicts and successors. WARN → exit 0, stderr note. Error → exit 0 with a stderr note (fail open, as the existing hook does).                 | Exit 2 is the documented block. Kiro's docs say other codes warn the user and allow the call. Exit 0 with stderr for WARN is the least surprising choice, and whether the agent sees that text is not documented. |
| MCP SDK API                                | `@modelcontextprotocol/sdk` `McpServer` with `registerTool`, zod input schemas, `StdioServerTransport`.                                                                     | The high-level API validates inputs and produces tool errors.                                                                                                                                                     |
| Manifest path safety                       | `path.resolve(root, input)` must stay inside `root`. The basename must be `package.json` or `package-lock.json`. Files above 5 MB are rejected.                             | Prevents an agent from reading arbitrary files through the tool.                                                                                                                                                  |
| Agent hook matcher                         | `shell`, as in the product brief and the verified contract. The Kiro docs say `shell` matches `execute_bash` and `execute_pwsh`.                                            | Matches the hook file the user specified.                                                                                                                                                                         |
| MCP path in `.kiro/settings/mcp.json`      | Relative `bin/graveward-mcp.mjs`. The docs are silent on `args` paths. The hook already uses a relative path, and the probe showed Kiro runs hooks from the workspace root. | Documented assumption. If the MCP server does not start, use an absolute path. Noted in the README.                                                                                                               |

## Components

### 1. Core data loader (`packages/core/src/data/loader.ts`)

```ts
declare const __GRAVEWARD_DATA__: Record<string, string> | undefined;
function readDataFile(file: string): string {
  if (typeof __GRAVEWARD_DATA__ !== 'undefined' && __GRAVEWARD_DATA__?.[file] !== undefined)
    return __GRAVEWARD_DATA__[file];
  return readFileSync(join(DATA_DIR, file), 'utf8');
}
```

Both loaders call `readDataFile`. Behaviour outside the bundle is unchanged.

### 2. Bundle script (`scripts/bundle.mjs`, `npm run bundle`)

Calls esbuild twice with `bundle`, `platform: node`, `format: esm`, `target: node20`, the alias and
the define above, and a `#!/usr/bin/env node` banner. Adds a `createRequire` banner only if a
dependency needs CommonJS `require`.

### 3. CLI (`packages/cli/src/`)

- `data-source.ts`: `createDataSource(env)`. If `GRAVEWARD_FIXTURE_MAP` is set, it reads the JSON file and calls `registerFixture(key, body)`. Otherwise it returns `LiveHttpDataSource`.
- `hook.ts`: `decideHook(input: string, makeDataSource: () => DataSource): Promise<HookDecision>`.
  - Parses JSON. Reads `tool_input.command`, or `tool_input` when it is a string.
  - `parseInstallCommand(cmd).specs` empty → `{exitCode: 0, stderr: ''}`. The data source is not created.
  - Otherwise runs `scanCommand`. Any BLOCK → exit 2 with a stderr block listing `spec: VERDICT (evidence) Try: successor`. Otherwise any WARN → exit 0 with a `Graveward warning:` stderr block. Otherwise exit 0.
  - Any exception → exit 0 and a `Graveward error:` line on stderr.
- `main.ts`: dispatches `check`, `scan`, `hook`. The existing exit code rules are kept.

### 4. MCP server (`packages/mcp/src/`)

- `context.ts`: `{ dataSource: DataSource; workspaceRoot: string; readFile(path): string }`.
- `tools.ts`: three handlers, each `(input, ctx) => Promise<ToolResult>`. `ToolResult = {text: string; isError?: boolean}`. Pure of the transport, so they can be unit-tested.
- `format.ts`: `formatCheck`, `formatScan`, `formatSuggestion`. Pure functions.
- `server.ts`: `createServer(ctx)` registers the three tools with zod schemas.
- `main.ts`: builds the context from env (`GRAVEWARD_WORKSPACE`, default `process.cwd()`; `GRAVEWARD_FIXTURE_MAP`), and connects `StdioServerTransport`.

`graveward_scan_manifest` steps: validate the path string → resolve inside root → check the basename → read with a 5 MB cap → parse with `parsePackageJson` or `parsePackageLock` and return a tool error on `error` → `scanFile` → format.

`graveward_suggest_replacement` steps: `parseSpec(name)` → if the curated map has the name, return it with `sourceUrl` and `reason` → otherwise `check([name])` and return the successor from the result, if any → otherwise "no known successor".

### 5. Kiro configuration

- `.kiro/hooks/graveward-guard.json`: the hook from the brief.
- `.kiro/settings/mcp.json`: `mcpServers.graveward` with `command: "node"`, `args: ["bin/graveward-mcp.mjs"]`, and `autoApprove` for the three tools.
- `.kiro/agents/dependency-warden.md` and `judge-auditor.md`. Front matter uses the documented fields: `name`, `description`, `model`, `tools`, `resources`, `includeMcpJson`, `hooks` (array of `{name, trigger, matcher, action: {type, command}}`), `permissions.rules`, `excludedTools`.
- `power/graveward/`: `plugin.json`, `skills/choosing-npm-dependencies/SKILL.md`, `mcp.json`, `dev.kiro/INSTRUCTIONS.md`, `dev.kiro/steering/dependency-hygiene.md`.

### 6. GitHub

- `.github/workflows/graveward.yml`: `pull_request` with `paths` for both manifests. Steps: checkout, setup-node 20, `node bin/graveward.mjs scan package-lock.json --markdown >> "$GITHUB_STEP_SUMMARY"`. The step fails on exit 2 because the shell returns the exit status of `node`.
- `action.yml`: composite. Inputs `file` (default `package-lock.json`). Runs `node "${{ github.action_path }}/bin/graveward.mjs" scan "$FILE" --markdown >> "$GITHUB_STEP_SUMMARY"`. The file path goes through an env var, not direct interpolation.

## Error handling

- Data source failures become UNKNOWN verdicts (existing behaviour). Tool results carry them as evidence.
- The MCP handlers catch exceptions and return `isError: true`.
- The hook fails open on internal errors, as before, and prints the reason to stderr.

## Testing

| Layer           | Test                                                                                                                                                                                                                                              | Data                                                                                                 |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| MCP handlers    | `packages/mcp/test/tools.test.ts`: check, scan (temp dir), suggest, error cases                                                                                                                                                                   | `FixtureDataSource` with the registry, downloads and OSV fixtures for `request` and `nodemailer-pro` |
| Formatting      | `packages/mcp/test/format.test.ts`                                                                                                                                                                                                                | Plain objects                                                                                        |
| Hook decision   | `packages/cli/test/hook.test.ts`: BLOCK, WARN, install-less commands, malformed JSON                                                                                                                                                              | Inline registry documents                                                                            |
| Hook property   | `packages/cli/test/hook.property.test.ts` (fast-check): generated commands with no install specs → exit 0, data source never called                                                                                                               | Spy data source that throws                                                                          |
| Hook process    | `packages/cli/test/hook-process.test.ts`: spawns `bin/graveward.mjs hook` with a captured payload and `GRAVEWARD_FIXTURE_MAP`, and checks exit 2 and PHANTOM. A non-install command runs with a `--import` preload that replaces `fetch` to fail. | `packages/cli/test/fixtures/sample-nodemailer-pro.json` (labelled sample)                            |
| Live acceptance | Manual piped command in the done criteria, plus `scripts/gate.mjs`                                                                                                                                                                                | Live registry                                                                                        |

## Risks

- Scanning a large lockfile calls the data sources one package at a time. Large lockfiles will take minutes. This is a known limit, and the Action timeout is 6 hours by default.
- The MCP `args` path and the agent `permissions` semantics come from docs that do not fully specify them. They are documented assumptions.
- The bundles are committed. A source change without `npm run bundle` leaves them stale. The release step must rebuild them.
