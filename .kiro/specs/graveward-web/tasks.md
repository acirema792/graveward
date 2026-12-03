# Implementation Plan: graveward-web

## Overview

Build the static web graveyard in `/web` (Vite + React 18, strict TS, ESM, plain CSS custom properties, no UI kit) that consumes the Graveward engine from `packages/core` via npm workspaces. Another session implements `packages/core` concurrently; all engine access goes through `web/src/engine.ts` (a thin adapter that may temporarily stub core imports until core lands — no core files are ever edited). The plan proceeds: scaffold and tokens → core adapter + pure logic modules (detection, progress, summary, export, codec) with property tests → state machine and Dig controller → components (scene, ledger, drawer, banner) → pages, routing, codegen, deployment config → integration tests and final checkpoint.

## Tasks

- [x] 1. Scaffold the web app and CSS tokens (done: web/package.json, web/vite.config.ts, web/index.html, web/src/main.tsx, web/src/router.tsx, web/src/styles/tokens.css, web/src/styles/base.css, web/README.md, web/test/constraints.test.ts)
  - Create `/web` as an npm workspace member with `vite`, `react@18`, `react-dom`, `typescript (strict, ES2022, ESM)`; `vite.config.ts` with `base: '/graveward/'`, jsdom-free dev config, and a `web/README` build note
  - Create `src/styles/tokens.css` (steering colour/type tokens as CSS custom properties), `base.css` with `:focus-visible` ring on every interactive element (Req 11.2), `scene.css`, `ledger.css`, `drawer.css`, `pages.css`
  - Create `index.html`, `src/main.tsx` (React 18 `createRoot`), and a minimal `src/router.tsx` (zero-dep hash router for 4 routes) with `aria-current="page"` navigation shell
  - Verify: `vite build` succeeds with base `/graveward/`; `dist/` asset URLs all carry the base path (Req 10.4)
  - _Requirements: 10.4, 10.5, 11.2_

- [x] 2. Core engine adapter (workspace import, stub-safe) (done: all sub-tasks ticked)
  - [x] 2.1 Create `src/engine.ts` — the ONLY file importing from `packages/core` (done: web/src/engine.ts, web/test/engine-integration.test.ts, web/test/constraints.test.ts)
    - Re-export types (`Verdict`, `Action`, `Evidence`, `Spec`, `CheckResult`, `Successor`, `Facts`, `DepTree`), build the core live HTTP `DataSource` (global `fetch`), expose `check`/`scan` wrappers accepting `onProgress` and an outer `AbortSignal` composed via `AbortSignal.any` (Req 2.3, 12.2)
    - Add a temporary stub module `src/engine-stub.ts` (same signature, canned `CheckResult`s) selected via env flag while core is mid-implementation; flip to real import when core's `index.ts` lands
    - Verify: `tsc --noEmit` passes against whichever target is active; grep `/web/src` for Node built-in imports returns nothing (Req 12.2)
    - _Requirements: 2.3, 12.1, 12.2, 12.3_

