# Design Document: graveward-web

## Overview

The web graveyard is a static Vite + React 18 site in `/web` that imports the Graveward engine from `packages/core` and runs it entirely in the browser against the public CORS-enabled APIs. No backend, no UI kit, plain CSS with custom properties. Deployed to GitHub Pages under base path `/graveward/`. The engine API (parsers, `DataSource`, `classify`, `CheckResult`, `thresholds`) is consumed exactly as designed in `.kiro/specs/graveward-core/design.md`; nothing is redefined here.

**Non-Goals:** the CLI, hook, MCP server and Power (graveward-core and later specs); any server-side rendering; any analytics or accounts.

## Architecture

```mermaid
flowchart LR
  subgraph Web["/web (Vite + React 18, ESM, strict TS)"]
    R[Router] --> PG[Graveyard page] & WA[Ward your agent] & RC[Rules of the coroner] & AB[About]
    PG --> IN[InputPanel + Samples]
    PG --> DIG[DigController]
    DIG --> DET[detect.ts]
    DIG --> ENG[engine.ts browser wiring]
    ENG --> CORE[packages/core index.ts]
    CORE --> DS[core live-http DataSource, global fetch]
    DIG --> V[ResultView: GraveyardScene | Ledger | AutopsyDrawer | SummaryBanner | ExportBar]
  end
  DS --> NET[deps.dev / npm registry / npm downloads / OSV]
```

## Components and Interfaces

Module layout (each file < 300 lines):

```
web/
  src/
    main.tsx                # React root + Router mount
    router.tsx              # tiny hash router (no react-router, zero-dep) for 4 pages
    pages/
      graveyard.tsx         # main tool page: input → dig → results
      ward-your-agent.tsx   # install snippets + copy buttons
      rules-of-the-coroner.tsx
      about.tsx
    input/
      detect.ts             # pure: string → DetectedInput (kind, specs, message) | DetectError
      github-fetch.ts       # repo URL → package-lock.json | package.json text (fetch chain)
      strip-fences.ts       # pure markdown-fence/whitespace stripping
    dig/
      dig-controller.ts     # orchestrates parse → facts → classify, progress, cancel
      progress.ts           # pure progress reducer
      failure-ratio.ts     # pure: failed/checked > 50% predicate
    engine.ts               # browser wiring: inject live DataSource, cache, AbortController
    results/
      summary.ts            # pure: counts, verdict-of-the-night
      markdown-export.ts    # pure: CheckResults → PR-ready Markdown
      stone-model.ts        # pure: CheckResults + depTree → Stone[] (shape, height, row, fog)
      rank-cap.ts           # pure: cap 150 by severity then blast radius
    components/
      graveyard-scene.tsx   # SVG scene from Stone[]
      ledger.tsx            # sortable/filterable/keyboard table
      autopsy-drawer.tsx
      summary-banner.tsx
      input-panel.tsx
      sample-bar.tsx
      copy-button.tsx
      motion-toggle.tsx
      app-nav.tsx
    share/
      hash-codec.ts        # pure encode/decode of Input into URL hash
    state/
      use-app-state.ts     # one reducer hook: input | digging | live-results | recorded-results
    styles/
      tokens.css            # steering colour/type tokens as custom properties
      base.css / scene.css / ledger.css / drawer.css / pages.css
  samples/
    hallucinated-installs.json
    hijack-week.json
    express-2019.json
  recorded/
    recorded-result.json    # bundled at build: {recordedAt, input, results}
  public/
  index.html
  vite.config.ts            # base: '/graveward/'
  codegen/thresholds.ts     # build step output: re-export of core thresholds
  test/                     # Vitest + fast-check + jsdom, mirrors src/
```

### App state

One `useReducer` hook in `state/use-app-state.ts`, no external state library. State shape:

```ts
type AppState =
  | { view: 'input'; input: string; detected: DetectedInput | null }
  | {
      view: 'digging';
      input: string;
      progress: { done: number; total: number };
      cancel: () => void;
    }
  | {
      view: 'results';
      source: 'live' | 'recorded';
      input: string;
      results: CheckResult[];
      depTree?: DepTree;
      recordedAt?: string;
    };
```

