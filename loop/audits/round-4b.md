# Audit round 4b (independent, read-only) — 2026-12-03

Auditor: fresh agent, no prior context. Frozen snapshot gw-audit4 @ cbf4bdd. Nothing modified except this file.

## Running notes

- [setup] Another process (not mine, pid started 8:57 PM) was running hook probes in the same gw-audit4 worktree in
  parallel (a sibling auditor); left alone. Live-data timings below may be slowed by it.
- [tests, fresh tree] `npx vitest --run` on the snapshot *before* any build: 19 files FAIL ("Failed to resolve entry for
  package graveward-core"), 459 tests pass. The suite needs `npm run build --workspaces --if-present` first (README
  "Development" line says so; JUDGES/CLAIMS do not ask judges to run tests, so low impact).
- [cli] `check coa@2.0.3 rc@1.2.9 lodahs left-pad …` → coa try 2.0.2, rc try 1.2.8, lodahs try lodash, left-pad try
  "String.prototype.padStart() (built-in)", @vitejs/release-scripts / @e18e/eslint-plugin / @t3-oss/env-nextjs ALIVE.
  R3-2 and R3-3 fixed. `raect`, `axiso` → DORMANT/ALLOW (R3-8 deferred, still true).
- [hook] All R3-6 forms now exit 2: `'npm' i`, `"npm" i`, `n"pm" i`, `npx -- x`, `npx -- create-vitee`,
  `npm exec -- x`, `pnpm dlx -- x`, `npm i loadsh>log 2>&1`; `npm i lodash>log` exit 0. Also block: sudo, env prefix,
  `bash -c "…"`, `sh -c '…'`, `eval "…"`, line continuation, `;`/`&&`/`|` glued, `--registry x`, `lo""adsh`,
  `lodash@npm:loadsh`. Pass (exit 0): `npm i $(echo loadsh)`, `xargs npm i <<< loadsh`, `echo loadsh | xargs npm i`
  (xargs is treated as a bare install of the cwd manifest), `npm i {loadsh,}` (brace expansion),
  `npm i LOADSH` (npm rejects uppercase anyway), `deno add npm:loadsh`, git/tarball URLs. These are the R2-10 class
  (dynamic shell), accepted as out of scope; xargs is the most natural one for an agent.
- [hook] Bare `npm install` at repo root → WARN vitest@^1.1.0 ZOMBIE try 4.1.11 (2.3 s); examples/hijacked-app →
  BLOCK ua-parser-js@0.7.29 CURSED try 0.7.33 (1.8 s), exit 2.
- [gate] `node scripts/gate.mjs` → "GATE PASSED: build, tests, live CLI smoke (request -> DECEASED)" (2 min 44 s).
  After the build: `npx vitest --run` → **67 files / 778 tests passed** (109 s). `npm run build -w web` → OK,
  `index-Do-x9aKi.js` 270.4 kB (87.7 kB gz) / `index-Cp0a909V.css` 21.2 kB — **identical names to the live bundle**.
  Working tree clean after all runs (dist/ is gitignored). Reward-hacking grep (VITEST, import.meta.vitest, NODE_ENV)
  in packages/*/src and web/src: none.
- [mcp] initialize + `graveward_check_packages {specs:[coa@2.0.3, loadsh]}` → "CURSED coa@2.0.3 … successor: 2.0.2",
  "CHANGELING loadsh … successor: lodash". The round-3 "coa → koa" advice is gone from the MCP path too.
  power/graveward/bin/*.mjs byte-identical to bin/*.mjs; no source change under packages/*/src after the last bundle
  (a5c2ce3).
- [hook, perf] Bare `npm install` on a synthetic 63-dependency manifest: 10.2 s, exit 0 — inside the 30 s hook timeout.
- [live] First load (800 px): dated recorded scene "Recorded Dec 3, 2026 — click a stone"; chalk drawer → MAL-2025-46969,
  resurrection **5.6.2** (R3-1 fixed). 2019 Express (live): "0 must be stopped at the gate, 5 need resurrection";
  ledger lodash 4.17.15 → **4.18.1**, express 4.16.0 → **4.20.0**, left-pad → String.prototype.padStart() (built-in).
  Hallucinated installs (live): 5 BLOCK (expresss CHANGELING, lodahs CURSED, 3 PHANTOM) + zod ALIVE; console errors =
  the expected registry 404s only. Pasted `https://github.com/vitejs/vite`: "A quiet night … 26 packages examined",
  DORMANT 5 / ALIVE 21, **0 UNKNOWN** (R3-3 fixed live). But the 26-stone scene is still a pile: 4 lines of 7 overlap,
  back-line labels are covered ("vit…", "…cript", "@ty…/ws"), candle smoke sits behind stones
  (web/src/results/scene-layout.ts: PER_LINE 7, LINE_PITCH 92, scale 1.5 for >8 stones per line → a line's stones are
  taller than the pitch).
