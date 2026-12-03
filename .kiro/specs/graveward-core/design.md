# Design Document: graveward-core

## Overview

This design covers the Graveward engine (`packages/core`), the `graveward` CLI (`packages/cli`), and the Kiro PreToolUse hook, per the approved requirements. The MCP server, web graveyard and Kiro Power are out of scope. The goal is a small, flat implementation: pure functions, one injected interface, no abstractions beyond what the requirements demand.

## Goals and Non-Goals

**Goals**

- Deterministic classification of package specs into nine verdicts with evidence and successors.
- Parsers for install commands, package.json, and package-lock v1/v2/v3.
- All network access behind an injected `DataSource`; tests run offline on fixtures.
- CLI with `check`, `scan`, `hook` subcommands and CI-friendly exit codes.

**Non-Goals**

- MCP server, web UI, Power packaging (later specs).
- Caching across processes, config files, telemetry.

## Architecture

```mermaid
flowchart LR
  subgraph CLI["packages/cli (bin: graveward)"]
    A[check] --> E
    B[scan] --> E
    H[hook] --> E
  end
  subgraph Core["packages/core (engine, zero Node built-ins)"]
    E[Engine] --> P["parse/"]
    E --> F[Facts gatherer]
    F --> DS["sources/DataSource (interface)"]
    E --> R["rules/classify.ts + thresholds.ts + changeling.ts"]
    E --> S["data/ successors + popular"]
  end
  DS --> L["sources/live-http.ts (packages/core, injected at CLI edge)"]
  DS --> X["sources/fixture.ts (tests)"]
  L --> N[deps.dev / npm registry / npm downloads / OSV]
```

- **packages/core** contains the parsers, the fact-gathering orchestrator, the rules, the `DataSource` interface, and both DataSource implementations. The live HTTP implementation uses only global `fetch`, so core stays free of Node built-ins and browser-portable. The CLI is a thin shell that wires the live DataSource into the Engine and handles argv, stdin and exit codes.
- **Engine flow**: parse input → dedupe specs → gather facts per spec (through DataSource) → `classify(spec, facts, thresholds)` → attach action + successor → format report. Fetching and deciding are separate modules; `classify` never touches the network.
- **Kiro hook**: the Kiro PreToolUse hook is a shell command that pipes its JSON payload to `graveward hook`. All hook logic (stdin parsing, command detection, decision, exit code) lives in the CLI `hook` subcommand; the hook config merely invokes the binary. This keeps one decision path shared by all surfaces.

**Key decisions**

- The live DataSource lives in core but is _injected_ by the CLI (Req 13.3), so the web UI can later inject its own browser implementation.
- Facts are gathered eagerly per spec (registry, versions, downloads, advisories) with bounded concurrency, then handed to the pure classifier.

## Module Layout

```
packages/core/
  src/
    engine.ts          # check(specs) / scanFile(text): orchestrates parse → facts → classify
    types.ts            # Spec, Facts, Verdict, Evidence, Action, Successor, ParseResult, LockfileEntry
    parse/
      install-command.ts
      package-json.ts
      package-lock.ts
      npm-spec.ts       # spec token grammar: name, name@version, @scope/name@tag; format() for round-trip
    sources/
      datasource.ts     # DataSource interface
      live-http.ts      # fetch + Resilience wrapper (timeout/retries/concurrency/cache)
      fixture.ts        # fixture-backed DataSource for tests
      deps-dev.ts       # response → Facts adapters (pure)
      osv.ts            # response → advisory adapters (pure)
    rules/
      thresholds.ts
      classify.ts       # pure, precedence-ordered rules
      changeling.ts     # Damerau-Levenshtein, separator/digit folding, popular-name match
      successors.ts     # resolve successor: deprecation text | successors.json | OSV fixed
    data/
      successors.json   # { "old-package": { "successor": "new-package", "sourceUrl": "https://..." } }
      popular.json      # [{ "name": "react", "weeklyDownloads": 25000000 }, ...] (~top 500)
    index.ts            # public exports
  test/
    fixtures/           # recorded HTTP bodies keyed by URL hash
    *.test.ts
packages/cli/
  src/
    main.ts             # argv dispatch: check | scan | hook | usage
    output.ts           # text | --json | --markdown renderers
    hook.ts             # stdin JSON → decision → exit code
    exit.ts             # exit-code mapping
```

## Components and Interfaces

All types in `packages/core/src/types.ts`.