The invariant "live and recorded results are never mixed in one view" is structural: `source` is a single discriminator field, and switching to recorded replaces the whole `results` payload (Req 8.2).

### Routing

A zero-dependency hash router (`router.tsx`) over four pages, because GitHub Pages cannot serve client paths. Routes: `#/` (Graveyard), `#/ward-your-agent`, `#/rules`, `#/about`. The shareable input hash (Req 9) uses a distinct sub-fragment `#input=…` handled before routing, so `#input=…` always shows the Graveyard page with a filled input.

## Browser wiring of the core engine

`src/engine.ts` is the only place that touches `packages/core` internals beyond types:

- Builds the core live HTTP `DataSource` (global `fetch` only, per the core design) and passes it to the core `check`/`scan` entry points.
- **Cancellation (Req 2.2):** one top-level `AbortController` per Dig is threaded into a small `fetch` wrapper: core's `live-http.ts` already creates per-request `AbortController`s for timeouts; the web wiring composes its signal with each request's via `AbortSignal.any([...])` where available (Node 20/browsers ≥ 116), otherwise a manual bridge. Abort rejects in-flight fetches within one event-loop turn; all rejection paths map to `source-error`, which the core already treats as UNKNOWN, so no crash.
- **Cache (Req 2.3):** the in-memory cache lives inside core's `live-http.ts` keyed by URL, process (= tab) lifetime. The web app does not add a second network layer.
- **Progress (Req 2.1):** the core's fact-gathering loop already completes specs one at a time with bounded concurrency; `dig-controller.ts` subscribes to per-spec completion events (the engine exposes an optional `onProgress` callback parameter) and feeds the pure `progress.ts` reducer. No timers.

`dig-controller.ts` flow: `detect(input)` → for `github-url`, `github-fetch.ts` resolves the payload text first → core parse → dedupe → core check with `onProgress` and `signal` → `CheckResult[]` → `failure-ratio.ts` decides the recorded-fallback offer → dispatch results.

## Input detection

`detect.ts` is a **pure, total** function `string → DetectedInput | DetectError` (Req 1.3), ordered from most to least specific:

1. `github-url`: `/^https?:\/\/github\.com\/([\w.-]+)\/([\w.-]+?)(?:\.git)?\/?$/` (also accepts `owner/repo` shorthand). Detecting it yields a deferred payload; the actual fetch happens in the controller, not in detection.
2. `package-lock`: input parses as JSON with a numeric `lockfileVersion` (1 | 2 | 3) and a `packages` (v2/3) or `dependencies` (v1) object. Message reports "package-lock.json vN, M packages" (Req 1.7).
3. `package-json`: parses as JSON with a `dependencies`/`devDependencies` object (package-lock excluded above).
4. `install-command`: first token matches `(npm|pnpm|yarn|bun)\s+(install|add|i)`.
5. `spec-list`: fallback — every non-empty line parses as a spec via the core `npm-spec` parser; at least one must succeed (Req 1.2: otherwise a `DetectError` listing all five accepted kinds).

`strip-fences.ts` removes leading/trailing whitespace and ` `…` ` fences before detection (Req 1.6). For `install-command`, tokens flow through the core parser, which reports parsed and skipped tokens (Req 1.8) — surfaced in the detection message ("parsed 4, skipped 2 (flags/paths)").

### GitHub fetch chain (Req 1.4/1.5)

`github-fetch.ts`: `GET https://raw.githubusercontent.com/{owner}/{repo}/HEAD/package-lock.json`; on failure (non-200 or network), `GET …/HEAD/package.json`; `HEAD` follows the default branch. If both fail, a `DetectError`-style message: "Neither package-lock.json nor package.json exists on the default branch of owner/repo" and no Dig (Req 1.5). The resolution is passed back into `detect()` with the fetched text.

## Data Models

All engine-facing types (`Verdict`, `Action`, `Evidence`, `Spec`, `CheckResult`, `Successor`, `Facts`) are imported from `packages/core`; the web adds only these:

