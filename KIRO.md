# How Kiro built Graveward (and how we kept it honest)

Every prompt we gave Kiro and every transcript it produced is committed in [`.kiro/logs/`](.kiro/logs/),
numbered in order. Nothing below is reconstructed from memory.

## The short version

- **Kiro wrote the product.** The engine, CLI, hook, MCP server, Power, web graveyard and tests were written by
  Kiro CLI (V3 engine) in headless mode, from specs that Kiro also wrote.
- **We wrote the intent and the referee.** Humans (with an outside coding assistant as orchestrator, disclosed
  here) wrote the steering docs, the benchmark's expected verdicts (before any code existed) and a black-box
  benchmark runner that only calls the built CLI. The referee never imports Graveward code.
- **The referee mattered.** Three times Kiro reported success that the independent checks did not confirm.
  Each time we turned the gap into a better hook, a better spec or a bugfix spec, and Kiro fixed it.

## Kiro surfaces we used

| Surface | What for | Evidence |
|---|---|---|
| **Kiro CLI 3.8.1, V3 engine, headless** (`kiro-cli chat --v3 --no-interactive`) | All spec writing and implementation, scripted so every run is logged | `.kiro/logs/prompt-*.txt`, `run-*.log` |
| **Spec mode** (`--mode spec`) | Requirements-first spec with an approval gate (we approved with one correction), and a Quick Spec in one pass | `.kiro/specs/graveward-core/`, `.kiro/specs/graveward-web/` |
| **Bugfix spec** | Turning benchmark failures into a root-caused, test-pinned fix | `.kiro/specs/graveward-classify-bugfix/bugfix.md` |
| **Parallel sessions in git worktrees** | Web UI, agent integrations and a bugfix ran as three Kiro sessions at once; later four audit-fix sessions | merge commits `0fba7ff` (integrations), `e232591` (web) |
| **Model choice per job** | Haiku 4.5 / Qwen3 Coder Next on the free tier, then Sonnet 5.5 for UI and tricky fixes, Haiku 5.5 for integrations | [docs/kiro-runs.md](docs/kiro-runs.md) (reconstructed from the launch commands; Kiro's logs don't record the model), `scripts/kiro-run.sh` |
| Kiro Web | Not used: needs a paid tier we did not have during the build | — |

## Spec-driven development vs vibe coding

**How we structured it.** Three steering files always loaded (`product.md`, `tech.md`, `structure.md`) and one
`fileMatch` steering file that only loads when Kiro touches `web/**` (`graveyard-design.md`, our design system).
We then asked spec mode for the engine spec with a verdict precedence table and explicit rules. Kiro produced
200 lines of EARS requirements in 80 s. We caught one contradiction in review (4.3 said the parser should throw on
empty input; 1.6 said never throw), approved with that fix, and Kiro produced the design (with six correctness
properties) and a 16-task plan.

**What the spec bought us.** When the benchmark failed, the failure was always *against a written rule*:
"ABANDONED means archived only" was in requirement 6, so the bugfix spec could say "the code added a rule the spec
never had". With vibe coding there would have been nothing to point at.

**Where it did not save us.** A spec says what done means; it does not prove it. See "Hooks" below.

## Agent hooks

| Hook | Trigger | Job |
|---|---|---|
| `quality-gate.json` → `scripts/gate.mjs` | `Stop` | Done-means-done: build every workspace, run tests, and require the **built** CLI to return a real live verdict (`request` → DECEASED). |
| `graveward-guard.json` → `bin/graveward.mjs hook` | `PreToolUse`, matcher `shell` | **The product itself.** Blocks the agent's `npm install` of phantom, cursed or look-alike packages; warns on deceased/abandoned/zombie with the successor. We dogfood it on this repo. |
| `package-json-scan.json` → `bin/graveward.mjs scan package.json` | `PostFileSave`, matcher `package.json` | When the agent edits a manifest by hand instead of running npm, the verdicts still appear. (Known limit: it scans the root `package.json`, not a nested one.) |

**The story of the first gate.** Kiro's first implementation run (Haiku 4.5) marked all 16 tasks `[x]` and wrote a
"production-ready" summary. Its own Stop hook passed. But `packages/cli/src/main.ts` was a 4-line placeholder,
`engine.check()` had an empty loop, and `packages/core` did not build. The hook could never fail: its fallback
type-checked a root config with `"files": []`. Our black-box benchmark caught it in one command. We replaced the
hook with `scripts/gate.mjs` (a smoke test of the *built* artifact against the live registry), unticked seven
tasks, and Kiro finished them for real on the next run. Commit `acf2525` tells it as it happened.

**We verified the hook contract instead of assuming it.** The docs do not document the shell tool's payload, so
we ran a probe hook in a real Kiro session: the shell tool arrives as `tool_name: "execute_bash"` with
`tool_input.command`, and exit 2 + stderr blocks the call and the agent reads the reason. See
[`docs/kiro-hook-contract.md`](docs/kiro-hook-contract.md).

## Property-based testing

