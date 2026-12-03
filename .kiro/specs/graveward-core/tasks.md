# Implementation Plan: graveward-core

## Overview

Incremental build of the Graveward engine (`packages/core`), the `graveward` CLI (`packages/cli`), and the Kiro PreToolUse hook, as TypeScript ESM in an npm-workspaces monorepo. Order: scaffold → parsers → data sources → rules → engine → CLI/hook → property tests → integration. Every task is verifiable offline with `vitest --run`, `tsc --noEmit`, and Prettier.

**Validation footer (run in every task):**

```bash
npx vitest --run
npx tsc --noEmit
npx prettier --check .
```

## Tasks

- [x] 1. Scaffold npm-workspaces monorepo (done: all sub-tasks ticked)
  - [x] 1.1 Root project and TypeScript base (done: package.json, tsconfig.json, .prettierrc.json, packages/core/package.json, packages/cli/package.json, packages/core/test/smoke.test.ts)
    - Create root `package.json` with `"workspaces": ["packages/*"]`, `"type": "module"`, `engines.node >= 20`; create base `tsconfig.json` (`strict: true`, `target: ES2022`, `module: ES2022`, `moduleResolution: bundler/nodenext`).
    - Create `packages/core/package.json` and `packages/cli/package.json` as workspace packages; `graveward` bin in cli.
    - Add Prettier with default config.
    - _Implements Req 13.1 (environment), tech.md (monorepo, ESM, strict)_
  - [x] 1.2 Test tooling setup (done: package.json, packages/core/package.json, packages/core/test/smoke.test.ts)
    - Install `vitest` and `fast-check` as dev dependencies; add `semver` to `packages/core` dependencies.
    - Add vitest config with `test.include` covering `packages/*/test`; add a trivial smoke test to prove the runner works.
    - _Footer: `npx vitest --run` passes smoke test._

- [x] 2. Core types and spec-token parser (done: all sub-tasks ticked)
  - [x] 2.1 Define core types (`src/types.ts`) (done: packages/core/src/types.ts, packages/core/test/integration.test.ts)
    - `Verdict`, `Action`, `Evidence`, `Spec`, `ParseResult`, `Advisory`, `Facts`, `Successor`, `CheckResult` per design.
    - _Implements Req 6.14 (evidence shape), design "Components and Interfaces"_
  - [x] 2.2 Implement `src/parse/npm-spec.ts` (done: packages/core/src/parse/npm-spec.ts, packages/core/test/npm-spec.test.ts)
    - `parseSpec(raw): Spec | skipped` grammar: `name`, `name@version`, `name@range`, `@scope/name@tag`; `format(spec): string` for round-trip.
    - Unit tests for every grammar form, scoped names, tags, ranges; test skipped detection belongs to install-command parser (task 3).
    - _Implements Req 1.2, 4.1_
  - [x] 2.3 Property tests for spec round-trip (done: packages/core/test/npm-spec.property.test.ts, packages/core/test/generators.ts)
    - **Property 3: Spec round-trip** — `arbitrarySpec` generator; `parseOne(format(spec))` equals `spec` on `{name, range}`.
    - **Validates: Requirements 1.2, 4.1**
  - [x] 2.4 Unit tests + validation (done: packages/core/test/npm-spec.test.ts)
    - Unit tests for `format` on all Spec variants; `_Footer validation steps_` as defined in Overview.

- [x] 3. Install-command parser (done: all sub-tasks ticked)
  - [x] 3.1 Implement `src/parse/install-command.ts` (done: packages/core/src/parse/install-command.ts, packages/core/test/install-command.test.ts)
    - Detect `npm i|install|add`, `pnpm add|install`, `yarn add`, `bun add`; ignore flags `-D`, `--save-dev`, `-E`, `-g`, `--registry <url>`; find install commands inside chained commands (`cd app && npm i x`); unsupported managers → empty result; never throw.
    - Skipped specs: local paths, git URLs, tarball URLs, `file:` references.
    - _Implements Req 1.1, 1.3, 1.4, 1.5, 1.6_
  - [x] 3.2 Property tests for install-command parser (done: packages/core/test/install-command.property.test.ts)
    - **Property 1: Parsers never throw** (install-command instance) — `fc.string()` inputs, assert `ParseResult` returned.
    - **Validates: Requirements 1.6, 4.3**
    - **Property 2: Parsed-or-skipped completeness** — `arbitraryCommand` generator; every token parsed or skipped.
    - **Validates: Requirements 1.1, 1.2, 1.3, 4.2**
  - [x] 3.3 Unit tests + validation (done: packages/core/test/install-command.test.ts)
    - Table tests: each manager, each flag, chained commands, unknown manager, empty input. Footer validation.