```ts
type InputKind = 'package-json' | 'package-lock' | 'install-command' | 'spec-list' | 'github-url';

interface DetectedInput {
  kind: InputKind;
  specs: Spec[]; // parsed via the core parsers (lockfile version in message)
  message: string; // "Detected: package-lock.json v3, 212 packages"
  payloadText?: string; // github-url: fetched lockfile/package.json text
}

interface DetectError {
  acceptedKinds: InputKind[];
  message: string;
}

type ProgressEvent = { type: 'start'; total: number } | { type: 'done' } | { type: 'cancel' };

interface Stone {
  /* as in the Graveyard scene section below */
}

interface RecordedResult {
  recordedAt: string; // ISO date shown in every label
  input: string; // the sample input it was recorded from
  results: CheckResult[]; // full recorded run, one file in web/recorded/
}
```

The single `AppState` discriminated union (input | digging | results-with-source) is defined under Architecture above; `depTree` is the lockfile's name → path map built by the core lockfile parser, used only for stone rows and the autopsy path.

## The Dig

- Start control disabled while input is empty or `detected` is a `DetectError`; during a Dig, input and start stay disabled, cancel enabled (Req 2.5).
- `progress.ts` (pure): events `{type:'start', total}`, `{type:'done'}`, `{type:'cancel'}`; invariant `done ≤ total`, displayed "Digging… N / M packages examined" (Req 2.1).
- Cancel (Req 2.2): aborts the controller, discards partial results, returns to `input` view, all within one second (no retry backoff continues after abort — the wrapper checks the signal before retrying).
- UNKNOWN: comes straight from the core contract — a failed source yields UNKNOWN with the error as evidence (Req 8.3).
- **Recorded fallback offer (Req 8.1):** `failure-ratio.ts` is pure: `offer = results.filter(r => r.verdict === 'UNKNOWN').length > results.length / 2`. When true, the UI shows the offer; the recorded result is displayed **only** after acceptance, replacing the live view entirely and labelled "Recorded (date)" everywhere. A "Retry live" control re-runs the Dig (Req 8.4).

## Graveyard scene

`stone-model.ts` (pure) maps each `CheckResult` plus the dependency tree to a `Stone`:

```ts
interface Stone {
  key: string;
  name: string;
  verdict: Verdict;
  action: Action;
  shape: 'sprout' | 'cross' | 'cracked' | 'hand' | 'outline' | 'runes' | 'mask' | 'candle';
  height: number; // 1..5 from dependent count (blast radius)
  row: number; // 0 = front row (direct deps), else depth
  x: number; // jittered but deterministic (hash of name)
  epitaph: string; // first evidence line
}
```

Shape per verdict follows the steering mapping (rounded/sprout = ALIVE, cross = DECEASED, cracked = ABANDONED, hand = ZOMBIE, translucent outline = PHANTOM, chained runes = CURSED, mask = CHANGELING, unlit candle = DORMANT, plus a plain grey marker for UNKNOWN). Fog density is one scene-level number: `1 − aliveCount / total`, mapped to an overlay opacity (steering: fog = share of non-ALIVE).

`rank-cap.ts` (pure): rank all results by verdict severity (core precedence order, CURSED → … → ALIVE) then blast radius, keep 150, overflow count → "+N more in the ledger" banner (Req 3.2). Rendering > 500 packages within 2 s (Req 3.3) is met by capping at 150 stones and rendering them as plain `<g>` elements without per-frame animation; the steering fog is a single CSS gradient, not per-stone.

`graveyard-scene.tsx` renders pure SVG using the steering tokens (no UI kit, no external graphics, Req 3.6). Hover **and** focus (stones are `tabindex=0` with `role="button"`) show the lantern highlight and a tooltip with name, verdict, epitaph (Req 3.4); activation opens the autopsy drawer (Req 3.5). Under 640 px the scene becomes a vertical list of stones (steering mobile rule) and the ledger is the default view (Req 4.5).

## Ledger, autopsy drawer, summary, export