- [live, mobile 375 px] scrollWidth 375 (no horizontal scroll); "Recorded Dec 3, 2026 — tap a card" (R3-7b fixed);
  card list, no scene on phones (by design, About page says the ledger is the default below 640 px).
- [live, Rules] Row 8 ZOMBIE now "(with the fixed version when one exists)" (R3-4w fixed). Typo in headstone legend:
  "Marked by a unlit candle" (web/src/pages/rules-of-the-coroner.tsx:91 + verdicts.ts:40 — "a" before a vowel).
- [live, Ward] Documents GRAVEWARD_FAIL_CLOSED=1; Power install line; hook JSON uses timeout 60 while README's snippet
  and .kiro/hooks/graveward-guard.json use 30 (harmless inconsistency).
- [live, About] web/src/pages/about.tsx:29-34 says samples are "never pre-filled" and recorded results are "shown only
  when you accept them or ask for the demo" — but the landing now shows a recorded scene on first load without being
  asked. Copy contradicts behaviour (it is labelled and dated, so it is honest on screen; the About page is stale).
- [live, ALIVE + successor] moment ^2.24.0 → ALIVE / ALLOW, yet the ledger's "Resurrection" column says date-fns
  (packages/core/src/data/successors.json:56). A resurrection path on a healthy stone reads oddly; label it
  "alternative" or drop it for ALIVE.
- [docs] 0 broken relative links across 21 markdown files (scripted); commits 884dc3c, d4ce319, 8e7cfda, acf2525,
  0fba7ff, e232591 exist; `shasum -a 256 -c eval/HOLDOUT.sha256` OK. Per-class totals in BENCHMARK.md:28 add to 95 and
  match eval/results/latest.md + holdout/latest.md (22:00Z / 22:07Z runs, after the round-3 engine merges).
