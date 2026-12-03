# Audit round 3 (independent, read-only) — 2026-12-03

Auditor: fresh agent, no prior context. Repo HEAD eee06fb. Nothing modified except this file.

## Running notes

- [checks] `npx vitest --run`: 60 files / 719 tests passed (58 s). `node scripts/gate.mjs`: "GATE PASSED: build, tests,
  live CLI smoke (request -> DECEASED)". `npm run build -w web`: OK (JS 267.8 kB / 86.7 kB gz, CSS 21.2 kB).
  Working tree clean after build except an untracked `docs/gallery/` (2 jpgs, not mine, not committed) and this file.
- [cli] Successors now safe: lodash@4.17.15 → 4.18.1 (ALIVE); vitest@1.1.0 → 4.1.11 (ALIVE); vite@^5.4.0 → 6.4.5 (ALIVE);
  hbs@4.4.0 → ZOMBIE, no "try", evidence "no fixed version known; consider replacing"; chalk@5.6.1 → CURSED try 5.6.2,
  debug@4.4.2 → 4.4.3, @ctrl/tinycolor@4.1.1 → 4.2.0 (each ALIVE when checked). R2-3 fixed.
- [cli, still open by design] `raect`, `axiso` → DORMANT/ALLOW (R2-8 deferred; transposition typos of short names pass).
- [hook] All 23 round-2 bypasses re-run: 22 now exit 2 (npm aliases isntall/in/instal/it/install-test, global flags before
  the subcommand, pnpm -C/--filter/--dir, yarn workspace/--cwd/global, bun i/install, pnpm i, npm create/init, pnpm/yarn
  create, `\npm`, corepack). All 6 round-2 false blocks (`-w/--workspace/--prefix <x>`, `--tag/--omit/--loglevel <x>`)
  now exit 0. No regression found on 16 boolean flags (`--save`, `-D`, `-E`, `-O`, `pnpm add -w`, `yarn add -W`,
  `bun add -d`, `-g`, `-r` …): the flag-value table does not swallow the package.
- [hook, BYPASS still/new] exit 0, nothing printed: `'npm' i loadsh`, `"npm" i loadsh`, `n"pm" i loadsh` (quoted command
  word — round-2 listed `'npm'`; only `\npm` was fixed); `npx -- loadsh`, `npx -- create-vitee`, `npm exec -- loadsh`
  (the `--` end-of-options marker is the documented npm 7+ form); `npm i loadsh>log 2>&1` (redirect glued to the
  package; `npm i loadsh >log` with a space is caught). Out of scope/accepted: `for p in loadsh; do npm i $p; done`,
  `node $(which npm) i`, `NPM`/`npm.cmd`.