- `ledger.tsx`: one row per `CheckResult` (Req 4.2), columns verdict badge (shape + colour + name), name, version, action, one-line evidence, successor. Sorting/filtering are pure functions in `ledger.tsx`'s model: `sort(rows, key, dir)` and `filterByVerdict(rows, v)`; header buttons and filter chips are real `<button>`s (keyboard operable, Req 4.3); visible focus ring on rows and controls; row activation opens the drawer (Req 4.4). The ledger is reachable from the graveyard view within one activation at every width (Req 4.6) via a persistent "View the ledger" button.
- `autopsy-drawer.tsx`: all evidence items (field, value, source URL as link, Req 5.1), the dependency path from `Spec.path` rendered as `root › parent › pkg` when present (Req 5.2), and the successor resurrection block: value, kind, reason, provenance link (Req 5.3). Close on `Escape` and a labelled button; focus returns to the invoking stone/row (Req 5.4).
- `summary.ts` (pure): per-verdict counts and the verdict of the night — counts of BLOCK-action and WARN-action verdicts rendered into "N must be stopped at the gate, M need resurrection" (Req 6.1, 6.2).
- `markdown-export.tsx` (pure `markdown-export.ts` + a thin component): heading with per-verdict counts, one Markdown table row per package (verdict, action, evidence, successor). The `Export` control offers "Download .md" and "Copy to clipboard" and states which happened (Req 6.3, 6.5).

## Samples and recorded snapshot

Four sample buttons, each labelled "Sample" (Req 7.1, 11.4). A sample click loads the sample and starts the Dig at once: it fills the input box, runs detection and begins the Dig, and the input is still editable afterwards (Req 7.2, 7.3). Typing or pasting still waits for Dig: only the Dig button starts it. Input is empty on first load; samples apply only on activation (Req 7.3). "Your own repo" opens a small inline prompt for a GitHub URL and treats it as a `github-url` input (Req 7.4).

`recorded/recorded-result.json` is produced at build time by a maintenance script (out of band, same as core fixture recording) and bundled into the static build: `{ "recordedAt": "2026-12-01", "input": "…", "results": [CheckResult…] }`. Displayed only via the fallback offer (Req 8.1) or a "view recorded demo" link, always labelled with the date (Req 8.2, 11.4).

## Shareable URL

`hash-codec.ts` (pure): `encode(input) = '#input=' + encodeURIComponent(deflateToB64(input))` — since inputs are ≤ 4 KB of JSON, plain `encodeURIComponent` is enough; no compression needed. Properties: `decode(encode(x)) === x` (Req 9.3); inputs > 4 KB produce no hash and show the "too large to share" note (Req 9.4). On load with a non-empty `#input=`, the app decodes, fills the input, shows the detected kind, and does **not** start a Dig (Req 9.2); a finished Dig writes the hash for inputs ≤ 4 KB (Req 9.1).

## Pages

- **Graveyard** (`#/`): input panel, samples, dig, results.
- **Ward your agent** (`#/ward-your-agent`): install snippets for the Kiro hook, the MCP server and the Power, each with a `CopyButton` (clipboard + visible confirmation, Req 10.3).
- **Rules of the coroner** (`#/rules`): the verdict precedence table and every threshold. A build step (`vite.config.ts` plugin) copies the _values_ from `packages/core/src/rules/thresholds.ts` into `web/src/codegen/thresholds.ts` at build time, so the page imports generated constants that cannot drift from code (Req 10.2).
- **About** (`#/about`): what Graveward is, honest-UI note, links.
- Navigation exposes the current page (`aria-current="page"`) and is fully keyboard operable (Req 10.5).
- `vite.config.ts` sets `base: '/graveward/'`; all asset URLs honor it (Req 10.4). Deployment: `vite build` → `gh-pages` style action pushing `dist/` to the repo's Pages branch. Static, no backend.

## Accessibility

- `motion-toggle.tsx`: reads `matchMedia('(prefers-reduced-motion)')` as the default, and a visible toggle overrides it in both directions (Req 11.1); a `data-reduced-motion` attribute on `<html>` drives CSS (fog drift, flicker disabled).
- Focus ring: `:focus-visible` styles on every interactive element (Req 11.2).
- Every verdict signal pairs colour with a shape and a text label — badge shape, stone shape, and the verdict name (Req 11.3); UNKNOWN stones also carry a labelled grey marker.
- Error messages are built by a pure `source-error-message.ts`: "deps.dev did not answer for 3 packages — marked UNKNOWN. Retry" — source name and affected count always present (Req 11.5).

## Error handling

