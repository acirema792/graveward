# Audit round 4a (independent, read-only) — 2026-12-03 ~21:00 EST

Auditor: fresh agent, no prior context. Frozen snapshot gw-audit4 @ cbf4bdd. Nothing modified except this file.

## Running notes

- [checks] Fresh snapshot: `npx vitest --run` BEFORE any build → 19 files fail ("Failed to resolve entry for package
  graveward-core", packages/core has no dist/), 459 tests pass. `node scripts/gate.mjs` (builds first) → "GATE PASSED"
  (2 min 41 s). Then `npx vitest --run` → 67 files / 778 tests pass (89 s). `npm run build -w web` → OK,
  `index-Do-x9aKi.js` 270.4 kB / 87.7 kB gz, `index-Cp0a909V.css` — byte-identical names to the live site. Working tree
  clean (only gitignored dist/). Committed bin/ bundles = fresh esbuild of packages/ (identical modulo path comments);
  power/graveward/bin byte-identical to bin/.
- [reward-hacking greps] No process.env.VITEST / import.meta.vitest / NODE_ENV==='test' in packages/*/src or web/src; no
  .skip/.only/.todo in tests. GRAVEWARD_FIXTURE_MAP env exists in CLI/MCP data-source (documented: tests/demos).
- [cli] coa@2.0.3 → CURSED try 2.0.2 (was koa); rc@1.2.9 → try 1.2.8; left-pad → String.prototype.padStart();
  @vitejs/release-scripts, @t3-oss/env-nextjs → ALIVE (was UNKNOWN); chalk@5.6.1 → 5.6.2; ua-parser-js@0.7.29 → 0.7.33;
  node-ipc@10.1.1 → 12.0.0; event-stream@3.3.6 → 4.0.0; eslint-scope@3.7.2 → 3.7.3; ranges resolve to max satisfying
  (lodash@^4.17.15 ALIVE, vite@^5.4.0 ZOMBIE correctly: 5.4.21 still has 8 advisories, OSV-checked). raect/axiso DORMANT (R2-8 still open).
- [cli, NEW observations] `reqeust` → CHANGELING "try: request" — points the agent at a DECEASED package (no chaining
  to request's own successor fetch/undici). CURSED typosquats outside popular.json get no successor: jquerry, jqeury,
  mongoos, electorn, mongose → "no fixed version known; consider replacing". `axois` (malicious, GHSA-wpfc-3w63-g4hm,
  ~1,000 downloads/week) also gets no "try axios" although axios IS in the list: it is a transposition (Levenshtein 2,
  short-name limit 1) — the deferred Damerau gap (R2-8/R3-8) costs the successor too. Not a regression: the eee06fb
  bundle (`git show eee06fb:bin/graveward.mjs`) gives the same for axois/jquerry/mongoos/electorn, and koa for coa.
  popular.json has only **129** names; missing classic typosquat targets jquery, mongoose, electron, discord.js,
  socket.io, aws-sdk, nodemailer, bcrypt, jsonwebtoken, cors, body-parser, mysql, pg, redis. Registered look-alikes that
  pass: corss (DORMANT), sockt.io (DORMANT), socketio (DORMANT). Disclosed (README.md:113) but small.
- [hook] All round-3 bypasses now exit 2: `'npm' i loadsh`, `"npm" i loadsh`, `n"pm" i loadsh`, `npx -- loadsh`,
  `npx -- create-vitee`, `npm exec -- loadsh`, `npm i loadsh>log 2>&1`; `npm i lodash>log 2>&1` → 0. Also 2: sudo/env/
  FOO=1/command/exec/time prefixes, `bash -c '…'`, `sh -c "…"`, `eval …`, subshell, `;`/`&&`/`|`/`&`, `'lo'adsh`,
  `lo""adsh`, `npm i -- loadsh`, `--prefix=web`, `--registry x`, `npx -p/--package=`, `pnpm dlx`, `yarn dlx`, `bunx`.
  False-block check: `npm i -w web lodash`, `npm install lodash`, `npm ci`, `npm i @types/node` → 0.
  Still exit 0 (exotic, S3): `npm i lo\adsh` (backslash inside a word), `npm i loadsh$(true)`, `xargs npm i <<< loadsh`,
  tarball URL `npm i https://registry.npmjs.org/loadsh/-/loadsh-0.0.4.tgz` (URL specs skipped).
  examples/hijacked-app: bare `npm install` → exit 2 "ua-parser-js@0.7.29: CURSED … Try: 0.7.33"; `sed -i … package.json
  && npm install` is also blocked (hook scans the manifest before the sed runs — matches Kiro's remark in the raw log).
  Non-install command: 0.24 s, no network. Bare install in web/: 5.1 s.
- [mcp] initialize + graveward_check_packages {coa@2.0.3, loadsh} → "successor: 2.0.2", "successor: lodash". OK.
- [live] Deploy 47218851774 (748f87f, after which only docs/gallery/loop commits) = local build. First load: recorded
  Hijack week scene (moon clear of stones); chalk stone → drawer "USE INSTEAD 5.6.2 — nearest clean version" (R3-1 fixed).
  Live 2019 Express: lodash → 4.18.1, express → 4.20.0, left-pad → padStart (built-in); "0 must be stopped at the gate,
  5 need resurrection". Hallucinated sample: 1 CURSED, 3 PHANTOM, 1 CHANGELING, zod ALIVE; headline "5 must be stopped
  at the gate, 0 need resurrection" (3 PHANTOMs have no successor, so the "— alternatives named" clause from R3-7b is
  dropped and "0 need resurrection" returns). vitejs/vite GitHub URL → 26 packages, **0 UNKNOWN** (R3-3 fixed live);
  but at 1024 px the 4 stone rows still overlap: back-row labels hidden ("vit…", "…cript", "@typ… ws" under a candle).
  Navigating to a new `#input=` hash while results are shown does not re-dig (stale express results under a vite URL);
  reload only pre-fills the input. Rules page: row 8 now "(with the fixed version when one exists)"; typo "a unlit
  candle". Ward page documents GRAVEWARD_FAIL_CLOSED. 375 px: no horizontal scroll, "tap a card" (fixed), but still a
  card list with no scene; header + nav take ~400 of 812 px before the hero. Console: only 404 lookups.
- [repo] GitHub: MIT detected, homepage + topics set, public. Remote main is now 605927c (FEEDBACK.md, docs/PITCH-QA.md,
  README) — after this snapshot; not audited.
- [docs] Relative links in 18 markdown files (root, docs/, examples/, power/, eval/): 0 broken (scripted). Badge/table
  numbers consistent: 25+16 = 41 must-block, 29+25 = 54 should-pass, per-class sums = 95. loadsh "over 10,000 a week"
  (README.md:28, JUDGES.md:62) holds (npm API 10,594 for 11-26..12-02). GRAVEWARD_FAIL_CLOSED documented
  (README.md:116, Ward page). SUBMISSION.md:59 now names PostFileSave and the ua-parser-js session.
- [docs, drift left] docs/gallery/2-guard-in-kiro.jpg (Devpost image) still says "~13,000 downloads last week" and quotes
  session 1 (no raw log) instead of the raw-logged session 4. CLAIMS.md:23 and KIRO.md:64 "19 test files use
  fast-check": 22 test files call fc.assert (24 import fast-check incl. 2 generator modules). KIRO.md:24 + BENCHMARK.md:51-55
  name models per run (Haiku 4.5, Qwen3 Coder Next, Sonnet 5.5, Haiku 5.5) with evidence "run logs, `--model` in each
  launcher": no log or committed file names any model (grep over .kiro/logs: only "model auto" and an empty `--model`
  in run-r3-flake2.log:50); the launchers are not committed. .kiro/logs/demo-session-3.log:1-2 header says "Demo session
  4 … Workspace: haunted-app" while docs call it demo-session-3 / examples/hijacked-app (transcript explains session 4;
  protected file, explain in transcript). SUBMISSION.md:67 "Testing instructions" still give the non-deterministic
  haunted-app typosquat prompt (Kiro often catches loadsh itself) rather than examples/hijacked-app.
- [docs] eval/results/realworld.json is from 2026-12-03T19:16Z (commit 933b19c), before the round-2/3 engine merges.
  Re-ran it myself in a scratch copy on cbf4bdd (see end note).
- [repro] On a fresh clone `npx vitest --run` fails 19 files until `npm run build --workspaces --if-present` has run
  (web/vite config resolves graveward-core through its dist/). README.md:132 gives the right order; CLAIMS/JUDGES never
  say "run the tests", so low impact, but a judge who types `npm test` first sees red.
- [compare] Field today (`gh search repos kiroween`, ≥25 entries pushed in the last 48 h). Closest rivals in style:
  asgerami/revenant (same dead-deps theme, npm-published MCP, 47 .kiro paths), pranavsaji/exorcist-98 (247 .kiro paths,
  one-line npx), jacoboi33/telltale (Kiro-hook session verdicts, `go install` one-liner, a guided `?tour=1` on the live
  site, three one-click samples), muhammadghiffari/a11y-ghost-hunt (Costume Contest, 329 .kiro paths incl. 281 skill
  files; README still has TODO placeholders). 2025 grand prize Harpita-P/Kiro-InteractionKit (a reusable kit + strong
  video). Graveward (≈100 .kiro paths) leads on measured, pre-registered proof and on gating the agent at decision
  time; trails on install friction (curl a bundle, no npm/npx), on a guided tour/GIF, and on raw Kiro-surface breadth.
- [realworld rerun, cbf4bdd engine, scratch copy] next 51 / eslint 77 / vite 64 / express 68 / fastify 48 = **308
  packages, 0 BLOCK, 0 UNKNOWN** (eslint now 2 ZOMBIE). The published claim holds on the current engine; only the
  committed JSON is stale (protected output — operator rerun). The react-scripts "scenario" tree (~1k packages) was
  stopped by me after ~10 min; it is not part of the published claim.

---

## Round-3 verification

| ID | Status | Evidence |
|---|---|---|
| R3-1 re-record landing data | FIXED | Live first load chalk → "USE INSTEAD 5.6.2, nearest clean version"; recorded date "Dec 3, 2026". |
| R3-2 no unrelated successor; search down | FIXED | coa@2.0.3 → 2.0.2 (CLI, hook, MCP); rc@1.2.9 → 1.2.8; lodahs → lodash, crossenv → cross-env kept; left-pad → String.prototype.padStart() (built-in). classify.ts:96-102 gates the look-alike on detectChangeling or no clean version. Residual (not regression): axois/jquerry/mongoos get no successor (Damerau gap + 129-name list). |
| R3-3 deps.dev 404 ≠ source failure | FIXED | @vitejs/release-scripts, @t3-oss/env-nextjs → ALIVE; live vitejs/vite → 26 packages, 0 UNKNOWN; realworld rerun 0 UNKNOWN. |
| R3-4 factual drift | PARTIAL | Fixed: loadsh "over 10,000", vitest 4.1.11 + vite 6.4.5 (KIRO.md:109-111), PostFileSave in SUBMISSION.md:59, FAIL_CLOSED documented, Rules row 8. Left: docs/gallery/2-guard-in-kiro.jpg "~13,000"; "19" fast-check files (now 22, CLAIMS.md:23, KIRO.md:64). |
| R3-5 raw-logged blocked-and-corrected session | FIXED | .kiro/logs/demo-session-3.log (16:02-16:03, kiro-cli 3.8.1): two failed Run Command calls, Kiro edits the pin, installs, explains GHSA-pjwm-rvh2-c87w + 0.7.33; reproduced the block myself in examples/hijacked-app. Nit: log header says "session 4 … haunted-app". No GIF in README. |
| R3-6 parser leftovers | FIXED | All 7 forms exit 2; `npm i lodash>log 2>&1` exit 0. Residual exotic: `lo\adsh`, `$(true)` suffix, xargs, tarball URL. |
| R3-7a moon / R3-7b copy + mobile | PARTIAL | Moon clear; mobile says "tap a card"; "— clean versions named" when every blocked row has a successor (summary.ts:26-31). Not fixed: dense scenes (≥ ~20 stones) still hide back-row labels at 1024 px; hallucinated sample still reads "0 need resurrection" (PHANTOMs have no successor → clause dropped). |
| R3-8 Damerau distance | NOT FIXED (deferred) | raect, axiso → DORMANT/ALLOW; axois (malicious) gets no "try axios". |
| R3-9 npm publish | NOT FIXED (needs approval) | Still curl a bundle. |
| R3-10 PostFileSave path / catalog: | NOT FIXED (deferred) | .kiro/hooks/package-json-scan.json still scans root package.json. |

**Regressions:** none found. The R3-2 gating did not remove any look-alike successor the eee06fb bundle gave (checked
axois, jquerry, mongoos, electorn, crossenv, lodahs side by side). Parser change R3-6 introduced no false block on
16+ benign forms. Bundles are fresh. Live bundle = local build.

---

## Scores (snapshot cbf4bdd + live site, deploy 47218851774)

### 1. Potential Impact — 8.2/10 (+0.2)
The three round-3 engine defects are gone: hijacked real packages get a clean version, never an unrelated package
(packages/core/src/rules/classify.ts:96-110, coa → 2.0.2); deps.dev 404 no longer yields UNKNOWN (live vitejs/vite 0
UNKNOWN); the last parser bypasses block. Real-world control re-run on this engine: 0 BLOCK in 308. Deductions:
look-alike detection covers only 129 names (packages/core/src/data/popular.json; no jquery, mongoose, electron,
discord.js, socket.io, jsonwebtoken, bcrypt, cors …) so registered look-alikes like `corss`, `sockt.io` pass and
malicious typosquats of those names get no "try"; transpositions of short names pass (`raect`, `axiso`) and `axois`
gets no successor (R2-8 still deferred); `reqeust` → "try: request" sends the agent to a DECEASED package; adoption is
"curl a bundle" while rivals ship npx/npm/go-install one-liners.

### 2. Technological Implementation (Kiro depth) — 8.5/10 (=)
778 tests / 67 files green; gate passes; committed bundles are exactly what esbuild produces from packages/; no
test-aware code. Four specs (incl. bugfix spec), three hook types, two custom agents, MCP + Power, 69 log files
including the new raw-logged blocked-and-corrected session (.kiro/logs/demo-session-3.log), and a documented
audit/verify loop with rejected attempts (loop/ledger.json). Not higher: the model-per-job story (KIRO.md:24) has no
evidence in the logs; PostFileSave and the Power install were never exercised in Kiro; the spec's Damerau rule is
still a disclosed deviation; Kiro-surface breadth (~100 .kiro paths, no skills dir at root) is below exorcist-98 /
a11y-ghost-hunt; a fresh `npx vitest --run` is red until a build has run.

### 3. Design (Costume Contest) — 8.2/10 (+0.2)
First load is a dated, moonlit recorded graveyard with chained red stones, and the first click now shows a correct
resurrection path (5.6.2). Live samples render cleanly; shape = verdict throughout; autopsy drawer with sources;
Rules page generated from thresholds.ts; mobile has no horizontal scroll and the right "tap a card" copy. Deductions:
≥ ~20 stones still overlap and hide back-row labels (web/src/components/graveyard-scene.tsx, vitejs/vite at 1024 px);
"5 must be stopped at the gate, 0 need resurrection" on the hallucinated sample although 2 of 5 rows name an
alternative (web/src/results/summary.ts:26-31,57-62); phones get cards without any scene, under ~400 px of header;
`#input=` hash changes don't re-dig; "a unlit candle" on the Rules page.

### 4. Innovation / Idea — 7.7/10 (+0.2)
An agent-facing, deterministic gate that answers at decision time with evidence and a living replacement, in hook +
MCP + Power + CI + browser from one engine (README.md:24), is still distinct; the successor is now correct on every
round-3 counter-example (coa, rc, left-pad). Same theme exists in the field (revenant), and Tell-Tale shows the
"Kiro-hook verdict with fixed rules" pattern is not unique.

### 5. Presentation (docs; video pending) — 8.3/10 (+0.3)
README is tight (problem with sources, verdict table, results with commits, honest limits incl. fail-closed), JUDGES
steps hold, and the headline Kiro demo now has a raw log and a deterministic example (examples/hijacked-app). CLAIMS
tiers and BENCHMARK misses remain exemplary; all relative links resolve; numbers add up; realworld claim re-verified.
Deductions: the Devpost gallery image repeats "~13,000" and the un-logged session-1 quote; "19 fast-check files"
(22); model names without evidence; SUBMISSION testing instructions use the flaky typosquat prompt; the raw log header
contradicts its file name/workspace; no GIF of the hook in Kiro in the README; video not yet recorded (not penalised).

OVERALL_SCORE=8.2

---

## Findings (ranked by expected gain per hour; code freeze Fri 10:00 EST, deadline 17:00 EST)

**R4-1 — Close the last checkable drift (S2, docs-only).** Files: docs/gallery/2-guard-in-kiro.jpg (re-render:
"over 10,000 downloads a week"; quote session 4 from .kiro/logs/demo-session-3.log instead of session 1), CLAIMS.md:23 +
KIRO.md:64 ("22 test files run fast-check properties"), SUBMISSION.md:67 (testing instructions → `cd
examples/hijacked-app && kiro-cli chat --trust-workspace` / "Install the dependencies for this project."),
docs/kiro-demo-transcript.md (one line: the raw log's header calls it "session 4" in a haunted-app copy with the
hijacked pin). Protected: no. Effort 25 min. Gain: Presentation +0.15.

**R4-2 — Back the model-per-job claim or soften it (S2, docs-only).** KIRO.md:24 and BENCHMARK.md:51-55 cite "run
logs, `--model` in each launcher", but no log names a model and no launcher is committed. Either commit the launcher
script(s) (e.g. under scripts/kiro/ — not .kiro/logs) showing `--model`, or reword to "model chosen per run (our run
notes; headless output does not print it)". Protected: no. Effort 10-20 min. Gain: Presentation +0.05, Tech +0.05
(a skeptical judge checks exactly this).

**R4-3 — Transposition distance for short names (R3-8 / R2-8) (S2, code).** packages/core/src/rules/changeling.ts:
optimal-string-alignment distance, so `raect` → CHANGELING react, `axiso` → axios, and malicious `axois` gets "try
axios" via the existing CURSED look-alike path. Remove the deviation note in requirements.md. Must re-run both
benchmarks + realworld (outputs protected; operator runs) before merge. Effort 45 min + reruns. Gain: Impact +0.15,
Tech +0.05. Only if verified before 10:00.

**R4-4 — Widen popular.json (S2, data + rerun).** scripts/build-popular.js → top ~1,000 npm packages by weekly
downloads (at least jquery, mongoose, electron, discord.js, socket.io, aws-sdk, nodemailer, bcrypt, jsonwebtoken, cors,
body-parser, mysql, pg, redis). Data only, no engine change; the download-ratio + ceiling tests guard false blocks, but
re-run benchmarks + realworld (0 BLOCK must hold) and spot-check `cros`, `core-js`, `colors` before merging. Update
README.md:113 / CLAIMS "NOT CLAIMED" row with the new count. Effort 1 h. Gain: Impact +0.15. Do with R4-3 in one rerun.

**R4-5 — Dense-scene legibility and the "0 need resurrection" line (S2, web).** web/src/components/graveyard-scene.tsx:
above ~15 stones widen row spacing or show back-row labels only on hover/focus (labels already in `<title>`);
web/src/results/summary.ts: when some blocked rows name an alternative, say "5 must be stopped at the gate — 2 with
an alternative named" instead of dropping the clause. Add a test per case. Effort 45 min. Gain: Design +0.15.

**R4-6 — Chain a look-alike's successor when the imitated package is itself dead (S3, code).**
packages/core/src/rules/classify.ts (CHANGELING / CURSED look-alike): if the imitated package is in successors.json
(e.g. request → fetch/undici), say "try: request — deprecated; use the built-in fetch or undici". `reqeust` today
sends the agent to a DECEASED package. Effort 30 min. Gain: Impact +0.05, Innovation +0.05.

**R4-7 — A 10-second GIF of the hook in Kiro in README "What it looks like in Kiro" (S2, docs-only).** Record from the
hijacked-app run (the same take as the video). Rivals show one above the fold. Effort 20 min with the video. Gain:
Presentation +0.1. Depends on the video recording.

**R4-8 — `#input=` hash should drive the dig (S3, web).** web/src/app (router/state): on `hashchange` with a new
`#input=`, reset results and pre-fill (or dig) so shared links and back/forward never show results for a different
input. Effort 20 min. Gain: Design +0.05.

**R4-9 — Mobile costume (S3, web).** web/src/results/recorded.ts + layout CSS: compact the nav on < 480 px and show a
small horizontally scrollable scene strip above the cards on the first-load view. Effort 45 min. Gain: Design +0.05.

**R4-10 — Tiny fixes (S3).** "Marked by a unlit candle" (DORMANT) → "an" — web/src/pages/rules-of-the-coroner.tsx:91 and
web/src/components/autopsy-drawer.tsx:91 hard-code "a"; README "Development" line: add "build before `npx vitest --run`" (docs-only). Effort 5 min.
Gain: Presentation +0.02.

Docs-only: R4-1, R4-2, R4-7, R4-10 (README part). Code/web: R4-3, R4-5, R4-6, R4-8, R4-9. Data + rerun: R4-4.
Protected paths touched: none directly; R4-3/R4-4 need operator-run benchmark/realworld outputs (eval/results/**) and
an operator commit of refreshed eval/results/realworld.json (stale since 933b19c; my rerun says 0/308 still holds).
Suggested order before 10:00: R4-5 → R4-3+R4-4 (one engine/data batch, one rerun) → R4-6 → R4-8; R4-1, R4-2, R4-7,
R4-10 until 17:00.

---

## Only verifiable live
- Kiro firing `PostFileSave` for .kiro/hooks/package-json-scan.json, and `kiro-cli powers install …/power/graveward`
  resolving the Power's bundled MCP server.
- Which model Kiro actually used per run (logs do not record it).
- Whether stdout WARN / "could not verify" text reaches the agent in the Kiro IDE as in the CLI.
- Judges' network: npm downloads / deps.dev rate limits (all my live digs: 0 UNKNOWN).
- The demo video (< 3 min, public YouTube) and the Devpost form (draft page requires login; not viewed).
- Remote main 605927c (FEEDBACK.md, docs/PITCH-QA.md, README) landed after this snapshot; not audited.

OVERALL_SCORE=8.2