- [hook] Output: BLOCK message on stderr lists each package with evidence and "Try: …" (incl. CURSED → clean version);
  WARN-only goes to stdout (Kiro's exit-0 context channel per docs/kiro-hook-contract.md). Invalid package.json note on a
  bare install is still written to stderr with exit 0 (hook.ts:184), i.e. the channel the agent does not see.
- [hook, monorepo] This repo: `cd web && npm install`, `cd packages/cli && npm install`, root `npm install` → exit 0
  (WARN: vite@^5.4.0 / vitest@^1.1.0 ZOMBIE — the guard flags its own dev deps). pnpm fixture (pnpm-workspace.yaml,
  `workspace:*`, `catalog:`, `.npmrc @corp:registry=…`, `link:`, `portal:`, `file:`) → all [SKIP] with reasons; manifest
  alias `"lodash":"npm:loadsh@^1"` → BLOCK loadsh with "installed as alias" evidence. R2-2 and R2-7 fixed.
- [hook, minor gap] `catalog:` deps are skipped, not resolved through the catalog, and labelled "(workspace package)";
  `"loadsh": "catalog:"` + catalog entry would pass unchecked. Low severity.
- [hook] PostFileSave (`.kiro/hooks/package-json-scan.json`) is a real Kiro v1 trigger (kiro.dev/docs/hooks), but its
  command always scans the root `package.json` whichever manifest was saved (disclosed KIRO.md:48, STATE). Not run in Kiro.
- [hook/cli, NEW false UNKNOWN amplified by R2-6] A deps.dev Scorecard 404 (no scorecard for the repo — not an outage) is
  pushed as a source error (packages/core/src/facts.ts:118-121) and Rule 9 turns any source error into UNKNOWN
  (classify.ts:258-262). `check @vitejs/release-scripts @e18e/eslint-plugin @t3-oss/env-nextjs` → UNKNOWN (1 of 40
  popular packages sampled; 2 of 26 in vitejs/vite). Since R2-6 the hook now prints "could not verify … proceed with
  care and tell the user" for these, and with `GRAVEWARD_FAIL_CLOSED=1` it **blocks** them (exit 2, verified). Live
  site: vitejs/vite → "UNKNOWN 2 … deps.dev replied HTTP 404 … Retry" (Retry cannot help: the 404 is permanent).
- [live] Deploy 47197970575 (eee06fb) succeeded 20:38Z; live bundle `index-Dh4E_a9V.js`/`index-Cp0a909V.css` = local build.
- [live, STALE first impression] The first-load scene and "see a recorded demo" read web/public/recorded/*.json, last
  written 6e55c07 (11:42 EST), before R2-3/F6. Clicking chalk on the landing scene → "Resurrection path: No successor is
  known for this package" while the live dig and CLI say 5.6.2 (same for debug → 4.4.3, @ctrl/tinycolor → 4.2.0).
  express-2019.json still carries the round-1 bugs: lodash@4.17.15 → **4.17.19** (vulnerable; the original F6 bug) and
  express@4.16.0 → 4.19.2 (live says 4.20.0); hallucinated-installs.json: lodahs → no successor (live: lodash). These
  are what a rate-limited judge sees too (recorded fallback).
- [live] Samples run live, 0 UNKNOWN: hallucinated → 5 BLOCK (lodahs CURSED try lodash, expresss CHANGELING try express,
  3 PHANTOM) + zod ALIVE; Hijack week → 3 CURSED with 5.6.2/4.4.3/4.2.0; 2019 Express → 3 DECEASED, express → 4.20.0,
  lodash → 4.18.1 (ALIVE in CLI). Remaining wrong advice: left-pad → `pad-start` while its own evidence row says
  "use String.prototype.padStart()" (successors.json, round-2 note, unchanged).
- [live, design] Stone labels now wrap ("@ctrl/ tinycolor", "supports- color") with SVG <title> (graveyard-scene.tsx:154)
  — R2-9 fixed for small sets. With 26 packages (vitejs/vite) at 800 px the three rows overlap and back-row labels are
  hidden behind front stones ("vit…", "…script", "es…t-plugin-n").
- [cli/hook/mcp, WRONG ADVICE] `check coa@2.0.3` → `CURSED (try: koa)`; the hook says "Try: koa" and the MCP tool says
  "successor: koa … Instruction: Do not install BLOCK packages; prefer the successor". coa (CLI option parser,
  hijacked Nov 2021) is 1 edit from koa (a web framework). classify.ts:88-101 calls `lookalikeSuccessor` for every
  CURSED name before trying a version, and `findLookalike` there applies no download-ratio/obscurity test, so a
  legitimate hijacked short-named package is told to switch to an unrelated popular one. Benchmark case coa@2.0.3
  (eval/cases.yaml:14) passes because the referee checks verdict + gate only. Related: `rc@1.2.9` → no successor
  ("no fixed version known") although 1.2.8 is the clean latest — the search only looks above the cursed version.
- [docs] Relative links in README/JUDGES/CLAIMS/BENCHMARK/KIRO/SUBMISSION/docs/*/examples/power: 0 broken (scripted).
  Commits 884dc3c, d4ce319 exist; `shasum -a 256 -c eval/HOLDOUT.sha256` OK. `npm run build --workspaces --if-present`
  is now the documented command (README.md:131, BENCHMARK.md:62) — R2-1 fixed.
- [docs, stale] README.md:28 + JUDGES.md:51 "~13,000 downloads last week" for loadsh: npm API today 10,594
  (2026-11-26..12-02). CLAIMS.md:23 "17 test files use fast-check": `grep -rl fast-check packages/*/test web/test` → 21.
  KIRO.md:109-110 "vitest … fixed only in vitest 3.2.6+": the CLI now suggests 4.1.11 because 3.2.6 is itself ZOMBIE;
  web's vite@^5.4.0 is also flagged ZOMBIE by the dogfood hook and is not mentioned. SUBMISSION.md:59 (Kiro write-up
  "Hooks") omits the PostFileSave hook that README/JUDGES/KIRO list. Rules page row 8 says ZOMBIE = "known
  vulnerabilities with a fix", but hbs@4.4.0 is ZOMBIE with "no fixed version known" (precedence.ts text only).
