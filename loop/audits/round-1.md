# Audit round 1 (independent, read-only) — 2026-12-03

Auditor: fresh agent, no prior context. Repo HEAD 795bae6. Nothing in the repo was modified except this file.

## Running notes (appended as the audit proceeds)

- [early] `.kiro/settings/mcp.json` does NOT exist (`ls .kiro` → agents, hooks, logs, specs, steering). README.md:24 and
  KIRO.md:79-80 both claim it. Kiro's own log says the write was refused: `.kiro/logs/run-08-integrations.log:336,372`
  ("`.kiro/settings/mcp.json` is also missing ... One task is blocked"). `dependency-warden.md` sets `includeMcpJson: true`
  and `tools: ['@graveward']`, so the custom agent has no MCP server to load in a fresh clone.
- [early] KIRO.md:98 links `BENCHMARK.md`, which does not exist. JUDGES.md and CLAIMS.md also absent
  (judge-auditor.md:24 references JUDGES.md).
- [checks] `npx vitest --run`: 39 files / 415 tests passed (48 s). `node scripts/gate.mjs`: "GATE PASSED: build, tests, live CLI
  smoke (request -> DECEASED)". `npm run build -w web`: OK (JS 252 kB / 81 kB gz, CSS 21 kB).
- [cli] `check request nodemailer-pro` → WARN DECEASED (try built-in fetch/undici) + BLOCK PHANTOM, exit 2. Good.
- [cli, BUG] ZOMBIE "try" version is itself vulnerable: `lodash@4.17.15 → try 4.17.19`, but `check lodash@4.17.19` → ZOMBIE
  (try 4.17.21). `minimist@1.2.0 → try 1.2.3` while eval/cases.yaml:56 itself says "fixed 1.2.6". `vitest@1.1.0 → try 1.6.1`
  while the same evidence list cites GHSA-5xrq-8626-4rwp (fixed 3.2.6). Root cause: packages/core/src/rules/successor.ts:58-60
  picks the LOWEST fixed version among advisories; spec says so too (.kiro/specs/graveward-core/design.md:222,
  graveward-classify-bugfix/bugfix.md:42,250). Must be the lowest version that clears ALL containing advisories (max of fixes).
- [cli, fail-open] npm downloads API 429s during normal use (seen 3x in 10 min: `@babel/core`, `colors`, `event-stream` → UNKNOWN
  "npm-downloads: HTTP 429"). Downloads are fetched only for changeling candidates (packages/core/src/facts.ts:21-22,82-88), and
  CHANGELING requires `weeklyDownloads !== undefined` (packages/core/src/rules/classify.ts:73). So under rate limiting a
  look-alike name falls to UNKNOWN → ALLOW (classify.ts:177-186). `loadsh` only stayed blocked because its registry deprecation
  text says "typosquat" (rule 5); evidence flipped between `changeling-pattern` and `typosquat-deprecation` run to run.
  Retry is 2 tries at 250/1000 ms (live-http.ts:17-18), ignores Retry-After.
- [hook] Correct: `npm i -D`, `cd x && npm install`, `a; npm i b`, `pnpm/yarn/bun add`, `sudo npm i -g`, `NODE_ENV=.. npm i`,
  `@latest`, scoped phantom `@types/nodee` → PHANTOM; `echo "npm install loadsh" > f` → allowed (good).
- [hook, BYPASS] `npm install lodash@npm:loadsh` → exit 0 (npm alias hides the real package). `npx loadsh` → exit 0 (npx
  fetches and EXECUTES an unchecked package; hallucinated `npx some-mcp-server` is the most common agent pattern).
  git+https / tarball URLs → exit 0 with no message (silently skipped; KIRO.md:64 says skipped specs are "reported").
- [hook, false positive] heredoc prose `cat > README.md <<EOF\nRun npm install loadsh to start\nEOF` → BLOCK, and also parses
  "to"/"start" as packages (warns `start: DECEASED`). Listed in loop/STATE.md watch list; confirmed.