- [x] 4. package.json parser (done: all sub-tasks ticked)
  - [x] 4.1 Implement `src/parse/package-json.ts` (done: packages/core/src/parse/package-json.ts, packages/core/test/package-json.test.ts)
    - Extract specs from `dependencies`, `devDependencies`, `optionalDependencies`, `peerDependencies`; absent/empty fields → no specs; invalid JSON → descriptive `error` naming the failure; never throw.
    - _Implements Req 2.1, 2.2, 2.3, 2.4_
  - [x] 4.2 Property test: parser never throws (done: packages/core/test/package-json.property.test.ts)
    - **Property 1: Parsers never throw** (package-json instance) — `fc.string()` incl. invalid JSON, empty.
    - **Validates: Requirements 2.4, 4.3**
  - [x] 4.3 Unit tests + validation (done: packages/core/test/package-json.test.ts)
    - Fixture package.json variants (all fields, some missing, empty, invalid, empty string). Footer validation.

- [x] 5. package-lock v1/v2/v3 parser (done: all sub-tasks ticked)
  - [x] 5.1 Implement `src/parse/package-lock.ts` (done: packages/core/src/parse/package-lock.ts, packages/core/src/parse/dep-graph.ts, packages/core/test/package-lock.test.ts)
    - Extract all package entries including transitives for lockfileVersion 1, 2, 3; v1 `dependencies` layout without `packages`; record dependency path from root for entries with a resolved path; unrecognized version or invalid JSON → descriptive error; never throw.
    - _Implements Req 3.1, 3.2, 3.3, 3.4, 3.5_
  - [x] 5.2 Property test: parser never throws (done: packages/core/test/package-lock.property.test.ts)
    - **Property 1: Parsers never throw** (package-lock instance) — arbitrary strings, invalid JSON, unknown versions.
    - **Validates: Requirements 3.5, 4.3**
  - [x] 5.3 Unit tests + validation (done: packages/core/test/package-lock.test.ts, packages/core/test/dep-graph.test.ts)
    - Recorded v1/v2/v3 lockfile fixtures with transitive chains; assert paths and counts. Footer validation.

- [ ] 6. DataSource interface, fixture implementation, recorded fixtures (not done: 6.2 is open)
  - [x] 6.1 Implement `src/sources/datasource.ts` interface and `src/sources/fixture.ts` (done: packages/core/src/sources/datasource.ts, packages/core/src/sources/fixture.ts, packages/core/test/fixture.test.ts)
    - `DataSource` interface per design (deps.dev versions/detail/scorecard, npm registry, downloads, OSV querybatch/vuln); `SourceError` union type.
    - Fixture DataSource reads recorded JSON bodies from `packages/core/test/fixtures/` keyed by URL (`sha1(url).json`); missing fixture → `SourceError`.
    - _Implements Req 5.1, 5.6, 12.7_
  - [ ] 6.2 Record fixtures (not done: no recorded security-holding package or scoped package in packages/core/test/fixtures)
    - Record representative bodies (once, manually) for: existing popular package, nonexistent name (404), deprecated package, security-holding package, malicious advisory (MAL-), non-malicious advisory with fixed range, archived-repo scorecard, scoped package, downloads.
    - _Implements Req 5.6, 12.7_
  - [x] 6.3 Unit tests (done: packages/core/test/fixture.test.ts, packages/core/test/recorded-regression.test.ts)
    - Fixture DataSource returns bodies for known keys, `SourceError` for missing; offline assertion (no network in test env). Footer validation.

