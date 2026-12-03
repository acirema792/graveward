# Requirements Document

## Introduction

The web graveyard is Graveward's public, no-backend surface: a static Vite + React 18 site deployed to GitHub Pages under the base path `/graveward/`. A visitor pastes a package.json, a package-lock.json, an install command, a plain list of specs, or a GitHub repo URL; the app detects the input kind, runs the Graveward engine (imported from `packages/core`) fully in the browser against the public CORS-enabled APIs (deps.dev, npm registry, npm downloads, OSV), and renders the dependency tree as a moonlit graveyard plus an accessible ledger table. This document specifies the web surface only; the engine API (parsers, `DataSource`, `classify`, `CheckResult`, `Evidence`, `Successor`, thresholds) is defined by the graveward-core spec and is consumed, not redefined, here.

## Glossary

- **WebApp**: the browser application in `/web` (Vite + React 18, plain CSS, no UI kit) specified by this document.
- **Engine**: the browser-portable TypeScript library in `packages/core` as designed in `.kiro/specs/graveward-core/design.md` (parsers, facts gathering through a `DataSource`, pure `classify`, `CheckResult` output).
- **Input**: any text submitted by the user in the input box, or reconstructed from the URL hash.
- **InputKind**: one of `package-json`, `package-lock`, `install-command`, `spec-list`, `github-url`.
- **Detection**: the process of determining which `InputKind` a given `Input` represents.
- **Dig**: the act of running the Engine over the parsed specs, with live progress reporting.
- **Graveyard scene**: the SVG visualization that renders one headstone per checked package following the mapping in `.kiro/steering/graveyard-design.md`.
- **Ledger**: the sortable, filterable, keyboard-navigable table listing every checked package.
- **Autopsy drawer**: the detail panel for one package showing all evidence, the dependency path, and the resurrection path.
- **CheckResult**: the per-package engine result: spec, verdict, action, evidence, optional successor.
- **Successor**: the resurrection path for a warned package: a replacement package or fixed version, with provenance (source URL and reason).
- **Verdict of the night**: a one-line plain-language summary of a run, e.g. "3 must be stopped at the gate, 9 need resurrection".
- **Recorded result**: a run result bundled with the static build at build time, labelled with its recording date.
- **Live result**: a run result computed in the browser from the public APIs at view time.
- **Hash state**: the URL fragment (`#…`) carrying the encoded input and, optionally, the view state of a finished run.

## Requirements

### Requirement 1: Multi-kind input detection

**User Story:** As a visitor, I want to paste any dependency-related text and have the site understand what it is, so that I do not have to pick a format first.

#### Acceptance Criteria

1. WHEN the WebApp receives any non-empty Input, THE WebApp SHALL detect exactly one InputKind among `package-json`, `package-lock`, `install-command`, `spec-list`, `github-url`, and display what was detected with a package count where applicable (e.g. "Detected: package-lock.json v3, 212 packages").
2. WHEN the Input cannot be assigned any InputKind with at least one parseable spec, THE WebApp SHALL display a helpful error listing the accepted kinds, and SHALL NOT start a Dig.
3. THE Detection function SHALL be total: for any string, it returns exactly one detected kind or one helpful error, and never throws.
4. WHEN the Input is a GitHub repo URL (matching `github.com/owner/repo`), THE WebApp SHALL fetch `package-lock.json` from `raw.githubusercontent.com` on the repository's default branch, and IF that fetch fails, THEN THE WebApp SHALL fetch `package.json` from the same branch.
5. IF neither `package-lock.json` nor `package.json` can be fetched for a GitHub repo URL, THEN THE WebApp SHALL display a clear message stating that neither file exists on the default branch, and SHALL NOT start a Dig.
6. WHEN the Input is wrapped in Markdown code fences or has leading/trailing whitespace, THE WebApp SHALL strip the fences and whitespace before Detection.
7. THE Detection SHALL classify a `package-lock.json` payload as lockfile version 1, 2 or 3 and report the version in the detection message.
8. WHEN the Input contains a mix of package tokens from an install command plus non-package noise (flags, paths), THE WebApp SHALL parse the package tokens via the Engine's install-command parser and report the parsed and skipped tokens according to that parser's contract.

### Requirement 2: The Dig with live progress and cancellation

**User Story:** As a visitor, I want to run the check with real progress feedback and the ability to stop, so that a slow network never traps me in a loading state.

#### Acceptance Criteria

1. WHEN the user triggers the Dig, THE WebApp SHALL display a progress indicator of the form "Digging… N / M packages examined" where M is the total number of parsed specs and N increments as per-spec facts complete, and the count SHALL reflect actual completions rather than a simulated timer.
2. WHEN the user activates the cancel control during a Dig, THE WebApp SHALL abort all in-flight requests within 1 second and return to the input state, discarding partial results.
3. THE Dig SHALL run entirely in the browser through the Engine with a browser `DataSource` built on the same live HTTP implementation the core provides (global `fetch`, resilience per the core design), with no backend of any kind.
4. WHEN a Dig completes, THE WebApp SHALL render the results view containing the graveyard scene, the ledger, and the summary banner.
5. WHILE a Dig is in progress, THE WebApp SHALL keep the input box and start control disabled, and the cancel control enabled.