- `detect` never throws; GitHub fetch failures and network failures map to `DetectError`/UNKNOWN per above.
- The Dig controller wraps everything: any unexpected throw → an actionable banner, state back to `input`, never a blank page.
- React error boundary around the results view keeps the input page usable if rendering fails.

## Testing strategy

- **Vitest + jsdom + fast-check** for `/web/src`; pure modules (detect, strip-fences, progress, failure-ratio, summary, markdown-export, hash-codec, rank-cap, stone-model, ledger sort/filter) get property tests (≥ 100 iterations, tagged `Feature: graveward-web, Property N: …`) plus example unit tests.
- **Component tests** (React Testing Library, jsdom): input panel states (Req 2.5), ledger keyboard navigation, drawer focus return, sample loading, recorded labelling, motion toggle.
- **Smoke checks** in CI: `vite build` succeeds with base `/graveward/`; built `dist/` references no absolute non-base asset URLs; no Node built-in imports under `/web/src` (grep over `import` statements); generated `codegen/thresholds.ts` deep-equals core's exported `thresholds` (Req 10.2); bundle contains no server endpoints.
- **Integration (mocked fetch):** GitHub fetch chain (lockfile 200 → parse; 404 → package.json; both 404 → error message), cancel aborts in-flight fetches (fake `AbortController`, assert `signal.aborted` and state reset).
- No real network in tests: the engine is exercised with a fixture `DataSource` from core or pure functions only.

## Correctness Properties

_A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees._

### Property 1: Detection is total and functional

_For any_ string, `detect(stripFences(s))` returns exactly one of: a `DetectedInput` (with kind, specs ≥ 1, message) or a `DetectError` (listing accepted kinds) — never both, never neither, never a thrown exception.

**Validates: Requirements 1.1, 1.2, 1.3**

Generator: `fc.oneof(fc.fullUnicodeString(), fc.string({minLength: 0, maxLength: 2000}), JSON-ish generator (random objects rendered with JSON.stringify), URL generator, command generator)`. Strategy: call in try/catch; assert the disjoint union shape.

### Property 2: Fence stripping preserves detection

_For any_ input `s`, `detect(stripFences("```\n" + s + "\n```"))` equals `detect(stripFences(s))`, and for any whitespace-wrapping `w(s)`, the same holds.

**Validates: Requirements 1.6**

Generator: any string from Property 1's generator, wrapped in fences with 2–4 backticks and random leading/trailing whitespace. Strategy: compare results with deep equality.

### Property 3: Lockfile version reported correctly

_For any_ generated lockfile payload with `lockfileVersion` ∈ {1, 2, 3} and 0–50 packages, detection returns kind `package-lock` whose message names the exact version and package count.

**Validates: Requirements 1.7**

Generator: lockfile-shape object generator (`lockfileVersion` constant, `packages` or `dependencies` maps with random names/versions), `JSON.stringify`-ed. Strategy: regex the message for `v{version}` and the count.

### Property 4: Progress counter tracks completions

_For any_ sequence of progress events starting with `{start, total: M}` followed by N `done` events (N ≤ M) and any interleaving of a `cancel`, the rendered count is `min(N, M)` and never exceeds M; after `cancel`, the state is the input view with no results.

**Validates: Requirements 2.1, 2.2**

Generator: `fc.record` with total 1–500, done-count 0–total, random cancel position. Strategy: fold the reducer, assert invariants.

### Property 5: Ledger completeness

_For any_ array of `CheckResult`s, the ledger row list has exactly one row per result — same length, same keys — regardless of the sort key, direction, or verdict filter in force (a filter only removes rows whose verdict differs from the filter).

**Validates: Requirements 4.1, 4.2, 4.3**

