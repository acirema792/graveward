---
inclusion: always
---

# Product: Graveward

**One line:** Graveward stands between your AI coding agent and `npm install`, so nothing dead, cursed or imaginary gets into `node_modules`.

## Problem

- AI coding agents now run `npm install` themselves. LLMs hallucinate package names; attackers register those names ("slopsquatting").
- npm had repeated takeovers and worms in 2025 (hijacked popular packages, self-spreading malware). A malicious version can land minutes after publish.
- Projects quietly depend on deprecated and abandoned packages that will never get a security fix.
- Existing scanners run after the fact, in CI, on a lockfile. The dangerous moment is earlier: when the agent decides to add a package.

## Users

1. A developer pairing with Kiro (or any agent) who wants the agent to stop adding junk dependencies.
2. A team lead who wants a PR gate on dependency changes.
3. Anyone curious how haunted their existing project is (web graveyard).

## Surfaces (all share one engine)

1. **Kiro hook** (`PreToolUse` on shell): intercepts `npm/pnpm/yarn/bun add|install <pkgs>` run by the agent, blocks or warns, and tells the agent what to use instead.
2. **MCP server** (`graveward`): tools an agent calls before choosing a dependency.
3. **Kiro Power**: bundles the MCP server, the hook and a steering file so any Kiro user gets it in one install.
4. **CLI** (`graveward`): `check <specs…>`, `scan <package.json|package-lock.json>`, `hook` (reads Kiro hook JSON on stdin). Exit codes for CI.
5. **Web graveyard** (GitHub Pages, static, no backend): paste a package.json, lockfile, install command or GitHub URL; see the tree as a moonlit graveyard plus an accessible ledger table.

## Verdicts (the spooky names ARE the function)

| Verdict    | Meaning                                                                                                              | Default action                                |
| ---------- | -------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| PHANTOM    | Name does not exist on npm (likely hallucinated; anyone can register it)                                             | BLOCK                                         |
| CURSED     | This version is known malicious (OSV MAL-* id/alias, or CWE-506), or npm replaced it with a security holding package | BLOCK                                         |
| CHANGELING | Look-alike of a popular package (edit distance / confusable) that is young or obscure                                | BLOCK, suggest the real one                   |
| DECEASED   | The package's latest version is deprecated by its author                                                             | WARN, suggest successor                       |
| ABANDONED  | Source repo archived, or no release in ≥ 36 months and repo inactive                                                 | WARN, suggest successor if known              |
| ZOMBIE     | Package alive, but this version is deprecated or has known vulnerabilities with a fix                                | WARN, suggest fixed version                   |
| DORMANT    | Old but no negative evidence (finished packages like `ms`) — inconclusive, never accused                             | ALLOW with note                               |
| ALIVE      | Maintained, no known problems                                                                                        | ALLOW                                         |
| UNKNOWN    | Data source failed                                                                                                   | ALLOW with warning (configurable fail-closed) |

## Principles

- **Code decides, never the model.** Verdicts come from deterministic rules over registry/advisory data. Every verdict carries its evidence (field, value, source URL).
- **Investigate, don't accuse.** When signals are weak, say DORMANT/UNKNOWN, not dead.
- **Resurrection path for every warning:** a successor (from the deprecation message, a curated map with sources, or the OSV fixed version).
- **Honest UI:** samples are labelled as samples; recorded snapshots are labelled as recorded with their date.
- Free, no account, no API key needed for any surface.