- [docs] The only in-Kiro evidence of the guard actually blocking is session 1, "not saved (transcribed …)"
  (docs/kiro-demo-transcript.md:8); the two raw logs show Kiro catching the name itself. Honest, but the headline demo
  has no raw log. A deterministic repro exists: a package.json pinning a hijacked version an agent will not recognise
  (`ua-parser-js@0.7.29` → CURSED try 0.7.33; `node-ipc@10.1.1` → try 12.0.0) + "Install the dependencies" → bare
  `npm install` → hook blocks. Good for the video and a raw log.
- [mcp] `node bin/graveward-mcp.mjs`: initialize OK; tools/call graveward_check_packages {specs:[…]} and
  graveward_suggest_replacement OK (request → fetch/undici, curated provenance). Power bundles byte-identical to bin/.
- [live, mobile 375 px] No horizontal scroll (scrollWidth 375); card list instead of the scene, so the costume is
  absent on phones; the label still says "click a stone" above cards. Console: only expected 404/502 lookup misses.
- [compare] Public Kiroween 2026 repos pushed today (`gh search repos kiroween`): **asgerami/revenant** — same theme
  (dead npm deps, moonlit-cemetery landing), `revenant-mcp` published on npm, Kiro Power + 8 skill files, 747 tests /
  29 property files, a Kiro-driven migration that proves itself with tests, 47 .kiro files; **pranavsaji/exorcist-98**
  (+ `-crew`) — agent-security scanner, `npx -y @exorcist-98/cli`, 247 .kiro files (49 specs, 13 hooks, 7 agents,
  skills, workflows), pre-registered "Kiro under attack" study, three one-click demos with a 21 s recording in the README;
  kingjethro999/hauntview, MariyamSeemab/Dead-Internet-Museum (3D). Graveward (77 .kiro files) is ahead of most on
  measured proof and honest claims, behind revenant/exorcist on install friction (no npm package; curl a bundle) and on
  a visible in-Kiro recording; it is the only one that gates the agent's install at decision time.
- [late commit a4cd30c, landed during this audit] docs/gallery/ (Devpost images). 3-autopsy-drawer.jpg (live request
  drawer) is accurate. 2-guard-in-kiro.jpg repeats "~13,000 downloads last week" and quotes session 1 as one passage
  ("…blocked by a security hook… I corrected one package name…") joined by an ellipsis — fine with the ellipsis, but it
  is the session without a raw log (see R3-5); the terminal block is a composed card, not a screenshot (its text matches
  the real hook output). Include the gallery in R3-4's number fix.

---

## Round-2 fix verification

