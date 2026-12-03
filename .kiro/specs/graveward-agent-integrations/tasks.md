# Implementation Plan: graveward-agent-integrations

Validation footer for each task group: `node scripts/gate.mjs` (build, tests, live smoke), plus
`npx prettier --check <changed files>`. Never run Prettier on `eval/`.

## Tasks

- [x] 1. Make core bundle-safe
  - [x] 1.1 Replace the data loader's file reads with `readDataFile`
    - Add the `__GRAVEWARD_DATA__` define check; fall back to `fs` outside the bundle.
    - _Implements Req 1.3_
  - [x] 1.2 Unit test for `readDataFile` fallback and define path
    - _Implements Req 1.3, 7.1_

- [x] 2. CLI hook and data source seam
  - [x] 2.1 `packages/cli/src/data-source.ts` with `GRAVEWARD_FIXTURE_MAP` support
    - _Implements Req 7.2_
  - [x] 2.2 `packages/cli/src/hook.ts` with pure `decideHook`
    - _Implements Req 2 (hook), 7.2, 7.3_
  - [x] 2.3 Point `main.ts` at `createDataSource` and `decideHook`
    - _Keeps existing check and scan behaviour_
  - [x] 2.4 Hook unit, property and process tests
    - Sample fixture `packages/cli/test/fixtures/sample-nodemailer-pro.json`, labelled as a sample.
    - _Implements Req 7.2, 7.3_

- [x] 3. MCP server package
  - [x] 3.1 Install `@modelcontextprotocol/sdk`; create `packages/mcp` package and tsconfig
    - _Implements Req 2.1_
  - [x] 3.2 `format.ts` and `tools.ts` handlers (check, scan, suggest)
    - _Implements Req 2.2 to 2.5_
  - [x] 3.3 `context.ts`, `server.ts` (zod schemas) and `main.ts` (stdio)
    - _Implements Req 2.1, 2.5_
  - [x] 3.4 Handler tests against `FixtureDataSource` and format tests
    - _Implements Req 7.1_

- [x] 4. Bundles
  - [x] 4.1 Install esbuild; write `scripts/bundle.mjs`; add `npm run bundle`
    - _Implements Req 1.1, 1.2, 1.3_
  - [x] 4.2 Build `bin/graveward.mjs` and `bin/graveward-mcp.mjs`; smoke test each with `node`
    - _Implements Req 1.1, 1.2, 1.4_

- [x] 5. Dogfood configuration
  - [x] 5.1 `.kiro/hooks/graveward-guard.json` (exact contents from the brief)
  - [ ] 5.2 `.kiro/settings/mcp.json` — BLOCKED: write refused by permission rule `kiro-scope` (deny fs_write). Not bypassed.
  - [x] 5.3 `.kiro/agents/dependency-warden.md` and `judge-auditor.md`
    - _Implements Req 5_

- [x] 6. Kiro Power
  - [x] 6.1 `plugin.json`, `skills/choosing-npm-dependencies/SKILL.md`, `mcp.json`
  - [x] 6.2 `dev.kiro/INSTRUCTIONS.md` and `dev.kiro/steering/dependency-hygiene.md`
    - _Implements Req 4_

- [x] 7. CI and sharing
  - [x] 7.1 `.github/workflows/graveward.yml` and root `action.yml`
  - [x] 7.2 `README.md` quick start: bundles, MCP path, hook, power, Action
    - _Implements Req 6_

- [x] 8. Acceptance
  - [x] 8.1 `node scripts/gate.mjs` exits 0
  - [x] 8.2 Piped `npm install nodemailer-pro` payload exits 2 against the live registry
  - [x] 8.3 Remove temporary files; confirm `git status` lists only intended changes
    - _Implements Req 8_