- [ ] 7. Live HTTP DataSource with resilience (not done: 7.3 is open)
  - [x] 7.1 Implement `src/sources/live-http.ts` (done: packages/core/src/sources/live-http.ts, packages/core/test/live-http.test.ts)
    - Global-`fetch` only (no Node built-ins); 8 s timeout via `AbortController`; ≤2 retries with backoff on 429/5xx; concurrency limit 8 (promise queue); in-memory URL-keyed cache for successful responses; `@scope/name` → `@scope%2Fname` encoding.
    - _Implements Req 5.1, 5.2, 5.3, 5.5, 13.1, 13.3_
  - [x] 7.2 Pure response adapters `src/sources/deps-dev.ts` and `src/sources/osv.ts` (done: packages/core/src/osv.ts, packages/core/src/facts.ts, packages/core/test/osv.test.ts, packages/core/test/facts.test.ts)
    - Map raw deps.dev / npm registry / downloads / OSV shapes to `Facts` fields and `Advisory` (isMalicious from `MAL-`/`CWE-506`, fixedRanges).
    - _Implements Req 5.1 (adapters), supports Req 6.3, 6.10_
  - [ ] 7.3 Unit tests + validation (not done: no test covers LiveHttpDataSource retry, timeout or the concurrency limit)
    - Adapter unit tests on recorded bodies (offline); retry/timeout/concurrency/cache tested with an injected fake fetch (not the fixture DS). Footer validation.

- [x] 8. Facts gathering module (done: all sub-tasks ticked)
  - [x] 8.1 Implement facts gatherer in `src/engine.ts` (done: packages/core/src/facts.ts, packages/core/src/engine.ts, packages/core/test/facts.test.ts, packages/core/test/engine-options.test.ts)
    - `check(specs)`: dedupe specs, gather per-spec facts via DataSource with bounded concurrency, resolve `specVersion` from range via `semver`, record `sourceErrors` for failed sources.
    - _Implements Req 5.4, 13.3 (injection), supports Req 6.13_
  - [x] 8.2 Unit tests + validation (done: packages/core/test/facts.test.ts, packages/core/test/facts-registry.test.ts)
    - Facts assembly per fixture-backed spec; source failure → `sourceErrors` populated, no crash. Footer validation.

- [ ] 9. Thresholds module (not done: 9.2 is open)
  - [x] 9.1 Implement `src/rules/thresholds.ts` (done: packages/core/src/rules/thresholds.ts, packages/core/test/thresholds.test.ts)
    - All numeric cutoffs (changeling distances, short-name length, download ratio, dormancy 24, abandoned 36, security-holding regex, typosquat keyword) in one exported object; no inline literals in rules modules.
    - _Implements Req 8.1, 8.2_
  - [ ] 9.2 Unit tests (not done: no test shows a changed threshold altering a classify result, because classify imports the constant)
    - Thresholds object exported and importable; verify a changed threshold object changes a classifier outcome (test-time override). Footer validation.

- [x] 10. Changeling detection (done: all sub-tasks ticked)
  - [x] 10.1 Implement `src/rules/changeling.ts` and `src/data/popular.json` (done: packages/core/src/rules/changeling.ts, packages/core/src/data/popular.json, packages/core/test/changeling.test.ts)
    - Damerau-Levenshtein distance; separator/digit folding; popular-name scan (129 names with weeklyDownloads, the list as shipped); match rule: distance ≤ 1 (len 4-5), ≤ 2 (len ≥ 6), or folded equality.
    - Note: the original plan was ~500 popular names; `popular.json` ships 129. See the known deviations under Req 6.6.
    - _Implements Req 6.6_
  - [x] 10.2 Unit tests + validation (done: packages/core/test/changeling.test.ts, packages/core/test/downloads-scope.test.ts)
    - `node-fetchx` vs `nodefetch`, `reaact` vs `react`, scoped names, distance boundary cases, non-popular names. Footer validation.

- [ ] 11. Classifier with precedence (not done: 11.2 and 11.3 are open)
  - [x] 11.1 Implement `src/rules/classify.ts` (done: packages/core/src/rules/classify.ts, packages/core/test/classify.test.ts, packages/core/test/recorded-regression.test.ts)
    - Pure `classify(spec, facts, thresholds) → {verdict, evidence}`; precedence CURSED > PHANTOM > CHANGELING > DECEASED > ABANDONED > ZOMBIE > DORMANT > ALIVE; UNKNOWN on missing facts; ≥1 evidence item always; rules 1-10 per design table incl. `typosquat` deprecation keyword (Req 6.7), security-holding regex (Req 6.4), registry 404 (Req 6.5), ZOMBIE fixed-version suggestion (Req 6.10), DORMANT 24 months (Req 6.11).
    - _Implements Req 6.1–6.17_
  - [ ] 11.2 Property tests for classifier (not done: Property 5 is covered in classify.test.ts; Property 4, totality and determinism, has no test)
    - **Property 4: Classify totality and determinism** — `arbitraryFacts`; verdict ∈ 9, evidence ≥ 1, identical on re-run.
    - **Validates: Requirements 6.1, 6.14, 6.15, 12.3**
    - **Property 5: Malicious advisory forces CURSED** — inject `MAL-` advisory into generated facts.
    - **Validates: Requirements 6.3, 6.16, 12.4**
  - [ ] 11.3 Unit tests + validation (not done: no test produces ABANDONED and DECEASED has no core-level classify test)
    - One example per rule row (fixture-backed facts for each verdict incl. UNKNOWN). Footer validation.