- [hook] bare `npm install` in this repo warns `vitest@^1.1.0: ZOMBIE` on Graveward's own package.json — the repo trips its
  own guard (judges running the dogfood hook will see it).
- [fail-open, reproduced] With the downloads API forced to 429 (fetch shim, no repo change), `check expresss reactt` →
  `[ALLOW] expresss - UNKNOWN`, `[ALLOW] reactt - UNKNOWN`; hook on `npm install expresss axois` blocks only axois (OSV) and
  lets expresss through. npm's 429 has `retry-after: 0` and NO `access-control-allow-origin`, so in the browser it surfaces
  as a CORS "Failed to fetch".
- [live site] https://acirema792.github.io/graveward/ is up (200, same bundle hash as local build `index-BMAfnWoZ.js`).
  Flagship sample "An agent's hallucinated installs" → "5 must be stopped at the gate", but `zod` came back UNKNOWN
  ("npm-downloads: Failed to fetch", red banner on the first screen of the demo). Browser resource timing shows
  `api.npmjs.org/downloads/point/last-week/zod` requested 3x although zod is in popular.json and `isChangelingCandidate('zod')`
  is false in Node — unexplained; investigate before the video.
- [live site] Landing above the fold at 1280x800 is a dark textarea and a heading; samples sit below the fold; picking a
  sample only fills the textarea (second click on Dig needed). The graveyard scene is a wide empty sky with ~40 px stones,
  names truncated ("react-dom-util…", "express-jwt-au…"). Autopsy drawer works and cites OSV URLs. `lodahs` CURSED shows
  "No successor is known" although it is a 1-edit look-alike of lodash (changeling successor is lost when rule 1 wins).
- [live site, BROKEN SNIPPET] "Ward your agent" → step 3 MCP config is `{"command":"node","args":[".kiro/graveward.mjs","mcp"]}`
  (web/src/ward/snippets.ts:32). `node bin/graveward.mjs mcp` prints "Unknown command: mcp" and the help text. The MCP server
  lives only in bin/graveward-mcp.mjs (that one answers initialize + tools/list correctly). Anyone following the site's
  instructions gets a dead MCP server.
- [power] power/graveward/mcp.json runs `node bin/graveward-mcp.mjs` relative to the user's workspace, which a power install
  does not provide (INSTRUCTIONS.md:17-22 tells the user to copy the file by hand). The Power is not self-contained.