```ts
type Verdict =
  | 'PHANTOM'
  | 'CURSED'
  | 'CHANGELING'
  | 'DECEASED'
  | 'ABANDONED'
  | 'ZOMBIE'
  | 'DORMANT'
  | 'ALIVE'
  | 'UNKNOWN';

type Action = 'BLOCK' | 'WARN' | 'ALLOW';

interface Evidence {
  kind: string;
  detail: string;
  sourceUrl: string;
}

interface Spec {
  rawSpec: string; // as typed, e.g. "lodash@^4.0.0"
  name: string; // unscoped name or "@scope/name"
  range?: string; // version, range or tag; undefined for bare name
  source: 'command' | 'package.json' | 'lockfile';
  path?: string[]; // lockfile only: dependency path from root
}

interface ParseResult {
  specs: Spec[];
  skipped: { raw: string; reason: 'local-path' | 'git-url' | 'tarball' | 'file:' }[];
  error?: string; // descriptive; present only on hard failure (bad JSON etc.)
}

interface Advisory {
  id: string;
  aliases: string[];
  cweIds: string[];
  isMalicious: boolean; // id/alias startsWith 'MAL-' or cweIds includes 'CWE-506'
  fixedRanges: { introduced: string; fixed: string }[];
  sourceUrl: string; // https://osv.dev/vulnerability/{id}
}

interface Facts {
  name: string;
  registryOk: boolean; // false ⇒ 404 ⇒ PHANTOM
  timeCreated?: string; // npm registry time.created
  latestVersion?: string;
  latestDeprecated?: string; // deprecation message at latest
  specVersion?: string; // resolved from range via semver
  specVersionDeprecated?: string;
  isSecurityHolding: boolean; // latest matches security-holding pattern
  weeklyDownloads?: number;
  lastPublishAt?: string; // max publishedAt across versions
  advisories: Advisory[]; // affecting specVersion
  repoArchived?: boolean; // Scorecard Maintained reason contains 'archived'
  sourceErrors: { source: string; error: string }[]; // non-empty ⇒ UNKNOWN path
}

interface Successor {
  kind: 'package' | 'version';
  value: string;
  sourceUrl: string;
  reason: string;
}

interface CheckResult {
  spec: Spec;
  verdict: Verdict;
  action: Action;
  evidence: Evidence[]; // ≥ 1 item always
  successor?: Successor;
}
```

### DataSource interface

```ts
interface DataSource {
  depsDevPackageVersions(name: string): Promise<DepsDevVersions | SourceError>;
  depsDevVersionDetail(name: string, version: string): Promise<DepsDevVersionDetail | SourceError>;
  depsDevProjectScorecard(repoUrl: string): Promise<Scorecard | SourceError>;
  npmRegistryMetadata(name: string): Promise<NpmRegistryDoc | SourceError | 'NOT_FOUND'>;
  npmWeeklyDownloads(name: string): Promise<{ downloads: number } | SourceError>;
  osvQueryBatch(
    queries: { name: string; version: string }[]
  ): Promise<OsvBatchResult[] | SourceError>;
  osvVulnDetail(id: string): Promise<OsvVuln | SourceError>;
}
type SourceError = { kind: 'source-error'; source: string; error: string };
```

Each adapter (`deps-dev.ts`, `osv.ts`) is a pure function from the raw response shape to Facts fields, so it can be property-tested independently of HTTP.

**Live HTTP resilience** (`live-http.ts`), wrapping every request:

- 8 s per-attempt timeout via `AbortController`.
- At most 2 retries with exponential backoff (250 ms, 1 s) on 429/5xx.
- Global concurrency limit 8 (simple promise queue).
- In-memory `Map<string, unknown>` cache keyed by full URL (POST keyed by URL + hashed body); cache only successful responses, for the process lifetime.
- Scoped names encoded `@scope/name` → `@scope%2Fname` in all URL paths.

**Fixture DataSource** (`fixture.ts`): reads recorded JSON bodies from `packages/core/test/fixtures/`, keyed by the same URL encoding; missing fixture returns a `SourceError`, so offline tests can exercise the UNKNOWN path deliberately.

## Data Models

### Curated data shapes

Recorded fixture file name: `sha1(url)` + `.json`.

`successors.json` entry: `{ "successor": "postcss-modules", "sourceUrl": "https://github.com/.../issues/12" }`.

`popular.json`: `{ "name": "react", "weeklyDownloads": 25100000 }` list; downloads are refreshed snapshots, used only for the 1% ratio comparison, and updated by a maintenance script, not at runtime.

## Classification

### Precedence

`CURSED > PHANTOM > CHANGELING > DECEASED > ABANDONED > ZOMBIE > DORMANT > ALIVE`; `UNKNOWN` when facts are missing for a rule that would otherwise fire. Rules are evaluated in precedence order and the first match wins, except that `sourceErrors.length > 0` short-circuits to UNKNOWN only when the missing facts prevent any definitive rule from firing (CURSED/PHANTOM from available data still win).

