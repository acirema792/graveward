# Requirements Document

## Introduction

Graveward-core is the deterministic dependency-risk engine of Graveward, plus its two primary delivery surfaces for this spec: the `graveward` CLI and the Kiro PreToolUse hook. The engine parses agent-typed install commands, package.json and package-lock.json files, gathers facts from public npm-ecosystem data sources through an injected `DataSource`, and classifies every package spec into one of nine verdicts (PHANTOM, CURSED, CHANGELING, DECEASED, ABANDONED, ZOMBIE, DORMANT, ALIVE, UNKNOWN) with evidence and a recommended action. The MCP server, web graveyard and Kiro Power are out of scope for this spec.

All numbers used by the classifier live in a single thresholds module. `classify()` is a pure function of `(spec, facts, thresholds)`. The core package contains no Node built-ins and runs unchanged in Node and the browser.

## Glossary

- **Engine**: `packages/core`, the pure TypeScript library implementing parsing, fact gathering and classification.
- **DataSource**: An interface injected into the Engine through which all network access flows. Implementations: Live HTTP (Node) and fixture-backed (tests). The Engine never calls `fetch` directly.
- **Spec**: A dependency reference the agent or a manifest wants to install: `name`, `name@version`, `name@range`, `@scope/name@tag`.
- **Facts**: The registry, advisory, download and scorecard data gathered for one package spec.
- **Verdict**: One of PHANTOM, CURSED, CHANGELING, DECEASED, ABANDONED, ZOMBIE, DORMANT, ALIVE, UNKNOWN.
- **Action**: The recommended disposition for a verdict: BLOCK, WARN, ALLOW.
- **Evidence**: A structured item `{kind, detail, sourceUrl}` attached to a verdict naming the field, value and source URL that produced it.
- **Successor**: A recommended replacement package or version for a warned package, sourced from the deprecation message, curated successors.json, or the OSV fixed version.
- **Skipped spec**: A spec that names a local path, git URL, tarball URL or `file:` reference; reported as skipped, never as an error or verdict.
- **Parser**: A module in `packages/core/src/parse/` that converts input text into structured package specs.
- **Classifier**: The pure function `classify(spec, facts, thresholds) → Verdict` in `packages/core/src/rules/classify.ts`.
- **Thresholds**: The single module `packages/core/src/rules/thresholds.ts` holding every numeric cutoff the rules use.
- **Hook**: The `graveward hook` CLI subcommand that reads Kiro PreToolUse JSON from stdin and emits an allow/block decision.
- **Install command**: A shell command run by an agent using `npm`, `pnpm`, `yarn` or `bun` to add packages.

## Requirements

### Requirement 1: Parse install commands

**User Story:** As a developer pairing with an AI agent, I want install commands the agent runs to be parsed into package specs, so that every package is checked before it reaches node_modules.

#### Acceptance Criteria

1. WHEN the Parser receives an `npm install`, `npm i`, `npm add`, `pnpm add`, `pnpm install`, `yarn add`, or `bun add` command, THE Parser SHALL extract every package spec from the command, including flags `-D`, `--save-dev`, `-E`, `-g`, and `--registry <url>`, and shall ignore those flags as install targets.
2. WHEN the Parser receives a spec of the form `name`, `name@version`, `name@range`, or `@scope/name@tag`, THE Parser SHALL parse it into a structured Spec with a name and a version or range.
3. WHEN a spec is a local path, git URL, tarball URL, or `file:` reference, THE Parser SHALL report that spec as skipped without producing an error.
4. WHEN the Parser receives a chained command such as `cd app && npm i x y`, THE Parser SHALL find and parse the install command within the chain.
5. WHEN the Parser receives a command from a package manager or subcommand outside the supported set, THE Parser SHALL return an empty result without error.
6. THE Parser SHALL accept any string input without throwing.

### Requirement 2: Parse package.json

**User Story:** As a team lead, I want package.json files scanned, so that I can gate dependency changes on a PR.

#### Acceptance Criteria

1. WHEN the Parser receives a valid package.json, THE Parser SHALL extract package specs from the `dependencies`, `devDependencies`, `optionalDependencies` and `peerDependencies` fields.
2. WHEN a dependency field is absent or empty, THE Parser SHALL produce no specs for that field.
3. WHEN the package.json content is not valid JSON, THE Parser SHALL return a descriptive error identifying the file and the parse failure.
4. THE Parser SHALL accept any string input without throwing.