### Requirement 3: The graveyard scene

**User Story:** As a visitor, I want to see my dependencies as a moonlit graveyard, so that the state of the project is legible at a glance.

#### Acceptance Criteria

1. WHEN a Dig completes, THE WebApp SHALL render one headstone per checked package as SVG, following the shape-per-verdict mapping, height-per-blast-radius, front-row placement of direct dependencies, depth-based recession, and fog-density mapping defined in `.kiro/steering/graveyard-design.md`.
2. THE WebApp SHALL cap the scene at the 150 most important stones, ranked first by verdict severity (CURSED highest, ALIVE lowest, per the core precedence order) and then by blast radius (dependent count), and SHALL display "+N more in the ledger" for the remainder.
3. WHEN the scene contains more than 500 packages were checked, THE WebApp SHALL render the capped scene within 2 seconds of results arrival on a mid-range 2020 laptop.
4. WHEN the user hovers or focuses a headstone, THE WebApp SHALL display a lantern highlight and a tooltip with the package name, verdict and one-line epitaph (the primary evidence line).
5. WHEN the user clicks or activates a headstone, THE WebApp SHALL open the autopsy drawer for that package.
6. THE WebApp SHALL render the scene as pure SVG with plain CSS custom properties for the steering colour tokens, with no UI kit and no external graphics.

### Requirement 4: The ledger

**User Story:** As a visitor who prefers tables (or uses a screen reader), I want a complete sortable table of every checked package, so that nothing is hidden behind the visualization.

#### Acceptance Criteria

1. WHEN a Dig completes, THE WebApp SHALL render a ledger table with one row per checked package and columns: verdict badge, name, version, action, one-line evidence, successor (when present).
2. THE ledger SHALL list exactly the packages that were checked, with one row per CheckResult and no additional or missing rows.
3. THE ledger SHALL be sortable by every column and filterable by verdict, with both controls operable by keyboard.
4. THE ledger SHALL be keyboard-navigable with a visible focus ring on rows and controls, and each row SHALL open the autopsy drawer on activation.
5. WHEN the viewport is narrower than 640 px, THE WebApp SHALL present the ledger as the default view with the graveyard scene available behind an explicit toggle.
6. THE ledger SHALL remain reachable from the graveyard view within one click or one keyboard activation at every viewport width.

### Requirement 5: The autopsy drawer

**User Story:** As a developer, I want the full evidence trail for one package, so that I can verify the verdict and know what to do next.

#### Acceptance Criteria

1. WHEN the user opens the autopsy drawer for a package, THE WebApp SHALL display every evidence item of that package's CheckResult, each with its field, value and source URL rendered as a link.
2. WHEN the checked package came from a lockfile, THE autopsy drawer SHALL display the dependency path from the root package to it ("who invited the ghost").
3. WHEN the CheckResult carries a Successor, THE autopsy drawer SHALL display the resurrection path: the successor value, its kind (package or version), its reason and a link to its provenance source.
4. WHEN the autopsy drawer is open, THE WebApp SHALL provide a close control operable by keyboard, and focus SHALL return to the invoking headstone or row on close.

### Requirement 6: Summary banner and Markdown export

**User Story:** As a team lead, I want a run summary and a PR-ready report, so that I can share the result in a pull request.

#### Acceptance Criteria

1. WHEN a Dig completes, THE WebApp SHALL display a summary banner with the count of packages per verdict, computed from the CheckResults.
2. WHEN a Dig completes, THE WebApp SHALL display the verdict of the night, a plain-language sentence derived from the counts (e.g. "3 must be stopped at the gate, 9 need resurrection").
3. WHEN the user activates the Export control, THE WebApp SHALL generate a Markdown report containing the per-verdict counts and one table row per checked package (verdict, action, evidence, successor), suitable for pasting as a PR comment.
4. THE summary counts for each verdict SHALL equal the number of ledger rows whose CheckResult has that verdict.
5. WHEN the Export control is activated, THE WebApp SHALL download the report as a file or copy it to the clipboard, and SHALL indicate which of the two happened.

### Requirement 7: Samples

**User Story:** As a first-time visitor, I want labelled sample inputs, so that I can see what Graveward does before trusting it with my own project.

#### Acceptance Criteria