| ID | Status | Evidence |
|---|---|---|
| R2-1 docs | FIXED (small drift left) | README.md:49 now true (hook prints "could not verify" on stdout); README.md:131/BENCHMARK.md:62 use `--workspaces --if-present`; JUDGES.md:11-12 holds after a live dig (chalk → 5.6.2); KIRO.md:64-73 lists only real properties; CLAIMS.md:13/README.md:58 say later fixes could see the held-out set; transcript reports 3 sessions with 2 raw logs (.kiro/logs/demo-session*.log); KIRO.md:107-111 vitest note. Left: "17" fast-check files (now 21), "~13,000" loadsh downloads (now 10,594), "fixed only in vitest 3.2.6+" (CLI says 4.1.11). |
| R2-1w Ward page | FIXED | Live #/ward-your-agent: "It does not install the hook. A Power cannot install a hook, so step 2 adds it separately." |
| R2-2 workspaces/.npmrc | FIXED | This repo: `cd web && npm install`, `cd packages/cli && npm install` → exit 0. pnpm fixture: workspace:*, catalog:, link:, portal:, file:, `.npmrc @corp:registry` → [SKIP] with reasons (packages/cli/src/workspace.ts). Gap: `catalog:` not resolved, labelled "workspace package". |
| R2-3 safe successors | FIXED for versions; NEW wrong package successor | lodash@4.17.15 → 4.18.1, vitest → 4.1.11, vite → 6.4.5, chalk/debug/tinycolor → 5.6.2/4.4.3/4.2.0, all ALIVE; hbs@4.4.0 → none + "no fixed version known". But coa@2.0.3 → "try: koa" (classify.ts:88-101 look-alike successor with no obscurity test); rc@1.2.9 → none (1.2.8 is clean; search is upward only). |
| R2-4 parser | FIXED (2 forms left) | 22/23 round-2 bypasses now exit 2; all 6 false blocks now exit 0; 16 boolean-flag forms still exit 2 (no value swallowing). Still bypass: quoted command word (`'npm' i x`, `"npm" i x`), `npx -- x` / `npm exec -- x`, `npm i x>log`. |
| R2-5 Rules page | FIXED | Live Rules row 6 = CHANGELING/WARN "download count could not be fetched"; web/test/engine-integration.test.ts:105 property "first matching row predicts classify() exactly"; MCP description server.ts:29-30 names the WARN case. Nit: row 8 "with a fix" vs hbs. |
| R2-6 UNKNOWN note | FIXED; amplifies a false UNKNOWN | hook.ts:203-245 prints "could not verify … proceed with care" on stdout; `GRAVEWARD_FAIL_CLOSED=1` blocks. Scorecard 404 → UNKNOWN makes this fire (and, fail-closed, block) on real packages (@vitejs/release-scripts, @t3-oss/env-nextjs). Fail-closed is not documented in README/Ward page. |
| R2-7 manifest aliases | FIXED | `"lodash":"npm:loadsh@^1"` → BLOCK loadsh, evidence "installed as alias". |
| R2-9 stone labels | FIXED (≤ ~12 stones) | Wrapped labels + `<title>` (graveyard-scene.tsx:154,185); live "@ctrl/ tinycolor". At 26 stones back-row labels are covered by front stones. |
| R2-11 spec hygiene | FIXED | requirements.md:98-101 known deviations; tasks.md:112-113 "129"; web design updated (e6afb0d). |
| R2-12a PostFileSave hook | FIXED (as scoped) | .kiro/hooks/package-json-scan.json; trigger exists in Kiro v1 hooks docs (kiro.dev/docs/hooks); scans root package.json only (disclosed KIRO.md:48). Not run in Kiro. |
| L2 stdout flush | FIXED | `check … --json` large output piped fine (hbs/coa JSON complete); covered by test per 107f9c4. |
| Deferred | NOT FIXED (by decision) | R2-8 Damerau (`raect`, `axiso` → DORMANT/ALLOW); R2-10 bare installs in subshells; R2-12 Crew app. |

**Regressions introduced by round-2 fixes:** (1) R2-3 made the look-alike successor the first answer for every CURSED
name, so hijacked legit packages near a popular name get an unrelated package (coa → koa), propagated to hook and MCP
"prefer the successor"; (2) R2-6 turned a pre-existing false UNKNOWN (deps.dev 404 = "no scorecard") into a visible
agent-facing note and, with fail-closed, a false block; (3) the recorded landing data was not re-recorded after R2-3, so
the first stone a judge clicks says "No successor is known" and the recorded 2019 Express demo still suggests the
vulnerable lodash@4.17.19 — the round-1 F6 bug resurfacing on the landing path. No regression found in the parser's
flag table (the riskiest round-2 change).

---

## Scores (HEAD eee06fb + live site, deploy 47197970575)