- [x] 3. Input detection (pure) (done: all sub-tasks ticked)
  - [x] 3.1 Implement `src/input/strip-fences.ts` and `src/input/detect.ts` (done: web/src/input/strip-fences.ts, web/src/input/detect.ts, web/test/detect.test.ts)
    - `stripFences`: pure removal of 2–4-backtick fences and surrounding whitespace (Req 1.6)
    - `detect`: pure, total function over the five kinds ordered github-url → package-lock (report lockfileVersion 1/2/3 + count, Req 1.7) → package-json → install-command (report parsed/skipped tokens, Req 1.8) → spec-list; unparsable input yields `DetectError` listing all accepted kinds (Req 1.1–1.3)
    - Engine parsers are consumed via `src/engine.ts` (adapters around core's install-command and lockfile parsers); no parsing logic duplicated in `/web`
    - Verify: `npx vitest --run` example tests for each of the 5 kinds + mixed/noise cases pass
    - _Requirements: 1.1, 1.2, 1.3, 1.6, 1.7, 1.8_
  - [x]* 3.2 Property tests for detection (done: web/test/detect.test.ts)
    - **Property 1: Detection is total and functional** — validates Requirements 1.1, 1.2, 1.3
    - **Property 2: Fence stripping preserves detection** — validates Requirement 1.6
    - **Property 3: Lockfile version reported correctly** — validates Requirement 1.7
    - Generators per design (fullUnicodeString, JSON-ish, URL/command); ≥ 100 iterations, tagged `Feature: graveward-web, Property N`
  - [x] 3.3 Implement `src/input/github-fetch.ts` (done: web/src/input/github-fetch.ts, web/test/dig.test.ts)
    - `raw.githubusercontent.com/{owner}/{repo}/HEAD/package-lock.json` then `…/package.json` chain; both-fail message naming owner/repo (Req 1.4, 1.5); resolved text re-enters `detect()`
    - Verify: mocked-fetch unit tests (200→lockfile, 404→package.json, both 404→error, no Dig started)
    - _Requirements: 1.4, 1.5_

- [x] 4. Pure results logic (done: all sub-tasks ticked)
  - [x] 4.1 Implement `src/results/summary.ts` and `src/results/markdown-export.ts` (done: web/src/results/summary.ts, web/src/results/markdown-export.ts, web/test/results.test.ts)
    - Per-verdict counts, verdict-of-the-night sentence from BLOCK/WARN counts (Req 6.1, 6.2); Markdown report: counts section + one table row per package (verdict, action, evidence, successor) (Req 6.3)
    - _Requirements: 6.1, 6.2, 6.3, 6.4_
  - [x] 4.2 Implement `src/results/stone-model.ts` and `src/results/rank-cap.ts` (done: web/src/results/stone-model.ts, web/src/results/rank-cap.ts, web/test/results.test.ts)
    - `CheckResult + depTree → Stone[]` (shape-per-verdict per steering, height 1..5 by blast radius, row by depth, deterministic x from name hash, epitaph = first evidence line); fog density `1 − alive/total`; cap 150 by severity-then-blast-radius with "+N more in the ledger" (Req 3.1, 3.2)
    - _Requirements: 3.1, 3.2_
  - [x] 4.3 Implement `src/share/hash-codec.ts` and `src/dig/failure-ratio.ts` (done: web/src/share/hash-codec.ts, web/src/dig/failure-ratio.ts, web/test/hash-and-state.test.ts)
    - `encode/decode` with `#input=` sub-fragment, 4 KB gate (Req 9.1–9.4); `offer = unknowns > total/2` (Req 8.1)
    - _Requirements: 8.1, 9.1, 9.2, 9.3, 9.4_
  - [x]* 4.4 Property tests for pure results logic (done: web/test/results.test.ts, web/test/hash-and-state.test.ts)
    - **Property 5: Ledger completeness** — validates Requirements 4.1, 4.2, 4.3 (sort/filter model, with 5.1)
    - **Property 6: Summary counts equal ledger counts** — validates Requirements 6.1, 6.2, 6.4
    - **Property 7: Markdown export covers every package** — validates Requirements 6.3, 6.1
    - **Property 9: Stone capping ranks correctly** — validates Requirements 3.1, 3.2
    - **Property 10: Shape and label accompany every verdict signal** — validates Requirements 3.1, 11.3
    - **Property 11: Hash round-trip and size gate** — validates Requirements 9.1–9.4
    - Arbitrary `CheckResult` generators per design
  - [x]* 4.5 Property tests for state-machine logic (done: web/src/results/source-error-message.ts, web/test/hash-and-state.test.ts, web/test/components.test.tsx)
    - **Property 12: Recorded and live never mix** — validates Requirements 8.1–8.4 (failure-ratio predicate + reducer fold)
    - **Property 13: Error messages name source and count** — validates Requirement 11.5 (implement `src/results/source-error-message.ts` here if 4.3 left it pending)
    - **Property 14: Samples are never pre-filled; a sample click loads and starts the Dig** — validates Requirements 7.2, 7.3 (component-based)

- [x] 5. App state and Dig controller (done: all sub-tasks ticked)
  - [x] 5.1 Implement `src/state/use-app-state.ts` and `src/dig/progress.ts` (done: web/src/state/app-state.ts, web/src/state/use-dig.ts, web/src/dig/progress.ts, web/test/hash-and-state.test.ts, web/test/components.test.tsx)
    - `useReducer` discriminated union (`input | digging | results{source: live|recorded}`); pure progress reducer with `done ≤ total` invariant (Req 2.1); hash written after a completed Dig for ≤ 4 KB inputs, decoded on load without auto-Dig (Req 9.1, 9.2)
    - _Requirements: 2.1, 8.2, 9.1, 9.2_
  - [x] 5.2 Implement `src/dig/dig-controller.ts` (done: web/src/dig/dig-controller.ts, web/test/dig.test.ts)
    - detect → github-fetch when needed → core parse → dedupe → `engine.check` with `onProgress` + `signal`; cancel aborts in-flight requests ≤ 1 s, discards partials, returns to input view (Req 2.2, 2.5); unexpected throws → actionable banner, state `input` (error handling section)
    - _Requirements: 2.2, 2.3, 2.5_
  - [x]* 5.3 Property + integration tests for Dig orchestration (done: web/test/hash-and-state.test.ts, web/test/dig.test.ts)
    - **Property 4: Progress counter tracks completions** — validates Requirements 2.1, 2.2
    - Integration (mocked fetch / fake AbortController): cancel asserts `signal.aborted` and state reset; progress reflects real completions, no timers
    - _Requirements: 2.1, 2.2, 2.5_

- [x] 6. Core UI components (done: all sub-tasks ticked)
  - [x] 6.1 Implement `src/components/input-panel.tsx` and `src/components/sample-bar.tsx` (done: web/src/components/input-panel.tsx, web/src/components/sample-bar.tsx, web/src/samples.ts, web/test/components.test.tsx)
    - Textarea + detected-kind message + start/cancel controls with disabled-state logic (Req 2.5); four samples labelled "Sample", fill-and-detect only, never auto-Dig (Req 7.1–7.3); "Your own repo" inline GitHub URL prompt (Req 7.4); sample JSON payloads in `/web/samples/`
    - _Requirements: 2.5, 7.1, 7.2, 7.3, 7.4_
  - [x] 6.2 Implement `src/components/graveyard-scene.tsx` (done: web/src/components/graveyard-scene.tsx, web/test/components.test.tsx)
    - Pure SVG stones from `Stone[]` with lantern highlight + tooltip (name, verdict, epitaph) on hover AND focus (`tabindex=0`, `role="button"`) (Req 3.4); activation opens drawer (Req 3.5); fog as a single CSS gradient, no per-stone animation; < 640 px vertical stone list (Req 3.6, 4.5); "+N more in the ledger" banner (Req 3.2)
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6_
  - [x] 6.3 Implement `src/components/ledger.tsx` (done: web/src/components/ledger.tsx, web/test/components.test.tsx)
    - One row per `CheckResult`, columns: verdict badge (shape+colour+name), name, version, action, evidence, successor (Req 4.1, 4.2); pure sort/filter model; keyboard-operable sort headers and verdict filter chips (Req 4.3); visible focus rings, row activation opens drawer (Req 4.4); persistent "View the ledger" access from the scene (Req 4.6)
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6_
  - [x] 6.4 Implement `src/components/autopsy-drawer.tsx` (done: web/src/components/autopsy-drawer.tsx, web/test/components.test.tsx)
    - All evidence items (field, value, source URL link, Req 5.1); dependency path `root › parent › pkg` when lockfile (Req 5.2); successor block: value, kind, reason, provenance link (Req 5.3); Escape + labelled close button, focus returns to invoker (Req 5.4)
    - _Requirements: 5.1, 5.2, 5.3, 5.4_
  - [x] 6.5 Implement `src/components/summary-banner.tsx`, `src/components/copy-button.tsx`, `src/components/motion-toggle.tsx` (done: web/src/components/summary-banner.tsx, web/src/components/export-bar.tsx, web/src/components/copy-button.tsx, web/src/components/motion-toggle.tsx, web/test/components.test.tsx, web/test/results.test.ts)
    - Summary counts + verdict of the night (Req 6.1, 6.2); Export control offering Download .md / Copy to clipboard with visible confirmation of which happened (Req 6.3, 6.5); motion toggle defaulting to `prefers-reduced-motion`, overridable both ways via `data-reduced-motion` (Req 11.1)
    - _Requirements: 6.1, 6.2, 6.3, 6.5, 11.1_
  - [x]* 6.6 Component tests (RTL + jsdom) (done: web/test/components.test.tsx)
    - **Property 8: Autopsy render completeness** — validates Requirements 5.1, 5.3
    - Input-panel disabled states (Req 2.5), ledger keyboard navigation (Req 4.3, 4.4), drawer focus return (Req 5.4), sample loading (Req 7.2, 7.3), recorded labelling (Req 8.2, 11.4), motion toggle (Req 11.1)

- [x] 7. Checkpoint - Ensure all pure-logic and component tests pass (done: scripts/gate.mjs, web/test/components.test.tsx, web/test/results.test.ts)
  - Ensure all tests pass, ask the user if questions arise.

- [x] 8. Results view, recorded fallback, and graveyard page (done: all sub-tasks ticked)
  - [x] 8.1 Implement `src/pages/graveyard.tsx` and the recorded-fallback wiring (done: web/src/pages/graveyard.tsx, web/src/components/results-view.tsx, web/src/components/recorded-banner.tsx, web/src/results/recorded.ts, web/public/recorded/express-2019.json, web/test/components.test.tsx)
    - Compose input panel, samples, dig controller, scene, ledger, drawer, banner, export; React error boundary around results (error handling); recorded-fallback offer when `failure-ratio` true, displayed only after acceptance, labelled "Recorded (date)" everywhere, "Retry live" control (Req 8.1–8.4); UNKNOWN live results with actionable errors when declined (Req 8.3)
    - Add `/web/recorded/recorded-result.json` (`{recordedAt, input, results}`) as a placeholder recorded run and a "view recorded demo" link, always labelled
    - _Requirements: 2.4, 8.1, 8.2, 8.3, 8.4, 11.4_
  - [x] 8.2 Integration test: fallback flow (done: web/test/components.test.tsx, web/test/hash-and-state.test.ts)
    - Offer shown iff `unknownCount > total/2`; accept → recorded view with date label and no live rows; decline → live UNKNOWN view; retry re-runs the Dig (mocked engine)
    - _Requirements: 8.1, 8.2, 8.3, 8.4_

- [x] 9. Remaining pages, codegen, and deployment (done: all sub-tasks ticked)
  - [x] 9.1 Implement `src/pages/ward-your-agent.tsx`, `src/pages/about.tsx`, `src/components/app-nav.tsx` (done: web/src/pages/ward-your-agent.tsx, web/src/pages/about.tsx, web/src/components/app-nav.tsx, web/src/ward/snippets.ts, web/test/constraints.test.ts)
    - Install snippets for Kiro hook, MCP server, Power, each with `CopyButton` + visible confirmation (Req 10.1, 10.3); About page with honest-UI note (Req 11.4); keyboard navigation with `aria-current` (Req 10.5)
    - _Requirements: 10.1, 10.3, 10.5_
  - [x] 9.2 Implement Rules-of-the-coroner page + thresholds codegen (done: web/src/pages/rules-of-the-coroner.tsx, web/src/results/precedence.ts, web/test/engine-integration.test.ts)
    - Vite build plugin reads `packages/core/src/rules/thresholds.ts` (read-only) and generates `web/src/codegen/thresholds.ts` re-exporting the values; page renders precedence table + every threshold from generated constants (Req 10.1, 10.2); smoke check: generated file deep-equals core's export
    - _Requirements: 10.1, 10.2_
  - [x] 9.3 GitHub Pages deployment config (done: .github/workflows/pages.yml, docs/screenshots/README.md, web/test/constraints.test.ts)
    - Root-level workflow or `gh-pages` config building `/web` and publishing `dist/` under the `/graveward/` base; add `/docs/screenshots/` placeholder note (no core files touched)
    - _Requirements: 10.4_

- [x] 10. Checkpoint - Full build, test, and constraint sweep (done: web/test/constraints.test.ts, .github/workflows/pages.yml)
  - Ensure all tests pass, ask the user if questions arise.
  - `vite build` green with base `/graveward/`; grep: no Node built-in imports under `/web/src`, no absolute non-base asset URLs in `dist/`; no edits under `packages/*` or `/power`; remove `engine-stub.ts` wiring once core's public API is available and confirm real engine imports
  - _Requirements: 10.4, 12.1, 12.2, 12.3, 12.4_

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- All engine access funnels through `web/src/engine.ts`; while `packages/core` is mid-implementation, the stub (`engine-stub.ts`) keeps the web buildable — flip the import when core's `index.ts` exports land
- No file over ~300 lines; split by responsibility (design's module layout)
- Property tests tagged `Feature: graveward-web, Property N: …` in Vitest, ≥ 100 fast-check iterations
- Requirements coverage map: Req 1 → tasks 3.x; Req 2 → 5.x, 6.1; Req 3 → 4.2, 6.2; Req 4 → 6.3; Req 5 → 6.4; Req 6 → 4.1, 6.5; Req 7 → 6.1; Req 8 → 4.3, 8.x; Req 9 → 4.3, 5.1; Req 10 → 1, 9.x; Req 11 → 1, 6.5, 8.1, 4.4/4.5; Req 12 → 2.1, 10

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1"] },
    { "id": 1, "tasks": ["2.1", "3.1", "4.3"] },
    { "id": 2, "tasks": ["3.2", "3.3", "4.1", "4.2"] },
    { "id": 3, "tasks": ["4.4", "4.5", "5.1", "5.2", "6.1"] },
    { "id": 4, "tasks": ["5.3", "6.2", "6.3", "6.4", "6.5", "9.1"] },
    { "id": 5, "tasks": ["6.6", "8.1", "9.2"] },
    { "id": 6, "tasks": ["8.2", "9.3"] },
    { "id": 7, "tasks": ["7"] },
    { "id": 8, "tasks": ["10"] }
  ]
}
```