- [repo] GitHub About: description set, license MIT detected, but homepage (live URL) empty and no topics.
- [IMPORTANT, provenance] The working tree changed under me: from 11:48 an uncommitted Kiro run 12 ("L1 downloads") edited
  packages/core/src/{facts,engine,index}.ts, rules/changeling.ts, bin/*.mjs and added packages/core/test/downloads-scope.test.ts.
  My vitest run (11:45, 415/415) and the live site reflect HEAD; later CLI probes hit the in-flight bin. Scores below are for
  HEAD + live site; the in-flight change is judged separately.
- [live, S3] At HEAD the engine fetches npm downloads for EVERY package (live bundle `index-BMAfnWoZ.js`: `const l=await
  t.npmWeeklyDownloads(e.name)` unconditionally). Pasting `https://github.com/expressjs/express` on the live site →
  "The public APIs are not answering — 33 of 44 packages came back UNKNOWN" (239 CORS errors in console). This is the first
  thing a judge will try with their own repo. In-flight L1 gates downloads to changeling candidates, which fixes the volume.
- [in-flight L1 still fails open] With the in-flight bin and downloads forced to 429: `expresss`, `reactt` → UNKNOWN/ALLOW
  (re-run at 11:5x against bin mtime 11:52:42). L1's ledger text says "downloads failure never forces UNKNOWN": if that lands,
  a candidate whose downloads lookup fails would fall through to ALIVE/DORMANT — silently allowed AND labelled healthy. A
  changeling candidate with no downloads answer must WARN (name the look-alike), not ALLOW.
- [live] Share link restore works only on a fresh load: navigating an open tab to another `#input=` does nothing
  (pages/graveyard.tsx:14-16 reads the hash once on mount). Minor.
- [benchmark, in-flight] eval/results/latest.md in the working tree (run 16:55Z, with L1 applied) = 52/54: `expres` hook
  block→ALLOW, `reactt` → UNKNOWN. HEAD's committed result is 54/54. Same fail-open, now visible in the referee. Also
  "Stable across 1 runs: yes" is printed for a single run (meaningless claim).
- [cli] `scan` of invalid JSON prints an error and exits 0 (a CI action would pass on a broken manifest); `scan` of `{}`
  prints nothing; a dependency `"loadsh": "github:foo/bar"` is looked up on the registry and BLOCKED (false block on a git dep).
- [docs] README.md (HEAD) has no live-site link, no image, no benchmark number, no mention of Kiroween/KIRO.md/licence;
  docs/screenshots/*.png (5 files) exist but nothing embeds them. KIRO.md:63 "≥100 runs each" — hook-bare.test.ts:172,
  results.test.ts:134,207, components.test.tsx:110 use 40. KIRO.md:23 cites "branches web, integrations" — not on origin
  (`git ls-remote` shows only main); cite merge commits 0fba7ff / e232591 instead.
- [specs] tasks.md checkboxes: graveward-core 34 [x] / 26 [ ] (tasks 6, 8, 12-16 left unticked after the run-1 story),
  graveward-web 0 [x] / 33 [ ] although the web app ships, integrations 1 [ ] (5.2 mcp.json, honestly marked BLOCKED).
- [compare] Kiroween 2025 grand prize (Harpita-P/Kiro-InteractionKit): banner image + GIF per app in the README's first
  screen, "Clone and open in Kiro" in 3 lines, hooks that extend the project (`auto-integrate-*-gesture.kiro.hook`),
  `.kiro/settings/mcp.json` committed. 2026 Costume Contest rival Haadesx/Kiroween26 (TabQuest): hero GIF with alt text as
  line 1, "Live demo" link line 3, category named, homepage set in About, 78 files under .kiro. JamesHu6657/agent-mesh:
  a "For Kiroween judges" section. Graveward has none of: hero image, live link, judges section, homepage.

---

## Scores (HEAD 795bae6/4315c51 + live site; in-flight run 12 not counted)

### 1. Potential Impact — 7/10
Evidence: real, current problem stated well in web/src/pages/about.tsx and the video script (agents running `npm install`,
invented names, Sept-2025 hijack); one-command CLI that works from a bare copy of bin/graveward.mjs (tested in an empty dir);
hook blocks `npm i -D`, chained, sudo, pnpm/yarn/bun, scoped phantoms. Against it: a stranger pasting their own repo on the
live site gets "33 of 44 packages came back UNKNOWN" (express), the flagship sample shows a red UNKNOWN banner for `zod`;
the guard fails open for look-alikes whenever npm's downloads API rate-limits (classify.ts:73 + 177-186); `npx <pkg>` and
`npm i x@npm:evil` bypass it; the "Try:" version for lodash@4.17.15 is itself vulnerable (successor.ts:58-60); the site's
MCP snippet does not run (snippets.ts:32). A security tool is judged on whether it can be trusted on first use; today it
cannot quite be.

### 2. Technological Implementation (Kiro depth) — 8/10
Evidence: four specs including a bugfix spec (.kiro/specs/graveward-classify-bugfix/bugfix.md), requirements-first and
quick workflows (.config.kiro), four steering files with a fileMatch-scoped design system (graveyard-design.md:1-4), two
hooks with distinct jobs (Stop done-means-done gate, PreToolUse product guard), two custom agents with tool/permission
scoping, an MCP server (bin/graveward-mcp.mjs answers initialize/tools/list), a Power, a verified hook contract
(docs/kiro-hook-contract.md), 30+ committed prompt/run logs, fast-check properties, a black-box referee with a hash-committed
held-out set. This is deeper than most entries. Deductions: `.kiro/settings/mcp.json` is claimed (README.md:24, KIRO.md:79-80)
but absent, so the dependency-warden agent (`includeMcpJson: true`, `@graveward`) has no server in a fresh clone; spec task
lists are visibly unfinished (core 26 unticked, web 0/33 ticked); the Power depends on a file the user must copy by hand.

### 3. Design (Costume Contest) — 6.5/10
Evidence: coherent themed vocabulary that carries meaning (verdict → stone shape: chains/cross/zombie hand/candle, "autopsy"
drawer with cited evidence, "resurrection path", "Rules of the coroner"), accessible ledger default under 640 px, motion
toggle, keyboard focus management (app.tsx:21-27), mobile layout clean. Against it: the first screen at 1280x800 is a dark
heading and an empty textarea — no graveyard, no moon, no costume until after a Dig; samples are below the fold and a
sample click only fills the box; the scene is a mostly empty sky with ~40 px stones and truncated names
("react-dom-util…"); the first live result most judges see carries a red error banner. For a category that asks for an
"unforgettable" haunting UI, the haunting is hidden behind two clicks and rendered small.

### 4. Innovation / Idea — 7/10
Evidence: moving the check to the moment the agent decides (PreToolUse exit-2 with an agent-readable reason and successor),
the same engine in CLI/hook/MCP/Power/browser, and a combination of deps.dev + OSV (MAL-*) + npm registry + downloads with
"investigate, don't accuse" (DORMANT vs dead). Prior art is close: npq, Socket's safe-npm / socket CLI, Aikido safe-chain
all gate installs; slopsquatting guards exist. The differentiators (agent-facing reasons, successor, themed taxonomy) are
real but need to be argued in the README, which currently does not mention any alternative.

### 5. Presentation (docs; no video yet) — 5.5/10
Evidence: KIRO.md is unusually honest and specific (failure stories, commit hashes, what we'd do differently) — a real
asset. But README.md, the page judges open first, is a 61-line install note: no live URL, no screenshot or GIF (five PNGs in
docs/screenshots are unused), no numbers, no "who it's for", no link to KIRO.md, no Kiroween/category line, no licence line.
KIRO.md:98 links a BENCHMARK.md that does not exist; JUDGES.md and CLAIMS.md are absent (judge-auditor.md:24 even expects
JUDGES.md). One false claim (mcp.json) and minor overclaims (≥100 runs, branches) undercut the honesty story.

OVERALL_SCORE=6.8

---

## Findings (ordered by expected gain per effort)

**F1 — README above the fold does not sell or link anything** (S3). Files: README.md, new JUDGES.md. Protected: no.
Fix: line 1 hero image (docs/screenshots/graveyard-hijack-week.png, later a 6-s GIF of the hook block), then one-sentence
problem + who (people who let Kiro/agents run installs), "Live demo" link, "Kiroween 2026 · Costume Contest", headline
numbers with links (54/54, 41/41 held-out, 0 false blocks — only once re-verified), a 3-line "try it in Kiro" path
(examples/haunted-app), links to KIRO.md / JUDGES.md / LICENSE. JUDGES.md: 5-minute path (live site sample → hook demo
command → .kiro tour → where each Kiro feature lives, file by file). Gain: Presentation +1.5, Design +0.3 (≈ +0.35 overall).

**F2 — `.kiro/settings/mcp.json` claimed but missing** (S3: false claim a judge can check in 10 s; breaks the custom
agent). Files: .kiro/settings/mcp.json (new), README.md:24, KIRO.md:79-80. Protected: no. Fix: commit
`{"mcpServers":{"graveward":{"command":"node","args":["bin/graveward-mcp.mjs"]}}}` (Kiro's own run was denied by a
permission rule — run-08 log:336 — so either the human writes it and KIRO.md says so, or loosen kiro-scope for this path
only); add a test that parses it and that the referenced file exists. Gain: Tech +0.4, Presentation +0.3.

**F3 — "Ward your agent" MCP snippet is broken** (S3). Files: web/src/ward/snippets.ts:26-32, web/src/pages/ward-your-agent.tsx,
packages/cli/src/main.ts (+ bundle), a test. Protected: no. Fix (pick one): add an `mcp` subcommand to the CLI that starts
the MCP server (one file to download, matches the snippet), or change the snippet to curl `bin/graveward-mcp.mjs` and run
it. Add a test that executes each snippet's command with a stdin `initialize` and expects a JSON-RPC result. Gain: Impact
+0.4, Design +0.2, Tech +0.2.

**F4 — Live site turns most real repos UNKNOWN (downloads API storm)** (S3). Files: packages/core/src/facts.ts, engine.ts,
rules/changeling.ts (in-flight L1), web redeploy. Protected: no (eval/results regenerated by the runner). Fix: land L1 (gate
downloads to changeling candidates), then also use npm's bulk endpoint `/downloads/point/last-week/a,b,c` (unscoped, up to
128) and honour Retry-After; push and verify on the deployed site by pasting github.com/expressjs/express → expect 0
npm-downloads UNKNOWN. Gain: Impact +0.8, Design +0.4.

**F5 — Guard fails open for look-alikes when downloads are unavailable** (S3 for a security tool; reproduced, and visible
in the in-flight 52/54 run: `expres` hook → allow). Files: packages/core/src/rules/classify.ts:73,175-187, a test,
web/src/results/precedence.ts copy. Protected: no. Fix: if `isChangelingCandidate` and the downloads lookup failed, return
WARN (verdict UNKNOWN or CHANGELING-unconfirmed) with evidence "1 edit from <popular>; download count unavailable" and the
popular name as successor; never let a candidate reach ALIVE/DORMANT without a downloads answer. Do not let L1's "downloads
failure never forces UNKNOWN" land as written. Gain: Impact +0.4, Innovation +0.2.

**F6 — ZOMBIE "Try:" version is still vulnerable** (S2). Files: packages/core/src/rules/successor.ts:58-60,
packages/core/test/successor.test.ts, .kiro/specs/graveward-core/design.md:222, graveward-classify-bugfix/bugfix.md:42,76,171,250.
Protected: no. Fix: choose the smallest fixed version that is ≥ every containing advisory's fix (max of `containing`), and
add a property: "the suggested version is not inside any advisory range in the evidence". Expected: lodash@4.17.15 → 4.17.21,
minimist@1.2.0 → 1.2.6, vitest@1.1.0 → 3.2.6. Gain: Impact +0.3, Tech +0.1.

**F7 — Spec task lists look unfinished** (S2). Files: .kiro/specs/graveward-core/tasks.md, .kiro/specs/graveward-web/tasks.md.
Protected: no. Fix: tick each task the code and tests back up, citing the commit (e.g. "done in e20845f, verified by
gate"); leave genuinely open ones open with a reason. Gain: Tech +0.3.

**F8 — npx / npm alias bypass** (S2). Files: packages/core/src/parse/install-command.ts, packages/cli/src/hook.ts, tests.
Protected: no. Fix: treat `npx <pkg>`, `npm exec <pkg>`, `pnpm dlx`, `yarn dlx`, `bunx` as installs of the first
non-flag token; resolve `name@npm:real@range` to `real`. Tests: `npx loadsh` and `npm i lodash@npm:loadsh` → exit 2.
Gain: Impact +0.3, Innovation +0.1.

**F9 — Hook false positive on heredoc/prose** (S2, on the watch list, confirmed). Files: packages/core/src/parse/install-command.ts,
tests. Protected: no. Fix: drop heredoc bodies (`<<EOF ... EOF`, `<<'EOF'`) and quoted arguments of echo/printf/cat before
splitting; stop collecting specs at tokens that are not valid package names in context (e.g. words after a sentence like
"to start"). Test: `cat > README.md <<EOF\nRun npm install loadsh to start\nEOF` → exit 0. Gain: Impact +0.2.

**F10 — The costume is hidden on first load** (S2 for the Costume Contest). Files: web/src/pages/graveyard.tsx,
components/sample-bar.tsx, components/graveyard-scene.tsx, styles/scene.css. Protected: no. Fix: put a small live scene
(moon, fog, a few stones from the dated recorded demo, clearly labelled "recorded 2026-12-03") above or beside the input;
make a sample click start the Dig; raise stone size and show full names on hover/focus; move the error banner below the
summary when only a few packages are UNKNOWN. Gain: Design +1.0 (more effort than the above).

**F11 — Power is not self-contained** (S2). Files: power/graveward/mcp.json, power/graveward/dev.kiro/INSTRUCTIONS.md,
web Ward page. Protected: no. Fix: ship the two bundles inside power/graveward/ and point mcp.json at them via a path the
Power format resolves, or (owner decision) publish to npm and use `npx -y graveward mcp`. Gain: Tech +0.2, Impact +0.1.

**F12 — KIRO.md/eval wording overclaims** (S1). Files: KIRO.md:23,63,98, README.md. Protected: the "Stable across 1 runs:
yes" text is printed by eval/run.mjs (protected → Escalation). Fix: "≥40 runs each (100–300 for parsers and the hook)",
cite merge commits instead of branches, create BENCHMARK.md (or fix the link), run `--runs 3` before quoting stability.
Gain: Presentation +0.2.

**F13 — CLI exits 0 on an unreadable manifest; git/file deps checked against the registry** (S1). Files:
packages/cli/src/main.ts, packages/core/src/parse/package-json.ts, tests. Protected: no. Fix: exit 1 on parse errors; print
"0 dependencies" for `{}`; skip (and report) deps whose range is `github:`, `git+`, `file:`, `link:`, `http(s):`.
Gain: Impact +0.1.

**F14 — GitHub About lacks homepage/topics** (S1, 1 minute). Files: none (repo settings; owner action). Fix: set homepage
to the Pages URL; topics kiro, kiroween, npm, supply-chain-security, mcp, typosquatting. Gain: Presentation +0.1.

**F15 — Small verdict polish** (S1). Files: packages/core/src/rules/classify.ts:40-48,164-172, package.json. Protected: no.
Fix: when a CURSED name is also a changeling of a popular package (lodahs), keep the look-alike as successor; ABANDONED
evidence links the actual repo instead of `https://github.com`; the repo's own `vitest@^1.1.0` trips the dogfood guard
(ZOMBIE, GHSA-5xrq-8626-4rwp) — upgrade or state it in KIRO.md. Gain: Design +0.1, Impact +0.1.

---

## Only verifiable live
- A real Kiro session (IDE or `kiro-cli chat`) in examples/haunted-app: the guard blocks `loadsh` and the agent switches to
  lodash; WARN text on stdout actually reaches the agent (docs/kiro-hook-contract.md claims it).
- The `dependency-warden` agent actually loading the MCP server (needs F2 first) and the `judge-auditor` deny/exclude rule
  behaving as intended (`match ['*'] exclude [...] effect deny`).
- `kiro-cli powers install https://github.com/acirema792/graveward/tree/main/power/graveward` working at all.
- The Stop hook running `scripts/gate.mjs` within its 300 s timeout inside Kiro.
- The redeployed site after L1/F4: paste github.com/expressjs/express and the three samples from a fresh IP; count UNKNOWN.
  Judges will hit it from shared networks, so rate limits will be worse than in this audit.
- The unexplained live observation that `zod` (in popular.json) triggered a downloads request — explained by HEAD fetching
  downloads for every package; recheck after deploy.
- Demo video (< 3 min, public YouTube), Devpost form text, and whether the GitHub "About" shows the licence and homepage.