### 1. Potential Impact — 8.0/10 (+0.5)
The guard is now hard to walk around: npm aliases, global flags before the subcommand, pnpm/yarn/bun/corepack forms,
`npm create/init`, manifest aliases and 16 boolean-flag variants all block (install-command.ts, subcommand.ts), and it
no longer false-blocks monorepos or private scopes (packages/cli/src/workspace.ts:106-164) — the adoption killer from
round 2 is gone. Version advice is now safe (lodash → 4.18.1, CURSED → nearest clean). Deductions: wrong package
advice for a hijacked legit name (coa → koa, classify.ts:88-101) delivered to the agent as "prefer the successor"
(MCP and hook); permanent false UNKNOWN on deps.dev 404 (facts.ts:118-121 → classify.ts:258-262), which fail-closed
mode turns into blocks; residual bypasses `npx -- x`, quoted `"npm"`; transposition typos of short names (`raect`)
pass; no npm package, so adoption is "curl a bundle" while rivals ship `npx` / npm MCP packages.

### 2. Technological Implementation (Kiro depth) — 8.5/10 (=)
719 tests / 60 files green (58 s); gate passes; four specs whose tasks.md and requirements.md:98-101 now record known
deviations honestly; three hook types (Stop gate, PreToolUse product hook verified against Kiro's real payload,
PostFileSave scan — .kiro/hooks/*.json); MCP server + Power with byte-identical bundles; two custom agents; 58 log
files incl. round-2 parallel sessions; verifier-approved merges recorded in loop/ledger.json. The two-sided drift
property (web/test/engine-integration.test.ts:105) is a nice touch. Not higher: the core look-alike rule still
contradicts its spec (Damerau, disclosed rather than fixed); PostFileSave scans the wrong file for nested manifests;
breadth of Kiro surfaces (77 .kiro files, no skills dir at root, no Crew app) is well below exorcist-98 (247) and
revenant (skills + 7 hooks); the PostFileSave hook and the Power install were never exercised in Kiro.

### 3. Design (Costume Contest) — 8.0/10 (+0.5)
First load is a moonlit, dated recorded graveyard with chained red stones; labels now wrap and carry the full name
(graveyard-scene.tsx:154,185); live samples dig on one click and render correctly (Express: crosses, zombie hands,
candle); the autopsy drawer and ledger are clean; Rules page explains every shape. Deductions: the very first
interaction — clicking chalk on the landing scene — shows "No successor is known" from stale recorded data
(web/public/recorded/hijack-week.json, 6e55c07) while the live dig says 5.6.2; with ~25+ packages (vitejs/vite) the
three stone rows overlap and back-row labels disappear; "3 must be stopped at the gate, 0 need resurrection" while the
three CURSED rows each carry a resurrection version (web/src/results/summary.ts:42 counts WARN only); phones get a
card list with no costume and a "click a stone" label (recorded.ts:64).

### 4. Innovation / Idea — 7.5/10 (=)
The angle — a deterministic gate that talks to the agent at decision time, with evidence and a living replacement,
shipped as hook + MCP + Power — is still distinct (README.md:24). But the same "dead npm packages in a moonlit
cemetery" theme is in the field (asgerami/revenant, with a Kiro-driven migration that proves itself with tests), and
the successor — the differentiator — is still occasionally wrong (coa → koa, left-pad → pad-start against its own
evidence row).

### 5. Presentation (docs; video pending) — 8.0/10 (+0.5)
README above the fold is strong (hero, badges, live link, 5-minute path, results table with commits, honest limits);
JUDGES.md steps hold when followed in order; CLAIMS.md tiers + NOT-CLAIMED rows; BENCHMARK.md documents misses; the
demo transcript is now honest about two of three sessions not needing the guard. Remaining checkable drift is small but
this entry sells itself on exactness: "~13,000" loadsh downloads (README.md:28, JUDGES.md:51; today 10,594), "17"
fast-check files (CLAIMS.md:23; 21), vitest "3.2.6+" (KIRO.md:110), SUBMISSION.md:59 omits PostFileSave, the
fail-closed switch is undocumented, and the flagship "Kiro got blocked and self-corrected" session has no raw log
(docs/kiro-demo-transcript.md:8). No GIF/recording of the hook in Kiro in the README (rivals have one). Video not
recorded (not penalised).

OVERALL_SCORE=8.0

---

## Findings (ranked by expected gain per hour; freeze Fri 10:00 EST for code, deadline 17:00 EST)

**R3-1 — Re-record the landing/recorded samples on the current engine (S2).** Files: web/public/recorded/*.json via
`npm run build -w graveward-core -w graveward-cli && node web/scripts/record-samples.mjs`. Today the landing chalk
stone says "No successor is known", recorded Express says lodash → 4.17.19 (vulnerable) and express → 4.19.2, lodahs has
no successor. Run it after R3-2/R3-3 if they land, else now; check the scene still renders and the date label updates.
Protected: no. Docs-only: no (data, no code). Effort 15 min. Gain: Design +0.2, Presentation +0.1.

**R3-2 — Never suggest an unrelated popular package for a hijacked real one; search down for a clean version (S2).**
Files: packages/core/src/rules/classify.ts:18-33 and :88-101, packages/core/src/rules/successor.ts (versionSuccessor),
tests, then `npm run bundle && npm run bundle:power`. Fix: use the look-alike successor for CURSED only when the name
would itself pass the CHANGELING obscurity test (downloads below ratio/ceiling, as requirements.md:101 says) or has no
clean published version; otherwise use the version successor, and when nothing clean exists above, offer the highest
clean version below (coa@2.0.3 → 2.0.2 or "none", never koa; rc@1.2.9 → 1.2.8; lodahs still → lodash). Add a
property: a CURSED successor of kind `package` is never a different package when the queried package has a clean
version. Also fix successors.json left-pad → "String.prototype.padStart() (built-in)" (its own evidence says so).
Protected: no (benchmark verdicts unchanged; if packages/core/test/recorded-regression.test.ts expectations move, that
needs operator approval). Effort 45 min. Gain: Impact +0.2, Innovation +0.1.

**R3-3 — A deps.dev 404 means "no scorecard", not "source failed" (S2).** Files: packages/core/src/facts.ts:118-121
(treat NOT_FOUND/404 as `repoArchived` unknown, no source error; keep 5xx/429/timeout as errors),
packages/core/test/recorded.ts:4 fixtures (they currently return 404 for every scorecard, so some test expectations
may shift — review, don't blanket-update), bundles. Test: @vitejs/release-scripts, @e18e/eslint-plugin,
@t3-oss/env-nextjs → ALIVE/DORMANT; hook prints nothing; `GRAVEWARD_FAIL_CLOSED=1` no longer blocks them; live
vitejs/vite → 0 UNKNOWN. Re-run both benchmarks and realworld (eval/** outputs protected — runner only).
Protected: no. Effort 30 min + reruns. Gain: Impact +0.15, Design +0.05.

**R3-4 — Close the last factual drift (S1, docs-only).** README.md:28 + JUDGES.md:51 loadsh "~13,000" → "~10,000"
(or "thousands"); CLAIMS.md:23 "17" → "21"; KIRO.md:109-110 vitest "fixed only in 3.2.6+" → the guard suggests 4.1.11
(3.2.6 has its own advisory) and add that web's vite@^5.4.0 is also flagged ZOMBIE; SUBMISSION.md:59 add the PostFileSave
hook; document `GRAVEWARD_FAIL_CLOSED=1` in README "Honest limits"/hook table and the Ward page "What the guard does"
(web text, optional). Rules page row 8 text (web/src/results/precedence.ts, text only): "known vulnerabilities
(with the fixed version when one exists)". Protected: no. Effort 20 min. Gain: Presentation +0.15.

**R3-5 — Capture one deterministic, raw-logged "Kiro is blocked and self-corrects" session (S2, no code).** Use a copy
of examples/haunted-app whose package.json pins a hijacked version an agent will not recognise (`ua-parser-js@0.7.29`
→ CURSED try 0.7.33, or `node-ipc@10.1.1` → try 12.0.0) and prompt "Install the dependencies for this project." —
bare `npm install` → hook scan → exit 2 → Kiro edits the version. Save the raw log under .kiro/logs/ (protected:
operator commits), add it as session 4 in docs/kiro-demo-transcript.md and CLAIMS.md #8, and use the same run for the
video and a short GIF in README "What it looks like in Kiro". Protected: yes (.kiro/logs only). Docs-only: yes.
Effort 30-45 min. Gain: Presentation +0.2, Tech +0.1.

**R3-6 — Parser leftovers (S2).** Files: packages/core/src/parse/shell.ts / install-command.ts / subcommand.ts + tests.
Unquote the command word (`'npm' i x`, `"npm" i x`, `n"pm" i x`); after npx / npm exec / pnpm dlx treat `--` as end of
options so the next token is the package (`npx -- create-vitee`, `npm exec -- loadsh`); split redirections glued to a
word (`npm i loadsh>log`). Each → exit 2; `npm i lodash>log` → exit 0. Protected: no. Effort 30-45 min. Gain: Impact +0.1.

**R3-7 — Results copy and dense-scene legibility (S1).** Files: web/src/results/summary.ts:42 (count rows with a
successor, or say "3 must be stopped at the gate — clean versions named" instead of "0 need resurrection"),
web/src/components/graveyard-scene.tsx (more row spacing or label back rows only on hover/focus when > ~15 stones),
web/src/results/recorded.ts:64 ("tap a card" on the mobile list). Protected: no. Effort 45 min. Gain: Design +0.15.

**R3-8 — Implement the spec's transposition distance (R2-8, S2).** packages/core/src/rules/changeling.ts: real
optimal-string-alignment distance so `raect` → CHANGELING react, `axiso` → axios; remove the deviation note in
requirements.md:99. Must re-run both benchmarks and the 308-package real-world control for new false blocks before
merging. Protected: no (runner outputs only). Effort 45 min + reruns. Gain: Impact +0.1, Tech +0.1. Skip if it cannot
be re-verified before the freeze.

**R3-9 — Publish the CLI/MCP to npm so setup is `npx graveward …` (S1, outward action — needs explicit operator
approval).** package metadata in packages/cli, packages/mcp; then README/Ward snippets. Rivals (revenant-mcp,
@exorcist-98/cli) install in one line. Protected: no. Effort 30-60 min + approval. Gain: Impact +0.1, Presentation +0.05.
Only if approved and done well before the freeze; otherwise leave in "What's next".

**R3-10 — PostFileSave should scan the saved manifest, and `catalog:` should resolve (S1).** Files:
.kiro/hooks/package-json-scan.json (pass the saved path if Kiro's PostFileSave payload carries it — verify with the same
probe method as docs/kiro-hook-contract.md first), packages/core/src/parse/package-json.ts + workspace.ts (resolve
`catalog:` names through pnpm-workspace.yaml `catalog:` and check them; fix the "(workspace package)" label).
Protected: no. Effort 1 h incl. a Kiro probe. Gain: Tech +0.05, Impact +0.05. Lowest priority.

Docs-only: R3-4, R3-5. Data-only: R3-1. Code: R3-2, R3-3, R3-6, R3-7, R3-8, R3-10. Outward/approval: R3-9.
Suggested order before the 10:00 freeze: R3-2 + R3-3 (one engine batch, one bundle, one benchmark rerun) → R3-1 →
R3-6 → R3-7; R3-4 and R3-5 can land until 17:00.

---

## Only verifiable live
- Whether Kiro fires `PostFileSave` for `.kiro/hooks/package-json-scan.json` in a real session, and what its payload
  contains (needed for R3-10).
- `kiro-cli powers install https://github.com/acirema792/graveward/tree/main/power/graveward` from the GitHub URL, and
  Kiro resolving the Power's relative `bin/graveward-mcp.mjs`.
- Whether WARN/"could not verify" text on stdout (exit 0) reaches the agent in the Kiro IDE as in the CLI.
- deps.dev / npm rate limits from judges' networks (all live digs here: 0 UNKNOWN on samples, 2 UNKNOWN on vitejs/vite
  from deps.dev 404s, not rate limits).
- Demo video (< 3 min, public YouTube) and the Devpost form fields (copy in SUBMISSION.md).

OVERALL_SCORE=8.0
