# Requirements: graveward-agent-integrations

## Introduction

Graveward already has an engine (`packages/core`), a CLI (`packages/cli`) and a web graveyard. This
feature connects the engine to AI coding agents. A Kiro user, or any MCP-capable agent, should get
dependency checks in under a minute, with no build step and no API key. This repo dogfoods the
integration: its own Kiro hook, MCP server, custom agents and GitHub Action use the same bundles that
ship to users.

Out of scope: `web/` and `eval/` (not touched), new verdict rules, and changes to classification.

## Glossary

- **Bundle**: a single committed ESM file that contains the CLI or the MCP server and every dependency
  except Node built-ins.
- **Hook**: a Kiro `PreToolUse` command hook. It receives the tool call as JSON on stdin.
- **Fixture map**: a JSON file that maps URLs or fixture keys to recorded response bodies. It is used
  for offline tests and labelled as a sample.

## Requirements

### Requirement 1: Single-file bundles

**User story:** As a user, I want to run Graveward without installing or building anything.

1. THE build SHALL produce `bin/graveward.mjs` (CLI, including `hook`) and `bin/graveward-mcp.mjs` (MCP server) by `npm run bundle`.
2. THE bundles SHALL import no runtime package from `node_modules` and SHALL run on Node 20 or later.
3. THE bundles SHALL include the curated `successors.json` and `popular.json` data without reading `src/data/` at runtime.
4. THE bundles SHALL be committed to the repository.

### Requirement 2: MCP server tools

**User story:** As an agent, I want to check packages before I choose a dependency.

1. THE MCP server SHALL run over stdio and expose three tools whose names match `^[a-zA-Z][a-zA-Z0-9_]*$`: `graveward_check_packages`, `graveward_scan_manifest`, `graveward_suggest_replacement`.
2. `graveward_check_packages({specs: string[]})` SHALL return, for each package, the verdict, action, one line of evidence and the successor when one exists. It SHALL also return a one-line instruction: "Do not install BLOCK packages; prefer the successor."
3. `graveward_scan_manifest({path: string})` SHALL scan a `package.json` or `package-lock.json` inside the workspace root. It SHALL return counts per verdict and the BLOCK and WARN items.
4. `graveward_suggest_replacement({name: string})` SHALL return the successor and its provenance URL, or the text "no known successor".
5. Tool results SHALL be compact text. Invalid input, missing files, paths outside the workspace and data source failures SHALL return an MCP tool error (`isError: true`). The server SHALL NOT crash on any of them.

### Requirement 3: Dogfood configuration in this repo

**User story:** As a maintainer, I want this repo to use Graveward on itself.

1. `.kiro/hooks/graveward-guard.json` SHALL contain the PreToolUse hook that runs `node bin/graveward.mjs hook` for shell calls.
2. `.kiro/settings/mcp.json` SHALL register the `graveward` MCP server that runs `bin/graveward-mcp.mjs`.

### Requirement 4: Kiro Power

**User story:** As a Kiro user, I want to install one power and get the MCP server, the steering and the skill.

1. `power/graveward/plugin.json` SHALL contain the metadata given in the product brief, using the Agent Plugins schema.
2. `power/graveward/skills/choosing-npm-dependencies/SKILL.md` SHALL tell the agent to call `graveward_check_packages` before any new npm dependency, never install a BLOCK package, prefer successors, and explain the verdict to the user.
3. `power/graveward/mcp.json` SHALL start the bundled MCP server with `node`. The README SHALL explain the path it expects.
4. `power/graveward/dev.kiro/INSTRUCTIONS.md` SHALL give an overview and copy-paste JSON for the PreToolUse hook. `power/graveward/dev.kiro/steering/dependency-hygiene.md` SHALL hold the steering rules.

### Requirement 5: Custom agents

**User story:** As a maintainer, I want an agent that checks dependencies and an agent that audits the repo without changing it.

1. `.kiro/agents/dependency-warden.md` SHALL use model `auto`, tools `read`, `write`, `shell` and `@graveward`, resources `file://.kiro/steering/**/*.md`, `includeMcpJson: true`, and the Graveward PreToolUse hook. Its prompt SHALL require a check before every install and a report of the verdicts.
2. `.kiro/agents/judge-auditor.md` SHALL be read-only. It SHALL have `read` and `grep` tools, no write tools, and shell permission only for `node eval/run.mjs` and `npx vitest --run`. Its resources SHALL include `README.md`, `eval/*.md` and `.kiro/specs/**`. Its prompt SHALL report gaps with `file:line` evidence and SHALL NOT edit files.

### Requirement 6: CI gate

**User story:** As a team lead, I want a pull request check on dependency changes.

1. `.github/workflows/graveward.yml` SHALL run on pull requests that change `package.json` or `package-lock.json`. It SHALL write the markdown scan to `$GITHUB_STEP_SUMMARY` and fail the job on exit code 2.
2. `action.yml` at the repo root SHALL be a composite action that other repositories can use with `uses: acirema792/graveward@main`.

### Requirement 7: Tests

1. MCP tool handlers SHALL be unit-tested against a fixture data source, with no network access.
2. Running `bin/graveward.mjs hook` with a captured Kiro payload for `npm install nodemailer-pro`, using the fixture map, SHALL exit 2 and write stderr that names PHANTOM.
3. Running `bin/graveward.mjs hook` with a non-install command SHALL exit 0, write nothing to stderr, and make no network request.

### Requirement 8: Live acceptance

1. `node scripts/gate.mjs` SHALL exit 0.
2. Piping the Kiro payload for `npm install nodemailer-pro` into `node bin/graveward.mjs hook` SHALL exit 2 against the live npm registry.