| #   | Rule (evaluated in order)                                                                                                                                     | Verdict    | Action                              | Successor source                      |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- | ----------------------------------- | ------------------------------------- |
| 1   | Advisory with `MAL-` id/alias or `CWE-506` affects specVersion                                                                                                | CURSED     | BLOCK                               | —                                     |
| 2   | Latest version matches security-holding pattern                                                                                                               | CURSED     | BLOCK                               | —                                     |
| 3   | Registry 404 for name                                                                                                                                         | PHANTOM    | BLOCK                               | —                                     |
| 4   | Spec is look-alike of popular name (distance ≤ 1 for len 4-5, ≤ 2 for len ≥ 6, or equal after separator/digit folding) AND spec's downloads < 1% of popular's | CHANGELING | BLOCK                               | the imitated popular package          |
| 5   | Deprecation message contains `typosquat`                                                                                                                      | CHANGELING | BLOCK                               | imitated package parsed from message  |
| 6   | Latest version deprecated                                                                                                                                     | DECEASED   | WARN                                | deprecation message / successors.json |
| 7   | Repo archived (Scorecard Maintained reason contains `archived`); fallback: no release ≥ 36 months and repo inactive                                           | ABANDONED  | WARN                                | successors.json                       |
| 8   | Not deprecated at latest, but specVersion deprecated or has non-malicious advisories                                                                          | ZOMBIE     | WARN                                | OSV lowest fixed version, else latest |
| 9   | Last release older than 24 months, no negative evidence                                                                                                       | DORMANT    | ALLOW                               | —                                     |
| 10  | Maintained, no problems                                                                                                                                       | ALIVE      | ALLOW                               | —                                     |
| —   | Required facts missing (source failure)                                                                                                                       | UNKNOWN    | ALLOW (warn) / BLOCK if fail-closed | —                                     |

### Thresholds (all in `thresholds.ts`)

```ts
export const thresholds = {
  changelingMaxDistanceShort: 1, // names of 4-5 chars
  changelingMaxDistanceLong: 2, // names ≥ 6 chars
  changelingShortNameMax: 5,
  changelingDownloadRatio: 0.01, // spec downloads / popular downloads
  dormancyMonths: 24,
  abandonedMonths: 36,
  securityHoldingPattern: /^0\.0\.\d+-security$/,
  typosquatKeyword: 'typosquat',
};
```

Rules read these values only; no inline literals (Req 8.1). `changeling.ts` implements Damerau-Levenshtein distance, separator/digit folding (`node-fetchx` ≈ `nodefetch`), and the popular-name scan over `popular.json` (early-exit: compare only names within distance cutoff; the list is sorted by downloads so the best match wins).

## Hook and CLI contracts

### Hook stdin/exit contract

stdin: Kiro PreToolUse JSON `{hook_event_name, cwd, tool_name, tool_input: {command: string}}`.

| Situation                       | Exit | Output                                                                                                              |
| ------------------------------- | ---- | ------------------------------------------------------------------------------------------------------------------- |
| All verdicts ALLOW              | 0    | none                                                                                                                |
| Any WARN (no BLOCK)             | 0    | warning on stderr                                                                                                   |
| Any BLOCK                       | 2    | actionable message on stderr: `Graveward blocked install: <name> is <VERDICT> (<reason>). Use <successor> instead.` |
| No install command in `command` | 0    | none (silent)                                                                                                       |
| stdin not valid JSON            | 0    | parse note on stderr                                                                                                |

Exit code 2 **iff** at least one action is BLOCK (Req 10.8). Invalid JSON yields 0 so unrelated tool calls are never blocked (Req 10.7).

### CLI exit codes

| Condition                                       | Code |
| ----------------------------------------------- | ---- |
| All ALLOW (warnings allowed without `--strict`) | 0    |
| Any BLOCK                                       | 2    |
| WARN with `--strict` and no BLOCK               | 1    |
| Internal error / bad usage / unreadable file    | 3    |

Output formats: plain text default, `--json` (array of CheckResult), `--markdown` (table). `--strict` and format flags apply to `check` and `scan`.

## Error Handling

- Parsers return `ParseResult` with an optional `error` string; they accept any input, including empty, and never throw. Unrecognized commands return empty results (Req 1.5).
- A failed source after retries returns `SourceError`; the Engine records it in `Facts.sourceErrors` and the classifier yields UNKNOWN with the error as evidence (Req 5.4). No crash, no guess.
- The CLI wraps everything in a top-level try/catch: any thrown internal error prints to stderr and exits 3.
- The hook treats any internal failure as allow (exit 0) rather than blocking the agent's unrelated work, but prints a note.

## Testing Strategy