### Requirement 3: Parse package-lock.json v1, v2, v3

**User Story:** As a team lead, I want lockfiles scanned including transitive packages, so that the full dependency tree is audited.

#### Acceptance Criteria

1. WHEN the Parser receives a package-lock.json of lockfileVersion 1, 2 or 3, THE Parser SHALL extract every package entry including transitive packages.
2. WHEN a package entry has a resolved path from the root, THE Parser SHALL record the dependency path from the root to that package.
3. WHEN the lockfile content is not valid JSON or has an unrecognized lockfileVersion, THE Parser SHALL return a descriptive error.
4. WHEN a package entry is present in `dependencies` but not `packages` (v1 layout), THE Parser SHALL still extract that entry.
5. THE Parser SHALL accept any string input without throwing.

### Requirement 4: Round-trip and completeness of parsers

**User Story:** As a maintainer, I want parser output to round-trip and to account for every token, so that nothing is silently dropped or misparsed.

#### Acceptance Criteria

1. WHEN the Parser formats a structured Spec back to spec syntax and parses the result, THE Parser SHALL produce an equivalent Spec (round-trip property).
2. WHEN the Parser parses any install command, every package name token in the command SHALL be either a parsed spec or a reported skipped spec (completeness property).
3. WHEN the Parser receives any input, including empty input, THE Parser SHALL return either a result or a descriptive error value, and SHALL never throw (error-condition property).

### Requirement 5: Gather facts through an injected DataSource

**User Story:** As a developer, I want registry and advisory data fetched reliably through one injectable interface, so that tests run offline and failures never crash the tool.

#### Acceptance Criteria

1. THE Engine SHALL obtain all network data exclusively through the injected DataSource interface, with no direct network calls in `packages/core`.
2. WHEN the DataSource queries deps.dev v3, registry.npmjs.org, api.npmjs.org downloads, or OSV querybatch and vulns endpoints, THE DataSource SHALL apply an 8 second per-request timeout, at most 2 retries with backoff on 429 and 5xx responses, and a concurrency limit of 8.
3. WHEN a URL has been requested successfully, THE DataSource SHALL serve subsequent requests for that URL from an in-memory cache keyed by URL within the process lifetime.
4. WHEN a source request fails after retries, THE Engine SHALL yield verdict UNKNOWN for the affected spec with the error recorded as evidence, and SHALL NOT crash.
5. WHEN a scoped package name is requested, THE DataSource SHALL encode the scope separator as `%2F` in URL paths.
6. WHEN tests run with the fixture-backed DataSource, THE Engine SHALL complete a full check without any network access (offline test property).

### Requirement 6: Classify with precedence and evidence

**User Story:** As a developer, I want a deterministic verdict for every spec, so that the decision never depends on the model or on timing.

#### Acceptance Criteria

1. THE Classifier SHALL compute the verdict as a pure function of `(spec, facts, thresholds)` with no network, clock, or global state access.
2. THE Classifier SHALL apply verdict precedence CURSED > PHANTOM > CHANGELING > DECEASED > ABANDONED > ZOMBIE > DORMANT > ALIVE, and UNKNOWN when facts are missing.
3. WHEN an OSV advisory affecting the exact version has an id or alias starting with `MAL-` or has `database_specific.cwe_ids` containing `CWE-506`, THE Classifier SHALL return CURSED.
4. WHEN the latest version of the package matches `/^0\.0\.\d+-security$/`, THE Classifier SHALL return CURSED.
5. WHEN the registry returns 404 for the package name, THE Classifier SHALL return PHANTOM.
6. WHEN the spec name is not in the bundled popular list and its Damerau-Levenshtein distance to a popular name is at most 1 for names of 4-5 characters or at most 2 for names of 6 or more characters, or equals that popular name after removing separators and digits, and the spec's weekly downloads are below 1 percent of that popular package's downloads, THE Classifier SHALL return CHANGELING with evidence naming the imitated package.
   - Resolved in R4-E2: `packages/core/src/rules/changeling.ts` uses the optimal string alignment form of Damerau-Levenshtein distance, so one adjacent transposition costs 1 edit (`raect` is 1 edit from `react`). It does not count a transposition combined with further edits on the same characters as a single step.
   - Known deviation: the folded-equality test only turns `_` and `.` into `-`, collapses repeated dashes, trims them and lowercases. It does not remove separators or digits, so `lodash` and `lo-dash` do not fold together, and neither do `lodash` and `lodash2`.
   - Known deviation: names shorter than 4 characters use the 4-5 character limit (distance 1), and a distance match is skipped when the spec has 100000 or more weekly downloads (`thresholds.changelingMaxAbsoluteDownloads`). Neither rule is stated here.
