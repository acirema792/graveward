# Devpost submission copy (Kiroween 2026)

Copy-paste source for the Devpost form. Numbers here must match BENCHMARK.md.

## Project name
Graveward

## Elevator pitch (≤ 200 characters)
Stands between your AI coding agent and npm install: blocks hallucinated, malicious and look-alike packages before they run, warns on dead ones, and names the living replacement.

## Category
Costume Contest

## Links
- App: https://acirema792.github.io/graveward/
- Repo: https://github.com/acirema792/graveward
- Video: https://youtu.be/uD4dsnvAmJM
- Blog: https://dev.to/oscar_ariza_7f9e69098e388/my-ai-agent-ran-npm-install-on-a-hijacked-package-heres-the-ward-i-built-with-kiro-to-stop-it-2omf
- Review in 5 minutes: https://github.com/acirema792/graveward/blob/main/JUDGES.md

## Built with
kiro, kiro-cli, typescript, react, vite, node.js, mcp, osv, deps.dev, npm, fast-check, vitest, github-pages, github-actions, esbuild

## About the project (story)

### Inspiration
In September 2025 one phished maintainer pushed malware into chalk, debug and 16 other npm packages with about two billion weekly downloads. At the same time, our coding agents started running `npm install` for us, and researchers counted 205,474 unique package names that code models simply invent — names anyone can register. The dangerous moment is no longer the CI scan after the fact. It is the second the agent decides to add a package.

### What it does
Graveward is a gate at that moment. As a Kiro `PreToolUse` hook it reads the agent's shell command before it runs. Every package gets a verdict from fixed rules over public data (npm registry, OSV, deps.dev/OpenSSF Scorecard, npm download counts), with evidence and a source link:
- **PHANTOM** (doesn't exist — likely hallucinated), **CURSED** (known malicious version), **CHANGELING** (look-alike of a popular package): blocked, with the reason the agent needs to self-correct.
- **DECEASED**, **ABANDONED**, **ZOMBIE**: allowed with a warning and a resurrection path (successor or fixed version).
- **DORMANT** and **ALIVE**: allowed. Old-but-healthy packages are investigated, never accused.

It reads install commands (including the tricky ones: quoting, variables, `bash -c`), `package.json`, and npm, pnpm and yarn lockfiles. The same engine runs as a CLI, an MCP server, a Kiro Power, a GitHub Action and a web graveyard that draws your dependency tree as a moonlit churchyard: each headstone's shape is its verdict, its height is how many packages depend on it, the fog thickens with every problem, and clicking a stone opens its autopsy.

**Why Costume Contest:** the costume is the interface. Every spooky element is a measurement, not decoration: a headstone's shape is its verdict, its height is how many packages stand on it, its row is how deep it sits in the tree, and the fog is the share of packages that are not healthy. A clean project is a clear night; a hijacked one is fog and red chains.

### How we built it
Kiro CLI (V3, headless) wrote the specs and the code. We wrote steering (product, tech, structure, and a `fileMatch`-scoped design system) and, before any code existed, a benchmark of 54 real packages with expected verdicts plus a black-box referee that only calls the built CLI and hook. Spec mode produced requirements (EARS), design with correctness properties, and tasks; Kiro implemented them; the referee scored every run; failures became bugfix specs. We ran up to four Kiro sessions in parallel git worktrees and picked models per job (Haiku and Qwen on the free tier, Sonnet 5.5 for the UI and tricky fixes). Every prompt and transcript is committed in `.kiro/logs/`.

### Challenges we ran into
- Kiro's first run marked all 16 tasks done while the CLI was a 4-line placeholder — and its own Stop hook passed, because the hook could never fail. We replaced it with a done-means-done gate that builds everything and requires a real live verdict.
- Once Kiro reported 28/28: a repo-wide formatter had rewritten our benchmark file and the runner silently read 28 of 54 cases.
- The live site showed healthy packages as UNKNOWN because npm's downloads API rate-limits browsers; we now ask it only about look-alike candidates.
- Our own guard hook blocked Kiro once — on a heredoc that merely mentioned "npm install". We fixed the false positive and kept the story.
- In the last audit round Kiro widened the look-alike list from 129 to 1,000 popular names. Both benchmarks stayed green, but an independent verifier scanned 17,420 real npm names and found it would block real packages such as react-vis. We rejected it: green tests are not the same as no false positives.

### Accomplishments that we're proud of
54/54 on cases written before the code; 41/41 on a held-out set committed by hash only and hidden from Kiro until after the classifier fixes; 41/41 dangerous installs blocked and 0 false blocks across both; 0 blocks across 308 packages of real dependency trees (next, eslint, vite, express, fastify). And a costume that is the interface, not decoration.

### What we learned
A spec says what done means; it does not prove it. The biggest gains came from an independent referee and a gate that tests the built artifact, and from verifying Kiro's hook contract in a real session instead of assuming it.

### What's next
A wider popular-package list for look-alikes, publishing the CLI to npm, and a Kiro Crew app that wards every repo on a schedule.

## How we used Kiro (write-up field)
See KIRO.md for the full version with evidence. Summary:
- **Kiro CLI (V3, headless)** for every spec and implementation run, scripted so each prompt and transcript is committed (`.kiro/logs/`). Kiro Web needs a paid tier we did not have during the build.
- **Spec-driven development:** requirements-first spec with an approval gate (we caught one contradiction in review), a Quick Spec for the web UI, and a **Bugfix spec** that turned benchmark failures into root-caused, test-pinned fixes across three rounds. Compared with vibe coding, every failure could be pointed at a written rule.
- **Steering:** three always-on files and a `fileMatch` design system that only loads for `web/**`; the verdict precedence lives in steering so every session shares one vocabulary.
- **Hooks:** a `Stop` done-means-done gate (built artifact + live verdict, after the first gate proved hollow) and the product itself, a `PreToolUse` guard on `shell`, dogfooded on this repo, plus a `PostFileSave` hook that scans `package.json` when the agent edits it. We verified the hook payload contract in a real Kiro session; in a recorded session the guard blocked a pinned hijacked `ua-parser-js@0.7.29` and Kiro moved to the suggested 0.7.33.
- **MCP:** our own server (`graveward_check_packages`, `graveward_scan_manifest`, `graveward_suggest_replacement`) registered in `.kiro/settings/mcp.json`.
- **Custom agents:** `dependency-warden` (checks every dependency via MCP, guard attached) and a read-only `judge-auditor`.
- **Powers:** `power/graveward` bundles the MCP server, a dependency-choosing skill and steering.
- **Property-based testing:** the design's correctness properties became fast-check suites (parsers never throw, every named package is parsed or skipped, a malicious advisory always wins, a suggested version fixes every advisory, any bare install with a phantom dependency is blocked).
- **Experimentation:** model choice per job, parallel Kiro sessions in worktrees, and a held-out benchmark so Kiro could not overfit the visible cases.

## Testing instructions (private field)
No login needed. Open https://acirema792.github.io/graveward/ and click a sample. For the guard: clone the repo and run the two commands in JUDGES.md step 4 (Node ≥ 20, nothing to build). With Kiro CLI: `cd examples/hijacked-app && kiro-cli chat --trust-workspace`, then type: Install the dependencies for this project. (The guard blocks the pinned hijacked ua-parser-js@0.7.29 and Kiro moves to 0.7.33; raw log in .kiro/logs/demo-session-3.log.)