- [ ] 12. Actions and successors (not done: 12.1 to 12.3 are open)
  - [ ] 12.1 Implement `src/rules/successors.ts` and `src/data/successors.json` (not done: configurable fail-closed for UNKNOWN is not implemented; action table and successors exist in classify.ts, successor.ts and engine.ts)
    - Action table (BLOCK for PHANTOM/CURSED/CHANGELING; WARN+successor for DECEASED/ABANDONED/ZOMBIE; ALLOW for DORMANT/ALIVE; UNKNOWN ALLOW-with-warning, configurable fail-closed); successor resolution: deprecation message text, curated successors.json (with sourceUrl), OSV lowest fixed version else latest; CHANGELING suggests imitated package.
    - _Implements Req 7.1–7.6_
  - [ ] 12.2 Property tests for action/decision mapping (not done: no property test for allow-verdicts never block or exit 2 iff BLOCK)
    - **Property 6: Allow-verdicts never block** — `arbitraryVerdictSet`; `actionOf('DORMANT'|'ALIVE') === 'ALLOW'`; shared decision: exit 2 iff some action BLOCK; strict-WARN → 1, else warnings → 0.
    - **Validates: Requirements 6.17, 7.1, 7.3, 10.3, 10.8, 11.1, 11.2, 11.3, 12.5, 12.6**
  - [ ] 12.3 Unit tests + validation (not done: no test for the fail-closed flag; successor sources are covered by successor.test.ts and loader.test.ts)
    - Action per verdict; fail-closed flag flips UNKNOWN; successor sources (message, map, OSV). Footer validation.

- [x] 13. Engine wiring (done: all sub-tasks ticked)
  - [x] 13.1 Complete `check`/`scanFile` orchestration in `src/engine.ts` (done: packages/core/src/engine.ts, packages/core/src/index.ts, packages/core/test/integration.test.ts, packages/core/test/engine-options.test.ts)
    - Parse → dedupe → facts → classify → action + successor → `CheckResult[]`; export public API from `src/index.ts`.
    - _Implements Req 5.4 (UNKNOWN handling end-to-end), wires Req 6, 7_
  - [x] 13.2 Integration tests (offline, fixture DS) (done: packages/core/test/recorded-regression.test.ts, packages/core/test/facts-registry.test.ts, packages/mcp/test/tools.test.ts, web/test/dig.test.ts)
    - Full check of a spec set covering several verdicts; scan of package.json and lockfile text; source failure → UNKNOWN with error evidence, no crash.
    - _Implements Req 5.6, 12.7 (offline suite)_
  - [x] 13.3 Unit tests + validation (done: packages/core/test/engine-options.test.ts, packages/core/test/downloads-scope.test.ts)
    - Engine-level unit tests with fixture DataSource. Footer validation.

- [ ] 14. CLI check and scan (not done: 14.1 and 14.2 are open)
  - [ ] 14.1 Implement `packages/cli/src/main.ts`, `output.ts`, `exit.ts` (not done: no --strict flag, no exit code 3 for an unreadable file, no output.ts or exit.ts; check, scan, hook, --json and --markdown exist in packages/cli/src/main.ts)
    - `check <specs...>` and `scan <file>`; `--json` / `--markdown` / plain text; `--strict`; exit codes 0/1/2/3; usage to stderr on bad args; unreadable file → stderr + 3; wire live DataSource at the CLI edge.
    - _Implements Req 9.1–9.7, 11.1–11.4, 13.2 (Node runtime)_
  - [ ] 14.2 Unit tests + validation (not done: no tests for check or scan output formats or exit codes)
    - Output-format snapshots; exit-code table via fake engine; usage/error paths. Footer validation.