- [docs, drift left] (a) README.md:1 hero `docs/screenshots/graveyard-hijack-week.png` is from 6e55c07 (11:42 EST): it
  still shows "3 must be stopped at the gate, **0 need resurrection**" (the copy R3-7b replaced with "— clean versions
  named"), unwrapped labels and small stones under a large empty sky. It is the first image on GitHub. Same age:
  every file in docs/screenshots/. (b) docs/gallery/2-guard-in-kiro.jpg still says "~13,000 downloads last week"
  (npm API today: 10,594) and quotes session 1, the one without a raw log — round 3 asked to include the gallery in the
  number fix. (c) README.md:35 and JUDGES.md:64 link "three real sessions"; docs/kiro-demo-transcript.md:4 now reports
  **four**. (d) CLAIMS.md:23 and KIRO.md:64 "19 test files use fast-check": 22 test files (+2 generators.ts) import it.
  (e) CLAIMS.md:21 lists the only hosts the site contacts but omits fonts.googleapis.com / fonts.gstatic.com
  (Google Fonts stylesheet loaded by the live page). (f) The raw log
  .kiro/logs/demo-session-3.log:1-2 calls itself "Demo session 4" run in "haunted-app", while README/JUDGES/transcript
  say examples/hijacked-app (protected file: explain in the transcript instead). (g) The raw log shows only
  "[tool] status: Failed" and Kiro's narration — not the hook's stderr text; acceptable, but say so.
- [eval, stale control] eval/results/realworld.json was generated 2026-12-03T19:16Z (committed 933b19c, round 1). The
  engine changed in rounds 2 and 3 (R2-3, R2-6, R3-2, R3-3), and STATE.md's watch list says a rerun "running" — none is
  committed. README/BENCHMARK/SUBMISSION "0 blocks in 308 packages" therefore describes an older engine.
- [compare] Field today (`gh search repos kiroween`, 30 most recent): mostly games/tools with spooky skins. Strongest
  same-theme rival is still asgerami/revenant (npm-published `revenant-mcp`, moonlit-cemetery landing, 747 tests, Kiro
  Power with skills, a Kiro-driven migration proven by tests). pranavsaji/exorcist-98 (247 .kiro files, npx CLI),
  muhammadghiffari/a11y-ghost-hunt (329 .kiro files) and vladimirrott/tolerance-arena (90 .kiro files, 14 stars) show
  breadth. The 2025 grand prize (Harpita-P/Kiro-InteractionKit) had 21 .kiro files and won on a vivid idea + GIF-rich
  README + video. Graveward (92 .kiro files, 778 tests, black-box benchmark with a hash-committed held-out set) leads on
  measured proof and honesty; behind on install friction (curl a bundle vs npx) and on visual proof in the README
  (no GIF/clip of the Kiro block yet; video pending).
- [repo] Remote main is already at 605927c (FEEDBACK.md), ahead of this snapshot; not audited.

---

## Round-3 verification

| ID | Status | Evidence |
|---|---|---|
| R3-1 re-record landing samples | FIXED | Live first load: chalk drawer → "USE INSTEAD 5.6.2 · nearest clean version"; recorded data re-written in cb150a6 on the final engine. |
| R3-2 no unrelated successor; search down | FIXED | CLI `coa@2.0.3` → try 2.0.2, `rc@1.2.9` → try 1.2.8, `lodahs` → lodash, left-pad → "String.prototype.padStart() (built-in)"; MCP says "successor: 2.0.2". classify.ts:103-119 only points at the imitated package for an obscure look-alike or a name with no clean version. |
| R3-3 deps.dev 404 ≠ source error | FIXED | facts.ts:118-122 (404 → no scorecard, no error); CLI @vitejs/release-scripts, @e18e/eslint-plugin, @t3-oss/env-nextjs → ALIVE; live vitejs/vite → 0 UNKNOWN. |
| R3-4 factual drift | PARTIAL (docs) | Fixed: loadsh "over 10,000" (README.md:28, JUDGES.md:62), KIRO.md:109-111 vitest 4.1.11 + vite 6.4.5, SUBMISSION.md:59 PostFileSave, GRAVEWARD_FAIL_CLOSED in README "Honest limits" and the Ward page, Rules row 8 wording. Left: "19 test files" (CLAIMS.md:23, KIRO.md:64; actual 22), gallery 2-guard-in-kiro.jpg "~13,000", README hero screenshot from before R3-7b, "three real sessions" (README.md:35, JUDGES.md:64) vs four in the transcript. |
| R3-5 raw-logged blocked session | FIXED (nits) | .kiro/logs/demo-session-3.log: Kiro runs install, tool Failed, edits pin to 0.7.33, final deps `{'ua-parser-js': '0.7.33'}`; examples/hijacked-app reproduces the block deterministically (verified here: exit 2, CURSED try 0.7.33). Nits: log header says "Demo session 4 … haunted-app"; no README GIF. |
| R3-6 parser leftovers | FIXED | `'npm' i`, `"npm" i`, `n"pm" i`, `npx -- x`, `npm exec -- x`, `pnpm dlx -- x`, `npm i loadsh>log 2>&1` → exit 2; `npm i lodash>log` → exit 0. No regression on 30+ other forms. |
| R3-7 results copy / dense scene | PARTIAL | 7a moon clearance and 7b "clean versions named" / "tap a card" FIXED (live). Dense-scene legibility NOT FIXED: vitejs/vite (26 stones) still overlaps with covered labels. |
| R3-8 transposition distance | NOT FIXED (deferred by decision) | `raect`, `axiso` → DORMANT/ALLOW. |
| R3-9 npm publish | NOT FIXED (outward, deferred) | Install is still curl-a-bundle. |
| R3-10 PostFileSave path / catalog: | NOT FIXED (deferred) | .kiro/hooks/package-json-scan.json still scans root package.json (disclosed KIRO.md:48). |

**Regressions:** none found in engine, hook, MCP or web behaviour. Two pieces of *presentation* drifted behind the
fixes: the README hero image still shows the pre-R3-7b sentence, and the About page describes a first load that no
longer exists (recorded scene now shown unasked). The real-world control (0/308) was not re-run after the round-2/3
engine changes (see below for this audit's own rerun).

---

## Scores (snapshot cbf4bdd + live site, bundle index-Do-x9aKi.js)

### 1. Potential Impact — 8.2/10 (+0.2)
The advice is now right where round 3 found it wrong: hijacked legit packages get the nearest clean version
(packages/core/src/rules/classify.ts:103-119; coa → 2.0.2, rc → 1.2.8), deps.dev 404 no longer produces false UNKNOWN /
fail-closed blocks (packages/core/src/facts.ts:118-122), and the parser closes the last common forms (quoted command
word, `--`, glued redirects). Fail-closed is documented (README "Honest limits", Ward page). The bare-install scan of a
63-dependency manifest takes 10 s, inside Kiro's 30 s hook timeout. Deductions: dynamic package lists pass silently
(`echo x | xargs npm i`, `npm i $(…)`, brace expansion — packages/core/src/parse/shell.ts:140 treats xargs as a plain
wrapper so the line becomes a bare install of the cwd manifest); transposition typos of short names (`raect`) are
DORMANT/ALLOW; adoption is "curl a bundle" while revenant/exorcist ship npm packages.

### 2. Technological Implementation (Kiro depth) — 8.5/10 (=)
778 tests / 67 files green after build; gate passes; four specs, three hook types incl. the product PreToolUse hook
with a verified payload contract (docs/kiro-hook-contract.md), MCP server + Power (byte-identical bundles), two custom
agents, 69 log files including every round's prompts and a raw-logged deterministic block (.kiro/logs/demo-session-3.log);
a verifier loop with rejected-then-redone attempts recorded (loop/ledger.json, KIRO.md:120-124) and reward-hacking
checks added for round 4 (loop-constraints.md). Not higher: the spec's Damerau requirement is still a disclosed
deviation; PostFileSave never exercised in Kiro and scans the wrong file for nested manifests; Kiro surface breadth
(92 .kiro files, no skills dir at workspace level, no Crew app) is behind exorcist-98 / a11y-ghost-hunt; a fresh clone's
`npx vitest --run` fails 19 files until the workspaces are built (README.md:132 says to build first).

### 3. Design (Costume Contest) — 8.2/10 (+0.2)
First load is a dated recorded moonlit graveyard with correct advice (chalk → 5.6.2); samples dig live in one click; the
spooky vocabulary maps 1:1 to verdicts (Rules page legend, web/src/pages/rules-of-the-coroner.tsx:91); results copy now
names clean versions (web/src/results/summary.ts:55-66); phones get a scroll-free card list with "tap a card".
Deductions: the one interaction a curious judge will try — pasting their own repo — renders a pile when there are more
than ~14 direct dependencies (vitejs/vite: overlapping lines, covered labels; web/src/results/scene-layout.ts:4-7,
84-118: LINE_PITCH 92 is smaller than a 1.5-scaled stone + label); no costume on phones; About page copy contradicts the
first-load behaviour (web/src/pages/about.tsx:29-34); small copy nits ("a unlit candle"; ALIVE moment with a
"resurrection" of date-fns).

### 4. Innovation / Idea — 7.6/10 (+0.1)
Still the only entry seen that gates the agent's install at decision time and talks back to the agent with evidence and a
living replacement (README.md:24), delivered as hook + MCP + Power + Action + web from one engine. The successor —
the differentiator — is now correct in every case round 3 flagged. Held back by the crowded "dead npm packages in a
cemetery" theme (asgerami/revenant does migration, which is a bigger promise) and because the idea's strongest moment
(Kiro blocked, self-corrects) is not yet visible without cloning.

### 5. Presentation (docs; video pending) — 8.2/10 (+0.2)
README above the fold is strong and honest (badges link to real results; held-out set by hash; NOT-CLAIMED rows in
CLAIMS.md:24-27); JUDGES.md is a real 5-minute path and step 5 now has a deterministic, raw-logged Kiro scene;
KIRO.md tells the referee/gate story with commits and the audit loop table. 0 broken relative links. Deductions: the
hero image (README.md:1) and all docs/screenshots are from 11:42 and show the old "0 need resurrection" sentence; the
Devpost gallery card 2 still says "~13,000" and quotes the un-logged session; "three sessions" vs four; "19" fast-check
files; the real-world control number predates two rounds of engine changes; no GIF of the Kiro block in the README;
video not recorded yet (not penalised, but it is the deciding asset for Presentation).

OVERALL_SCORE (mean of 8.2, 8.5, 8.2, 7.6, 8.2) = 8.14 → 8.1

---

## Findings (ranked by expected gain per hour; code freeze Fri 10:00 EST, deadline 17:00 EST)

**R4-1 — Re-shoot the README hero and the screenshot set from the live site (S2, docs-only).** Files:
docs/screenshots/graveyard-hijack-week.png (README.md:1) and the rest of docs/screenshots/ (all from 6e55c07, 11:42).
The hero shows "3 must be stopped at the gate, 0 need resurrection" — the exact sentence R3-7b fixed — and an older,
emptier scene. Shoot the Hijack-week live dig at ~1280 px (new sentence "— clean versions named", wrapped labels,
moon clear). Protected: no. Effort 15 min. Gain: Presentation +0.15, Design +0.05.

**R4-2 — Fix the Devpost gallery card and the last number drift (S2, docs-only).** docs/gallery/2-guard-in-kiro.jpg:
"~13,000 downloads last week" → "over 10,000"; better, make the quote panel the raw-logged session 4 ("Version 0.7.29
is a known malicious release … the Graveward hook blocked installing it") with its log path, since session 1 has no raw
log. README.md:35 and JUDGES.md:64 "three real sessions" → "four"; CLAIMS.md:23 + KIRO.md:64 "19 test files" → 22;
CLAIMS.md:21 add fonts.googleapis.com/fonts.gstatic.com; docs/kiro-demo-transcript.md: one line saying the raw log's
header calls it "session 4 … haunted-app" because examples/hijacked-app was split out afterwards (the log itself is
protected). Protected: no. Effort 20 min. Gain: Presentation +0.1.

**R4-3 — Dense-scene legibility for pasted repos (S2, code, before freeze).** Files: web/src/results/scene-layout.ts
(PER_LINE 7, LINE_PITCH 92, sizeFor → 1.5 for full lines), web/test (add a property: for any stone set, a stone's label
box is not covered by a stone in a nearer line, and nothing leaves the frame), maybe graveyard-scene.tsx. Fix: make
the line pitch at least the previous line's tallest drawn stone × scale + label height (~34 units), or shrink the scale
by line count (`sizeFor(lines.length)`), and grow the scene height accordingly; above ~4 lines show back-line labels
only on hover/focus. Check vitejs/vite (26) and a 60-dependency manifest at 800 and 1280 px. Protected: no (do not
touch web/vite.config.ts). Effort 45-60 min. Gain: Design +0.2 — pasting your own repo is what judges do.

**R4-4 — Rerun and commit the real-world control on the current engine (S2, protected: eval/**).** The 0/308 claim in
README/BENCHMARK/SUBMISSION comes from eval/results/realworld.json generated 19:16Z on the round-1 engine; rounds 2-3
changed successors, scorecard handling and CURSED logic. Operator runs `node eval/realworld.mjs` and commits the
result (and updates the per-tree table in BENCHMARK.md:36-43 if versions moved; the script now targets next 16.5.0,
eslint 10.16.0, vite 8.4.1 and a react-scripts scenario). See this audit's own rerun below. Effort 10 min + ~4 min run.
Gain: Presentation +0.05 (keeps the "every number is reproducible" promise true).

**R4-5 — Add a 10-20 s GIF/clip of the hijacked-app block to README "What it looks like in Kiro" (S2, docs-only).**
Reuse the video take (docs/VIDEO-SCRIPT.md scene 0:32-1:12). The 2025 grand prize and the strongest 2026 rivals lead
with moving pictures; Graveward's README shows a composed text block. Protected: no. Effort 20 min after the video.
Gain: Presentation +0.1, Innovation +0.05.

**R4-6 — About page and small copy nits (S3, code-text only).** web/src/pages/about.tsx:29-34: say the landing shows a
dated recorded graveyard on first load (samples are still never pre-filled into the input); verdicts.ts:40 / Rules +
drawer "Marked by a unlit candle" → "an unlit candle" (e.g. SHAPE_NAME 'candle' → 'unlit candle' with an article
helper); Ward page hook timeout 60 vs README/.kiro 30 — pick one. Protected: no. Effort 15 min. Gain: Design +0.05.

**R4-7 — ALIVE packages should not show a "resurrection" (S3, data/web).** moment → ALIVE but ledger "Resurrection:
date-fns" (packages/core/src/data/successors.json:56). Either render successors of ALLOW rows as "Alternative" in the
ledger/drawer (web) or keep successor only for WARN/BLOCK. If engine output changes, re-run benchmarks (verdicts
unchanged). Protected: no. Effort 20 min. Gain: Design +0.03, Impact +0.02.

**R4-8 — Dynamic install lists should warn, not pass silently (S3, code).** packages/core/src/parse/shell.ts:140 and
install-command.ts: `echo loadsh | xargs npm i`, `xargs npm i <<< x`, `npm i $(cat list)`, `npm i {a,b}` → today exit 0
(xargs becomes a bare install of the cwd manifest). Report these as "packages not visible to the guard" on stdout (WARN
channel), and block under GRAVEWARD_FAIL_CLOSED=1. Tests for each form plus "plain `npm install` unchanged". Protected:
no. Effort 30-45 min. Gain: Impact +0.05.

**R4-9 — Publish the CLI/MCP to npm (R3-9 carried; S2, outward — needs explicit operator approval).** packages/cli,
packages/mcp metadata; then README/Ward snippets become `npx graveward hook`. Only if approved and done before the
freeze. Effort 30-60 min. Gain: Impact +0.1, Presentation +0.05.

**R4-10 — Transposition distance (R3-8 carried; S3, code).** packages/core/src/rules/changeling.ts (OSA distance) so
`raect`/`axiso` become CHANGELING; requires both benchmarks + real-world control rerun for new false blocks before
merge. Skip unless R4-3 is done and time remains before 10:00. Effort 45 min + reruns. Gain: Impact +0.05, Tech +0.05.

Docs-only: R4-1, R4-2, R4-5. Protected/operator: R4-4 (eval/**). Code: R4-3, R4-6, R4-7, R4-8, R4-10. Outward: R4-9.
Suggested order: R4-3 (only code item worth the freeze risk) → R4-6 → R4-1/R4-2 → R4-4 → video → R4-5.

**This audit's real-world rerun (scratch copy of eval/realworld.mjs, output outside the repo, current built CLI):**
next 16.4.6 51 / eslint 10.14.0 77 / vite 6.4.6 64 / express 5.3.0 68 / fastify 5.12.8 48 → **0 BLOCK in 308**, 0 UNKNOWN
(eslint has 2 ZOMBIE warns). Scenario react-scripts 5.0.1: 1,210 packages, 0 BLOCK, 34 DECEASED, 23 ZOMBIE, 461 DORMANT.
So the published 0/308 still holds on the current engine; R4-4 is only about committing fresh evidence (and the
react-scripts scenario is a nice extra line for BENCHMARK.md: "1,210 packages of a deprecated toolchain, 0 blocks,
57 warnings"). Downgrade R4-4 to S3.

---

## Only verifiable live
- Kiro firing `PostFileSave` for .kiro/hooks/package-json-scan.json and its payload (R3-10).
- `kiro-cli powers install https://github.com/acirema792/graveward/tree/main/power/graveward` from the GitHub URL, and
  Kiro resolving the Power's relative bin path.
- Whether stdout WARN / "could not verify" text (exit 0) reaches the agent in the Kiro IDE as it does in the CLI.
- Kiro's behaviour when the PreToolUse hook exceeds its timeout (fail-open or fail-closed) on a very large manifest
  (63 deps took 10 s here; 1,210 would not fit in 30 s, but a bare install scans only direct deps).
- npm / deps.dev / OSV rate limits from judges' networks (this audit: 0 UNKNOWN on every live dig, incl. vitejs/vite).
- The Devpost draft (login required — not viewed) and the < 3 min public YouTube video (not yet recorded).
- Remote main is ahead of this snapshot (605927c, FEEDBACK.md + pitch sheet) — not audited.

OVERALL_SCORE=8.1