7. WHEN the package's deprecation message contains the word `typosquat`, THE Classifier SHALL return CHANGELING with evidence naming the imitated package.
8. WHEN the latest version of the package carries an npm deprecated message, THE Classifier SHALL return DECEASED.
9. WHEN the source repository is archived (Scorecard Maintained reason contains `archived`) and no higher-precedence rule fired, THE Classifier SHALL return ABANDONED.
10. WHEN the package is not deprecated at latest but this version is deprecated or has non-malicious OSV advisories, THE Classifier SHALL return ZOMBIE with a suggested fixed version, being the lowest fixed version from OSV ranges, or the latest version when no fixed range exists.
11. WHEN the last release is older than 24 months and no negative evidence exists, THE Classifier SHALL return DORMANT.
12. WHEN no rule fired and the facts show a maintained package, THE Classifier SHALL return ALIVE.
13. WHEN facts needed for a rule are missing due to source failure, THE Classifier SHALL return UNKNOWN with the failure recorded as evidence.
14. THE Classifier SHALL attach to every verdict at least one evidence item of the form `{kind, detail, sourceUrl}`.
15. WHEN the Classifier runs twice on the same `(spec, facts, thresholds)`, THE Classifier SHALL return the same verdict and evidence (determinism property).
16. WHEN facts already yielding any verdict are augmented with a malicious advisory matching criterion 3, THE Classifier SHALL return CURSED (precedence property).
17. WHEN the verdict is DORMANT or ALIVE, THE Classifier SHALL set the action to ALLOW.

### Requirement 7: Recommended actions and successors

**User Story:** As an agent, I want each verdict to tell me the disposition and the resurrection path, so that I can act without human help.

#### Acceptance Criteria

1. WHEN the verdict is PHANTOM, CURSED or CHANGELING, THE Engine SHALL set the action to BLOCK.
2. WHEN the verdict is DECEASED, ABANDONED or ZOMBIE, THE Engine SHALL set the action to WARN and attach a successor suggestion when one is known.
3. WHEN the verdict is DORMANT or ALIVE, THE Engine SHALL set the action to ALLOW.
4. WHEN the verdict is UNKNOWN, THE Engine SHALL set the action to ALLOW with a warning, honoring a configurable fail-closed option that changes the action to BLOCK.
5. WHEN a successor is known, THE Engine SHALL source it from the deprecation message text, the curated successors.json map (each entry carrying a source URL), or the OSV fixed version.
6. WHEN the verdict is CHANGELING, THE Engine SHALL suggest the popular package the name imitates as the successor.

### Requirement 8: Thresholds in one module

**User Story:** As a maintainer, I want every numeric cutoff in one place, so that tuning the rules never requires hunting through the codebase.

#### Acceptance Criteria

1. THE Engine SHALL define every numeric threshold used by the rules (distances, download ratio, months without release, holding-version pattern) in `packages/core/src/rules/thresholds.ts` and SHALL reference these values from the rules module rather than inline literals.
2. WHEN thresholds change, THE Classifier SHALL produce verdicts consistent with the new values without code changes outside thresholds.ts.

### Requirement 9: CLI surface

**User Story:** As a developer or CI, I want a `graveward` CLI, so that I can check specs and scan manifests from a terminal or pipeline.

#### Acceptance Criteria

1. WHEN the CLI runs `check <specs...>`, THE CLI SHALL classify each given spec and print the verdicts.
2. WHEN the CLI runs `scan <file>` with a package.json or package-lock.json path, THE CLI SHALL parse the file and classify every extracted spec, including transitives.
3. WHEN the CLI runs without a recognized subcommand or with invalid arguments, THE CLI SHALL print usage to stderr and exit with code 3.
4. WHERE the `--json` or `--markdown` flag is passed, THE CLI SHALL emit output in that format; WHERE neither is passed, THE CLI SHALL emit plain text.
5. WHEN the CLI encounters an internal error, THE CLI SHALL exit with code 3 and print the error to stderr.
6. WHEN the input file passed to `scan` does not exist or cannot be read, THE CLI SHALL report the failure to stderr and exit with code 3.
7. THE CLI package SHALL expose the binary name `graveward` with no heavy runtime dependencies beyond `packages/core`, `semver` and argument-parsing utilities.