Generator: array of arbitrary `CheckResult`s (reuse core's generators: random verdict, name, evidence, successor). Strategy: `rows.length === results.length` (unfiltered); sorting is a permutation (same multiset of keys); `filterByVerdict(rows, v)` equals exactly the rows with verdict `v`.

### Property 6: Summary counts equal ledger counts

_For any_ array of `CheckResult`s, the per-verdict counts in the summary banner equal the number of results with that verdict, their sum equals the total, and the verdict-of-the-night sentence contains exactly the BLOCK-count and WARN-count numbers.

**Validates: Requirements 6.1, 6.2, 6.4**

Generator: same arbitrary results array. Strategy: compute counts two independent ways (summary vs ledger filter) and compare; parse digits from the sentence and compare to counts.

### Property 7: Markdown export covers every package

_For any_ array of `CheckResult`s, the exported Markdown contains one table row per package (row count by newline count of `| name |` rows), includes every package name, and its counts section equals the summary counts.

**Validates: Requirements 6.3, 6.1**

Generator: same arbitrary results array. Strategy: split lines, count data rows, assert every `r.spec.name` appears, compare counts to Property 6's computation.

### Property 8: Autopsy render completeness

_For any_ `CheckResult`, the rendered autopsy drawer includes every evidence item's detail and source URL, and when a `Successor` is present, its value, kind, reason and provenance URL all appear.

**Validates: Requirements 5.1, 5.3**

Generator: arbitrary `CheckResult` with 0–10 evidence items and 50% successor presence. Strategy: render with RTL, assert each `evidence[i].sourceUrl` and `detail`, each successor field, present in `container.textContent` / `querySelectorAll('a[href]')`.

### Property 9: Stone capping ranks correctly

_For any_ array of `CheckResult`s with blast-radius values, the capped set has size `min(150, total)`, and every capped stone's (severity, blast radius) rank is strictly better than every overflowed stone's; the overflow count shown equals `total − capped`.

**Validates: Requirements 3.1, 3.2**

Generator: 0–600 results with random verdicts and dependent counts. Strategy: run `rankCap`, assert sizes, pairwise rank comparison, and banner count.

### Property 10: Shape and label accompany every verdict signal

_For any_ `CheckResult`, its `Stone` descriptor's shape is the steering mapping for its verdict, and its tooltip text contains the verdict name; every ledger row renders the verdict name as text (colour is never the sole carrier).

**Validates: Requirements 3.1, 11.3**

Generator: arbitrary results across all nine verdicts. Strategy: table lookup shape-of-verdict; render a row, assert verdict string in text content.

### Property 11: Hash round-trip and size gate

_For any_ input string of at most 4 KB, `decode(encode(s)) === s`; for any input longer than 4 KB, `encode` produces no hash and the "too large" note is shown; loading with any `encode(s)`-derived hash never starts a Dig.

**Validates: Requirements 9.1, 9.2, 9.3, 9.4**

Generator: `fc.string({maxLength: 4096})` (unicode), plus lengths 4097–5000. Strategy: round-trip deep equality; size-gate boolean; component test for the no-auto-Dig example (example-based, part of the property's test body).

### Property 12: Recorded and live never mix

_For any_ sequence of user actions over the state machine (dig, offer, accept, decline, retry), when the view is `results`, `source` is exactly one of `live` or `recorded`, every rendered result belongs to that source's payload, and a recorded view always renders its `recordedAt` label; the fallback offer is presented iff `unknownCount > total / 2`.

**Validates: Requirements 8.1, 8.2, 8.3, 8.4**

Generator: `failure-ratio` inputs (total 1–100, unknowns 0–total) → offer iff predicate; action sequences (random accept/decline/retry) folded over the reducer. Strategy: assert the `source` discriminator invariant and label presence on every recorded state.

### Property 13: Error messages name source and count

_For any_ multiset of `sourceErrors` grouped by source, each rendered error message contains the source's name and the exact count of affected packages.

**Validates: Requirements 11.5**

Generator: random groupings of `{source, error}` across the four source names with counts 1–20. Strategy: message builder output contains `source` and `String(count)`.

### Property 14: Samples are never pre-filled; a sample click loads and starts the Dig

_For any_ initial app load, the input box is empty and no sample text is present; clicking any sample fills the input with its text and starts the Dig at once, without a further user action.

**Validates: Requirements 7.2, 7.3**

Generator: choice among the four samples. Strategy: example/property hybrid — component test asserting empty input initially, then sample activation assertions.

**Redundancy note (reflection):** the "one headstone per package" part of Req 3.1 is subsumed by Property 9's capping precondition and Property 5's ledger completeness, so no separate headstone-count property is kept. GitHub URL→raw-URL construction is example-tested (4 URL shapes) rather than a property, since the regex is a constant.