- **Unit tests**: every public core function (structure rule). Parser examples per grammar form; classifier examples per rule row; successor resolution; exit-code mapping with a fake engine.
- **Property tests** (Vitest + fast-check, ≥ 100 iterations each, tagged `Feature: graveward-core, Property N: …`): see Correctness Properties.
- **Offline**: all engine tests run against the fixture DataSource with recorded bodies in `packages/core/test/fixtures/`; no network in `vitest --run`.
- **Generators**: `arbitrarySpec` (name from `[a-z0-9-]` plus occasional scopes, optional `@range`), `arbitraryFacts` (random registryOk, versions, dates, advisories with/without MAL- prefixes, downloads, archived flag), `arbitraryCommand` (manager × flags × token mix of real specs, skipped specs, noise), `arbitraryVerdictSet` (list of {verdict, action} pairs).

(Correctness Properties section follows.)

## Correctness Properties

_A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees._

The never-throw criteria for the three parsers collapse into one totality property parameterized over parser and arbitrary string. Action mapping, the hook decision, and CLI exit codes share one decision function, so the BLOCK-iff property covers them jointly.

### Property 1: Parsers never throw

_For any_ string input (including empty, invalid JSON, garbage bytes), each parser (install-command, package.json, package-lock) returns a `ParseResult` value — with `error` set when appropriate — and never throws.

**Validates: Requirements 1.6, 2.4, 3.5, 4.3**

Generator: `fc.string()` (full unicode, also constrained ascii variant), plus empty string edge case. Strategy: call each parser in a try/catch; any throw fails; assert result is an object with `specs` and `skipped` arrays.

### Property 2: Parsed-or-skipped completeness

_For any_ generated install command whose package-token list is known, every package token appears in the output either as a parsed Spec or as a reported skipped entry; nothing is silently dropped.

**Validates: Requirements 1.1, 1.2, 1.3, 4.2**

Generator: `arbitraryCommand` builds a command from a manager choice (`npm i`, `pnpm add`, …), a subset of flags, and a list of tokens drawn from valid specs, skipped forms (`../x`, `git+https://…`, `https://…tgz`, `file:pkg`), and non-package noise. Strategy: compare the multiset union of parsed names and skipped raws against the injected token list.

### Property 3: Spec round-trip

_For any_ Spec generated from the grammar (bare name, `name@version`, `name@range`, `@scope/name@tag`), formatting it back to spec syntax and parsing the result yields an equivalent Spec (same name and range).

**Validates: Requirements 1.2, 4.1**

Generator: `arbitrarySpec` — name from `[a-z][a-z0-9-]{0,30}` with 20% chance of `@scope/`, optional `@` + version/range/tag. Strategy: `parseOne(format(spec))` deep-equals `spec` on `{name, range}`.

### Property 4: Classify totality and determinism

_For any_ generated `(spec, facts, thresholds)`, `classify` returns exactly one verdict with at least one evidence item; running it twice on the same input returns an identical verdict and evidence.

**Validates: Requirements 6.1, 6.14, 6.15, 12.3**

Generator: `arbitraryFacts` — random `registryOk`, `latestVersion`/`specVersion` semver strings, ISO dates spanning 0-120 months old, random deprecated messages (sometimes containing `typosquat`), random advisory lists (ids sometimes prefixed `MAL-`, cwes sometimes `CWE-506`), random downloads, archived flag, random `sourceErrors`. Strategy: assert verdict ∈ 9 values, `evidence.length ≥ 1`, and `classify(x) === classify(x)` on a deep-equal re-run.

### Property 5: Malicious advisory forces CURSED

_For any_ generated facts, adding one advisory whose id starts with `MAL-` (or whose cwes include `CWE-506`) and which affects the spec version makes `classify` return CURSED, regardless of what the facts otherwise suggest.

**Validates: Requirements 6.3, 6.16, 12.4**

Generator: same `arbitraryFacts`, then inject the malicious advisory. Strategy: verdict === 'CURSED'.

### Property 6: Allow-verdicts never block

_For any_ generated facts, when the verdict is DORMANT or ALIVE the action is ALLOW (never BLOCK); and for any verdict set, the shared decision function (hook and CLI exit mapping) yields exit code 2 **iff** at least one action is BLOCK; with `--strict`, WARN with no BLOCK yields 1, otherwise warnings yield 0.

**Validates: Requirements 6.17, 7.1, 7.3, 10.3, 10.8, 11.1, 11.2, 11.3, 12.5, 12.6**

Generator: `arbitraryVerdictSet` — non-empty list of verdicts sampled from the 9 values, each mapped through the action table. Strategy: check `actionOf('DORMANT'|'ALIVE') === 'ALLOW'`; compute exit code via `decision(verdicts, strict)` and assert the iff condition for code 2, and code 1 exactly for strict-WARN-no-BLOCK.

### Generator notes (Requirement 12.7)

All property tests run against the fixture DataSource (or pure functions only), so the suite is offline. Fixture bodies are recorded HTTP responses in `packages/core/test/fixtures/`; a missing fixture yields `SourceError`, which `arbitraryFacts` can also produce via `sourceErrors` to exercise the UNKNOWN path inside Property 4.