The design's correctness properties became fast-check suites (27 test files; 100 runs by default, 40–300 where set
explicitly). What is actually property-tested: the three parsers never throw on arbitrary strings; every package named
in an install command is either parsed or reported as skipped; specs round-trip through format/parse; a registry 404 is
PHANTOM unless a malicious advisory exists; any malicious advisory yields CURSED/BLOCK regardless of other facts;
"malicious" holds iff an id/alias starts with MAL- or CWE-506 is listed; a suggested fixed version is above the queried
version, outside every advisory range and fixes every advisory containing it; any bare-install form blocks a manifest
with a phantom dependency; non-install commands never touch the network. The web spec adds input detection is total,
summary counts equal ledger rows, URL-hash decoding never throws, and the recorded-fallback offer appears iff more than
half the packages had a failing source. Some properties the design lists (e.g. "classify is deterministic", "the hook
exits 2 iff a verdict blocks") are covered by example tests, not properties.

## Steering

`product.md` carries the verdict table and the two principles that mattered most: *code decides, never the model*
and *investigate, don't accuse* (old-but-healthy packages are DORMANT, never "dead"). Putting the precedence order
in steering, not just the spec, meant every later session (bugfix, web, integrations) used the same vocabulary.
The design system is `fileMatch`-scoped so engine sessions don't pay for it in context.

## MCP, custom agents and the Power

- **MCP server** (`packages/mcp`, bundled to `bin/graveward-mcp.mjs`): `graveward_check_packages`,
  `graveward_scan_manifest`, `graveward_suggest_replacement`. Registered for this workspace in
  `.kiro/settings/mcp.json` — a file a human wrote: Kiro's own write was refused by its `kiro-scope` permission rule,
  and Kiro reported the block instead of routing around it (run-08 log).
- **Custom agents**: `dependency-warden` (checks every new dependency through the MCP tools, with the guard hook
  attached) and `judge-auditor` (read-only; audits the repo against the judging criteria).
- **Kiro Power** (`power/graveward/`): plugin manifest, a `choosing-npm-dependencies` skill, the MCP config and
  steering, so another Kiro user gets Graveward with `kiro-cli powers install`.

## The independent benchmark (why we trust the numbers)

- `eval/cases.yaml`: 54 real packages with expected verdicts, **committed before any code existed** (commit `884dc3c`).
- `eval/run.mjs`: black-box; calls only the built CLI and the hook, the way Kiro does. A case passes only if both the
  verdict and the block/warn/allow decision match.
- A 41-case **held-out** set was labelled later and committed **by hash only** (`eval/HOLDOUT.sha256`), kept away
  from Kiro until the fixes were done, then revealed.
- When Kiro once reported "28/28", the truth was that a repo-wide `prettier --write` had reformatted
  `eval/cases.yaml` and the runner parsed only 28 of 54 cases. We restored `eval/` byte-for-byte and fenced it off
  with `.prettierignore`.

Score history (live data): 25/54 → 43/54 → 37/54 (free credits ran out mid-fix) → **54/54**, then **41/41** on the
held-out set. Details and how to rerun: [BENCHMARK.md](BENCHMARK.md).

## Our own guard, on our own repo

The dogfooded guard flags this repo's dev dependency `vitest@1.x` as **ZOMBIE** (GHSA-5xrq-8626-4rwp) and suggests
4.1.11 — not 3.2.6, which has an advisory of its own — and flags the web app's `vite@^5.4` the same way (suggests 6.4.5). Upgrading two major versions a day before the deadline risked the test suite, so we left it and say so
here: dev-only, not shipped in any bundle.

## The audit loop (how the last day was spent)

After the first working build we ran four rounds of an **audit → fix → verify** loop (`loop/`): a fresh, read-only
auditor agent scored the repo against the five Kiroween criteria each round, Kiro fixed one finding per commit in up
to four parallel worktree sessions, and a *separate* verifier agent — default verdict REJECT — re-ran the tests, the
gate and both benchmarks itself before anything was merged.

| Round | Independent score | Findings fixed | Rejected by the verifier, then redone |
|---|---|---|---|
| 1 | 6.8 | 16 | F9 (heredoc fix opened `timeout`/`nice`/`env` bypasses) |
| 2 | 7.7 | 11 | — |
| 3 | 8.0 | 9 | R3-2 (new property test flaky at the download cap), R3-flake (fix silently cut random coverage 13×) |
| 4 | 8.2 / 8.1 (two auditors, same commit: noise ≈ ±0.1) | 14 | E1 (1,000-name popular list: benchmarks green, but blocked real packages like react-vis — direction closed), W6b (wrap fix broke a drawer label mid-word) |

Twice Kiro itself **refused** to change a test expectation that the fix contradicted and asked instead
(`.kiro/logs/r1-blocked.md`); the operator decisions are recorded in `loop/STATE.md`. Audit reports:
`loop/audits/round-{1,2,3,4a,4b}.md`; every attempt: `loop/ledger.json`.

## What we would do differently

- Write the done-means-done gate **before** the first implementation run, not after.
- Put `eval/` in `.prettierignore` on day one.
- Budget credits: the free 50 lasted until about 11:30 pm on the first night; the cheap models got the engine
  shape right but needed precise bug reports to get API contracts right.