- [ ] 15. Hook subcommand (not done: 15.2 is open)
  - [x] 15.1 Implement `packages/cli/src/hook.ts` (done: packages/cli/src/hook.ts, packages/cli/test/hook.test.ts, packages/cli/test/hook-process.test.ts)
    - Read Kiro PreToolUse JSON from stdin (`{hook_event_name, cwd, tool_name, tool_input: {command}}`); parse install command; classify; exit 2 + actionable stderr message on BLOCK (naming package, verdict, reason, successor); WARN → exit 0 + stderr warning; no install command → silent 0; invalid JSON → 0 + parse note; exit 2 iff any BLOCK.
    - _Implements Req 10.1–10.8_
  - [ ] 15.2 Property test for hook decision (not done: hook.property.test.ts checks that non-install commands never reach the data source, not that exit 2 happens iff BLOCK)
    - **Property 6: hook exit code 2 iff BLOCK** — `arbitraryVerdictSet` through the shared decision function.
    - **Validates: Requirements 10.3, 10.8, 12.6**
  - [x] 15.3 Unit tests + validation (done: packages/cli/test/hook.test.ts, packages/cli/test/hook-bare.test.ts, packages/cli/test/hook-process.test.ts)
    - Stdin payloads: valid install with BLOCK/WARN/ALLOW, no install, invalid JSON, chained install. Footer validation.

- [ ] 16. Full property suite and integration verification (not done: 16.1 to 16.3 are open)
  - [ ] 16.1 Complete property test suite P1–P6 (not done: Properties 4 and 6 and the arbitraryFacts and arbitraryVerdictSet generators are missing; only Property 1 tests carry the Feature tag)
    - Consolidate generators (`arbitrarySpec`, `arbitraryCommand`, `arbitraryFacts`, `arbitraryVerdictSet`) in `test/generators.ts`; ensure every property runs ≥100 iterations, is tagged `Feature: graveward-core, Property N`, and the whole suite runs offline on fixtures.
    - _Implements Req 12.1–12.7_
  - [ ] 16.2 End-to-end offline verification (not done: graveward check is not run against fixtures; only hook is, in hook-process.test.ts)
    - Run full suite: `npx vitest --run`, `npx tsc --noEmit`, `npx prettier --check .`; run `graveward check` and `graveward hook` against fixture-backed paths (or unit-level equivalents) to verify verdicts, exit codes, and output formats.
    - _Validates all requirements end-to-end_
  - [ ] 16.3 Checkpoint (not done: blocked by the open tasks above)
    - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP — here all property/unit test sub-tasks are integral to the structure rules and are not marked optional.
- Each implementation sub-task ends with the footer validation commands (`vitest --run`, `tsc --noEmit`, `prettier --check`).
- All tests are offline via the fixture DataSource; live HTTP behavior is tested with an injected fake `fetch`.
- Property tasks reference the design's Correctness Properties 1–6 by number.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "1.2"] },
    { "id": 1, "tasks": ["2.1"] },
    { "id": 2, "tasks": ["2.2", "2.4"] },
    { "id": 3, "tasks": ["2.3", "3.1"] },
    { "id": 4, "tasks": ["3.2", "3.3", "4.1"] },
    { "id": 5, "tasks": ["4.2", "4.3", "5.1"] },
    { "id": 6, "tasks": ["5.2", "5.3"] },
    { "id": 7, "tasks": ["6.1", "9.1"] },
    { "id": 8, "tasks": ["6.2", "6.3", "9.2"] },
    { "id": 9, "tasks": ["7.1"] },
    { "id": 10, "tasks": ["7.2"] },
    { "id": 11, "tasks": ["7.3", "10.1", "11.1"] },
    { "id": 12, "tasks": ["8.1", "10.2", "11.3"] },
    { "id": 13, "tasks": ["8.2", "11.2", "12.1"] },
    { "id": 14, "tasks": ["12.2", "12.3"] },
    { "id": 15, "tasks": ["13.1"] },
    { "id": 16, "tasks": ["13.2", "13.3", "14.1"] },
    { "id": 17, "tasks": ["14.2", "15.1"] },
    { "id": 18, "tasks": ["15.2", "15.3"] },
    { "id": 19, "tasks": ["16.1"] },
    { "id": 20, "tasks": ["16.2"] },
    { "id": 21, "tasks": ["16.3"] }
  ]
}
```