1. THE WebApp SHALL offer four samples, each labelled "Sample": "An agent's hallucinated installs", "Hijack week, Sept 2025" (chalk@5.6.1, debug@4.4.2, @ctrl/tinycolor@4.1.1 and their clean neighbours), "A 2019 Express app" (a package.json containing request, moment, node-uuid, left-pad, lodash@4.17.15, bluebird, express@4.16.0), and "Your own repo" (prompts for a GitHub URL).
2. WHEN a sample is clicked, the WebApp SHALL fill the input box with the sample text, start Detection and start the Dig at once, and the input SHALL remain editable. Input that is typed or pasted SHALL NOT start the Dig until the user triggers it.
3. THE WebApp SHALL leave the input box empty on first load; samples SHALL be applied only when the user clicks them, never pre-filled. A sample click SHALL load the sample and start the Dig at once.
4. WHEN the user activates "Your own repo", THE WebApp SHALL prompt for a GitHub URL and proceed as a `github-url` Input.

### Requirement 8: Recorded fallback

**User Story:** As a visitor when the public APIs are unreachable, I want to see a recorded result instead of a blank page, so that the site is useful even during an outage.

#### Acceptance Criteria

1. IF more than half of the checked packages yield failed sources during a Dig, THEN THE WebApp SHALL offer to display a recorded result bundled with the static build, labelled with its recording date, and SHALL NOT display the recorded result without that offer being accepted.
2. WHEN a recorded result is displayed, THE WebApp SHALL label every part of the view as recorded with the recording date, and SHALL NOT mix recorded and live results in one view.
3. WHEN the user declines the recorded fallback, THE WebApp SHALL display the live results with UNKNOWN verdicts and actionable errors as the evidence, per the core contract.
4. WHILE a recorded result is displayed, THE WebApp SHALL offer a control to retry the live Dig.

### Requirement 9: Shareable URL

**User Story:** As a judge or reviewer, I want a link that reproduces a finished run, so that I can share and re-open the result.

#### Acceptance Criteria

1. WHEN a Dig completes and the Input is at most 4 KB in size, THE WebApp SHALL encode the Input into the URL hash.
2. WHEN the site is loaded with a non-empty hash containing an encoded Input, THE WebApp SHALL decode the hash, fill the input box with the decoded Input, and display the detected kind, without starting a Dig automatically.
3. THE hash encoding SHALL round-trip: decoding the hash of an Input SHALL yield a string equal to the original Input.
4. WHEN the Input exceeds 4 KB, THE WebApp SHALL omit the hash and display a note that the input is too large to share by link.

### Requirement 10: Pages and navigation

**User Story:** As a visitor, I want explanatory pages alongside the tool, so that I can adopt Graveward in my own agent setup and understand its rules.

#### Acceptance Criteria

1. THE WebApp SHALL provide the pages: Graveyard (main), "Ward your agent" (installation instructions for the Kiro hook, the MCP server and the Power, with copy-to-clipboard buttons), "Rules of the coroner" (the verdict precedence table and every threshold), and About.
2. WHEN the "Rules of the coroner" page renders, THE WebApp SHALL read the thresholds from the Engine's `thresholds.ts` values at build time, so the displayed thresholds cannot drift from the code.
3. WHEN a copy button is activated, THE WebApp SHALL copy the snippet to the clipboard and show visible confirmation.
4. THE site SHALL build statically with Vite and deploy to GitHub Pages under the base path `/graveward/`, with all asset URLs honoring the base path.
5. THE navigation SHALL expose the current page and be operable entirely by keyboard.

### Requirement 11: Accessibility and honest UI

**User Story:** As a visitor with reduced motion or using assistive technology, I want the site to remain usable and truthful, so that I can trust what it shows.

#### Acceptance Criteria

1. WHEN the user agent signals `prefers-reduced-motion`, THE WebApp SHALL disable drifting fog, flicker and other animation, and THE WebApp SHALL additionally provide a visible motion toggle that overrides the preference in both directions.
2. THE WebApp SHALL provide a visible focus ring on every interactive element.
3. THE WebApp SHALL pair colour with shape and text label for every verdict signal (badge shape, headstone shape, and the verdict name), so that colour is never the sole carrier of meaning.
4. WHEN any sample or recorded data is displayed, THE WebApp SHALL label it as "Sample" or "Recorded (date)" respectively, per the honest-UI principle.
5. THE WebApp SHALL display actionable error messages naming the failed source and the affected package count (e.g. "deps.dev did not answer for 3 packages — marked UNKNOWN. Retry").

### Requirement 12: Engine integration constraints

**User Story:** As the maintainer, I want the web app to consume only the browser-portable core API, so that the shared engine keeps one decision path across all surfaces.

#### Acceptance Criteria

1. THE WebApp SHALL import the Engine from `packages/core` and SHALL NOT duplicate classification, parsing or threshold logic in `/web`.
2. THE WebApp SHALL use only APIs exported by `packages/core`'s public `index.ts`, with no Node built-ins imported anywhere under `/web`'s source.
3. WHEN the Engine's DataSource requests are executed in the browser, THE WebApp SHALL rely on the public CORS-enabled endpoints (deps.dev, npm registry, npm downloads, OSV) and the core's resilience behaviour, adding no separate network layer.
4. THE WebApp SHALL be implemented in TypeScript `strict: true`, ESM, with React 18, plain CSS using custom properties, and no UI kit or CSS framework.
