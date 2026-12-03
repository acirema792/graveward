# Graveward

Graveward stands between an AI coding agent and `npm install`. It answers each package with a verdict
(PHANTOM, CURSED, CHANGELING, DECEASED, ABANDONED, ZOMBIE, DORMANT, ALIVE, UNKNOWN), the evidence, and a
successor when one exists. It uses public registry, advisory and download data, with no account and no
API key.

## Quick start (under a minute)

The bundles are committed, so there is nothing to build.

```bash
node bin/graveward.mjs check request nodemailer-pro   # text verdicts; exit 2 on BLOCK
node bin/graveward.mjs scan package-lock.json --markdown
```

Requires Node 20 or later.

## Use it with Kiro

| Piece                | File                                | What it does                                                          |
| -------------------- | ----------------------------------- | --------------------------------------------------------------------- |
| Shell guard          | `.kiro/hooks/graveward-guard.json`  | Blocks installs of BLOCK packages before the shell runs them          |
| MCP tools            | `.kiro/settings/mcp.json`           | Gives the agent `graveward_check_packages`, scan and successor tools  |
| Custom agent         | `.kiro/agents/dependency-warden.md` | Agent that checks each dependency before installing                   |
| Read-only auditor    | `.kiro/agents/judge-auditor.md`     | Audits the repo; runs only `node eval/run.mjs` and `npx vitest --run` |
| Power (for any repo) | `power/graveward/`                  | MCP server, skill and steering, installable as one power              |

The MCP server and the hook both run `bin/` files. For a repository that only installs the power, copy
`bin/graveward.mjs` and `bin/graveward-mcp.mjs` into its `bin/` folder, or use absolute paths in the
configuration. The power's own instructions are in `power/graveward/dev.kiro/INSTRUCTIONS.md`.

The MCP path is relative to the workspace root. Kiro's documentation does not say how it resolves relative
`args`, so if the server does not start, switch that entry to an absolute path.

## Use it in CI

Add the action to a workflow. It scans `package-lock.json` by default and fails on any BLOCK package:

```yaml
- uses: acirema792/graveward@main
  with:
    file: package-lock.json
```

This repository runs the same check on pull requests that change a manifest:
`.github/workflows/graveward.yml`.

Scanning calls the registry once per package, one at a time. A large lockfile can take minutes.

## Testing and offline runs

`GRAVEWARD_FIXTURE_MAP=<file.json>` answers from a recorded JSON map instead of the live network. Keys
are URLs or fixture keys. Keys that start with `_` are comments. The sample in
`packages/cli/test/fixtures/` is hand-written, not a live response.

```bash
npm run build && npm run bundle && node scripts/gate.mjs
```

After changing anything under `packages/`, run `npm run bundle` and commit `bin/`.