### Requirement 10: Hook mode

**User Story:** As a Kiro user, I want the agent's install commands intercepted, so that nothing dead, cursed or imaginary lands in node_modules.

#### Acceptance Criteria

1. WHEN the CLI runs `hook` with valid Kiro PreToolUse JSON on stdin containing `{hook_event_name, cwd, tool_name, tool_input: {command}}`, THE CLI SHALL read and parse that JSON.
2. WHEN the parsed `tool_input.command` contains an install command, THE CLI SHALL parse and classify every package spec in it.
3. WHEN every verdict's action is ALLOW, THE CLI SHALL exit with code 0.
4. WHEN any verdict's action is BLOCK, THE CLI SHALL exit with code 2 and print to stderr a short actionable message naming the package, its verdict, the reason, and the suggested successor, for example `Graveward blocked install: nodemailer-pro is PHANTOM (does not exist on npm; likely a hallucinated name). Use nodemailer instead.`
5. WHEN any verdict's action is WARN and no verdict's action is BLOCK, THE CLI SHALL exit with code 0 and print the warning to stderr.
6. WHEN the command contains no install command, THE CLI SHALL exit with code 0 without output.
7. WHEN stdin is not valid JSON, THE CLI SHALL exit with code 0 to avoid blocking unrelated tool calls, and print a parse note to stderr.
8. THE CLI hook exit code SHALL be 2 if and only if at least one verdict action is BLOCK (hook decision property).

### Requirement 11: CLI exit codes

**User Story:** As a CI pipeline, I want distinct exit codes, so that builds fail only when they should.

#### Acceptance Criteria

1. WHEN all verdicts are ALLOW, THE CLI SHALL exit with code 0.
2. WHEN any verdict is WARN or BLOCK and the `--strict` flag is absent, THE CLI SHALL exit with code 0 for warnings and 2 for blocks.
3. WHERE the `--strict` flag is set, THE CLI SHALL exit with code 1 when any verdict is WARN and no verdict is BLOCK.
4. WHEN an internal error occurs, THE CLI SHALL exit with code 3.

### Requirement 12: Property-based tests

**User Story:** As a maintainer, I want the invariants tested with generated inputs, so that edge cases surface before users hit them.

#### Acceptance Criteria

1. WHEN arbitrary strings are generated, THE Parsers SHALL process each without throwing (fast-check property).
2. WHEN an install command is generated with a set of package tokens, THE test SHALL verify every named package is either parsed or reported skipped (completeness property).
3. WHEN the Classifier runs on generated facts, THE Classifier SHALL return a verdict for every input (totality) and the same verdict on repeated runs (determinism).
4. WHEN a malicious advisory is added to any generated facts, THE Classifier SHALL return CURSED (precedence property).
5. WHEN the verdict is DORMANT or ALIVE, THE action SHALL be ALLOW and never BLOCK.
6. WHEN the hook decision is computed from generated verdict sets, the exit code SHALL be 2 exactly when some verdict action is BLOCK.
7. THE test suite SHALL run offline using the fixture DataSource with recorded HTTP fixtures in `packages/core/test/fixtures/`.

### Requirement 13: Core purity and portability

**User Story:** As a web maintainer, I want the engine usable in the browser later, so that the web graveyard can reuse it unchanged.

#### Acceptance Criteria

1. THE `packages/core` module SHALL contain no Node built-in imports and SHALL compile with TypeScript `strict: true` as ESM targeting ES2022.
2. THE `packages/core` module SHALL run unchanged in Node ≥ 20 and in a browser bundle environment.
3. WHEN the Engine is constructed, THE constructor SHALL receive the DataSource as an injected dependency.

## Out of Scope

- MCP server (`packages/mcp`), web graveyard UI (`web/`), Kiro Power packaging (`power/`).
- Any implementation code; this spec covers requirements only.
