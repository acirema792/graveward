# Audit round 2 (independent, read-only) — 2026-12-03

Auditor: fresh agent, no prior context. Repo HEAD 14e757a (origin/main = HEAD). Live bundle `index-BD3Xk6Mc.js` /
`index-DRhVkY7N.css` = byte-identical hash to a local `npm run build -w web` at HEAD. Nothing modified except this file.

## Running notes

- [checks] `npx vitest --run`: 51 files / 590 tests passed (41 s). `node scripts/gate.mjs`: "GATE PASSED: build, tests,
  live CLI smoke (request -> DECEASED)". `npm run build -w web`: OK (JS 261.9 kB / 84.6 kB gz, CSS 21.2 kB).
  `gh run list`: last 3 Pages deploys succeeded (latest 19:01Z for b18271d; later commits are docs-only).
- [cli] `check`: lodash@4.17.15 → ZOMBIE try 4.18.0; minimist@1.2.0 → 1.2.6; vitest@1.1.0 → 3.2.6; lodahs → CURSED try lodash;
  loadsh/expresss/reactt → CHANGELING BLOCK; request → DECEASED (fetch/undici); nodemailer-pro → PHANTOM exit 2. Good.
- [cli, fail-open re-test] downloads API forced to 429 (fetch shim via `node --import`, no repo change): expresss, reactt,
  expres → `[WARN] CHANGELING (try: express/react)` (Rule 5b). F5 fixed. But `loadsh` under 429 → BLOCK via typosquat
  deprecation with NO successor (rule 5 does not attach the look-alike). OSV down → `event-stream@3.3.6` and
  `lodash@4.17.15` → UNKNOWN/ALLOW (documented fail-open; acceptable but the hook prints nothing to the agent for UNKNOWN).
- [cli, NEW BUG — successor still unsafe] `check lodash@4.18.0` → ZOMBIE: registry deprecation "Bad release. Please use
  lodash@4.17.21 instead." + GHSA-f23m-r3pf-42rh. So the F6 fix's headline suggestion (lodash@4.17.15 → 4.18.0, locked in
  packages/core/test/recorded-regression.test.ts:83 and approved in loop/STATE.md) points users at a deprecated bad release.
  Same class: vitest@3.2.6 → ZOMBIE (GHSA-82fw-gwwq-j7x9); vite@^5.4.0 → try 6.4.4 → itself ZOMBIE (GHSA-8g5g-mxqh-grgj).
  The F6 invariant only covers advisories in *this* version's evidence (successor.ts:39-44); it never checks the suggested
  version against the packument's own `deprecated` field or against advisories that start above the current version.
- [cli, NEW BUG — "try" = same version] `check hbs@4.4.0` → `ZOMBIE (try: 4.4.0)`. GHSA-7f5c-rpf4-86p8 has
  `last_affected: 4.4.0` and no fix; osv.ts drops ranges without `fixed`, so successor.ts:91-97 falls back to latest =
  the same version. Visible on the live site when pasting github.com/expressjs/express (ledger: hbs 4.4.0 → Resurrection 4.4.0).
- [cli, false negative] Transposition typos of short names are missed: `raect` (66 downloads/wk, description "you
  misspelled react") → DORMANT/ALLOW; `axiso` → DORMANT/ALLOW. changeling.ts:144-151 `damerauLevenshteinDistance` is plain
  Levenshtein ("Simplified implementation"), so a swap costs 2 > `changelingMaxDistanceShort` 1. Spec Req 6.6
  (.kiro/specs/graveward-core/requirements.md:98) requires Damerau-Levenshtein and "removing separators and digits";
  normalizeName (changeling.ts:158-169) removes neither. Spec/code mismatch on the product's core rule.
- [hook] Correct now: npx/npm exec/pnpm dlx/yarn dlx/bunx/bun x, `npx -p`, `npm i lodash@npm:loadsh`, `/usr/local/bin/npm`,
  timeout/nice//usr/bin/env/sudo -u wrappers, `bash -c`, `sh -lc "cd x && …"`, `eval`, `$(npm i …)`, chained `&&`/`||`/`;`,
  scoped phantoms (@types/nodee, @tanstack/react-queryy), `npx -y create-vite-appp`, `npx --yes some-mcp-servr` → all exit 2.
  Heredoc prose, `echo '…' >> notes.md`, `git commit -m 'npm i loadsh'` → exit 0 (F9 fixed). `npx tsc --init` in an empty
  dir → WARN tsc DECEASED (a real catch).
- [hook, BYPASS] exit 0, nothing printed, package never checked: `npm isntall|in|instal|it|install-test loadsh` (npm's own
  aliases), `npm --prefix web install loadsh`, `npm --silent i loadsh`, `npm -g i loadsh`, `npm -w app i loadsh`,
  `pnpm -C web add loadsh`, `pnpm --filter web add loadsh`, `pnpm --dir web add loadsh`, `yarn workspace web add loadsh`,
  `yarn --cwd web add loadsh`, `yarn global add loadsh`, `bun i loadsh`, `bun install loadsh`, `pnpm i loadsh`,
  `npm create vitee@latest` / `npm init vitee` / `pnpm create` / `yarn create` (runs create-<name>, i.e. an npx),
  `\npm i loadsh`, `'npm' i loadsh`, `corepack pnpm add loadsh`. Root cause: install-command.ts:158-196 requires the
  subcommand to be the token right after the manager and knows only i/install/add.
- [hook, FALSE BLOCK] `npm i -w my-app-web lodash`, `npm i --workspace my-app-web lodash`, `npm i --prefix my-app-web lodash`
  → exit 2 "my-app-web: PHANTOM": flag values are parsed as packages (install-command.ts:198-223 only skips the value of
  `--registry`). `--tag beta`, `--omit dev`, `--loglevel silly` also send the value to the registry as a package.
- [hook, bare install] Phantom/scoped/look-alike deps in a temp package.json → exit 2 listing each with "[declared in …]";
  git/file/tarball deps skipped and listed by `scan`; invalid JSON → `scan` exits 1, hook fails open with stderr note; `{}` →
  "0 dependencies" (F13 fixed). But: `timeout 60 npm install` → not scanned (STATE leftover, still open); `(cd sub; npm i)`
  → not scanned; `pushd sub && npm i` → scans the wrong directory.
- [hook/scan, BYPASS] manifest aliases are not resolved: `"lodash": "npm:loadsh@^1"` → `scan` prints `[ALLOW]
  lodash@npm:loadsh@^1 - ALIVE`; bare `npm install` lets it through. F8 fixed only the command-line path.
- [hook/scan, FALSE BLOCK — S3 for real users] `"@myorg/ui": "workspace:*"` → PHANTOM BLOCK on `pnpm install`; private
  scopes (`.npmrc` `@myorg:registry=…`) → PHANTOM BLOCK. `catalog:` and `portal:` ranges are sent to the registry too.
  **Graveward's own repo trips it**: `cd web && npm install` and `cd packages/cli && npm install` → exit 2
  "graveward-core@*: PHANTOM" (npm-workspace sibling). With the dogfood hook in .kiro/hooks/graveward-guard.json, Kiro
  cannot run `npm install` in its own workspaces. Fix: skip `workspace:`/`catalog:`/`portal:` ranges and names declared by
  the root `workspaces` globs; skip scopes with a custom registry in .npmrc (report them as skipped).
- [mcp/ward] Followed the Ward page in an empty dir: both curl lines download (152 kB CLI, 882 kB MCP); the hook blocks
  `npm i loadsh` (exit 2); `node .kiro/graveward-mcp.mjs` answers initialize and tools/list
  (`graveward_check_packages`, …). The MCP tool description still says "CHANGELING = BLOCK" (no WARN case).
- [live] First load (1280x800): recorded "Hijack week" scene above the fold with moon, chains, candle, sprouts, dated
  "Recorded Dec 3, 2026 — click a stone". Clicking a sample starts the dig. "An agent's hallucinated installs" → 5 BLOCK,
  zod ALIVE, **0 UNKNOWN**. Pasting https://github.com/expressjs/express → 44 packages, 3 ZOMBIE / 12 DORMANT / 29 ALIVE,
  **0 UNKNOWN**, 4 console 404s (lockfile/deps.dev lookups, harmless). "Hijack week" → 3 CURSED, 0 UNKNOWN. "2019 Express"
  → 3 DECEASED, 2 ZOMBIE, 0 UNKNOWN. Mobile (375 px) shows the accessible card list. F4/L1 fixed live.
- [live, wrong advice] 2019 Express ledger: `lodash 4.17.15 → 4.18.0` (a deprecated "Bad release"); express repo:
  `hbs 4.4.0 → 4.4.0`; left-pad → `pad-start` (an npm shim, while left-pad's own deprecation says use
  String.prototype.padStart; packages/core/src/data/successors.json:16-18).
- [live, no way out for hijacked versions] chalk@5.6.1, debug@4.4.2, @ctrl/tinycolor@4.1.1 → Resurrection "none known";
  hook says "Use the suggested successor instead" but names none. JUDGES.md:11-12 promises the drawer shows "the
  resurrection path (the clean version)" — false today. CURSED versions of a legitimate package should suggest the
  nearest clean version (e.g. latest non-malicious, non-deprecated).
- [live, drift] Rules of the coroner precedence table (web/src/results/precedence.ts) has no row for Rule 5b (CHANGELING/WARN
  when downloads are unavailable, classify.ts:145-169). CLAIMS.md:22 #12 says the page "cannot drift from the engine";
  web/test/engine-integration.test.ts:47-52 only checks listed rows fire, not that classify has no unlisted rule.
- [live, overclaim] Ward page (web/src/pages/ward-your-agent.tsx:20,25): the Power "bundles everything … the guard hook";
  power/graveward/dev.kiro/INSTRUCTIONS.md:12-13 says "It does not install a hook by itself".
- [live, minor] Stone names still truncated at 12 chars (graveyard-scene.tsx:181: "supports-col…", "@ctrl/tinyco…",
  "react-dom-ut…") with no visible tooltip; after a dig at 1280x800 the summary + tall sky push the stones to the bottom
  edge of the first screen.
- [hook, silent fail-open] OSV unreachable → `npm i event-stream@3.3.6` → exit 0, empty stdout/stderr. README.md:49 says
  UNKNOWN is "ALLOW (with a note)"; the agent receives no note (hook.ts toDecision only prints BLOCK/WARN).
- [docs] Relative links in all judge docs resolve (scripted check). Broken commands: README.md:131 and BENCHMARK.md:62
  `npm install && npm run build` → "Missing script: build" (root package.json has none; gate uses
  `npm run build --workspaces --if-present`, scripts/gate.mjs:9).
- [docs] KIRO.md:63-66 and SUBMISSION.md:63 list properties "classify is total and deterministic", "DORMANT/ALIVE never
  produce BLOCK", "the hook exits 2 iff some verdict is BLOCK". The spec's own evidence says these tests do not exist:
  .kiro/specs/graveward-core/tasks.md:121 (11.2 "Property 4 … has no test"), :133 (12.2), :160 (15.2).
- [docs] docs/kiro-demo-transcript.md:3 says "Recorded 2026-12-03 ~14:20 EST"; it was committed at 14:04:33 EST (156e12c);
  the "verbatim" reply splices two messages ("Here's what I recommend instead:" / "Done. …"); no raw log in .kiro/logs
  although KIRO.md:3 says every transcript is there. CLAIMS.md:18 #8 (request warning, VERIFIED-LIVE) has no transcript.
- [docs] "41/41 … never shown to Kiro" (README.md:58, CLAIMS.md:13, SUBMISSION.md:46): true until reveal d4ce319, but run 11
  and all round-1 Kiro fixes ran with eval/holdout.yaml in the workspace, so today's 41/41 is a regression check.
- [docs] loop/STATE.md says F15(c) vitest is "noted in KIRO.md"; `grep -n vitest KIRO.md README.md` → nothing.
- [docs] README.md:61 real-world control (0/308) was generated 17:04Z (879cbbc), before the round-1 engine merges; the five
  trees contain no `workspace:` deps or private scopes, so it cannot see the false-block class above.
- [compare] 2026 entries on GitHub (gh search kiroween, updated today): charvimaurya/haunted-audit (148 files under .kiro:
  agents, on-save hooks, powers, skills, settings; banner; "Judge Quick Start"; measured table that reports its own misses;
  a companion **Kiro Crew** app), pchaganti/ossuary and yoplait/boohood-crew (Kiro Crew apps), srimworks/scriptorium
  (playable 2.5D UI). Graveward (82 .kiro files) now matches the strongest on judge docs and evidence; it lacks a Kiro
  Crew surface (only "What's next", SUBMISSION.md:52), file-event hooks (only Stop + PreToolUse), and `.kiro/skills`.

---

## Round-1 fix verification

| ID | Status | Evidence |
|---|---|---|
| F1 README | FIXED | README.md:1 hero image, :7-11 badges, :13 live/JUDGES/KIRO/BENCHMARK/CLAIMS links, :24 alternatives, :26-35 hook demo. Nit: README.md:131 `npm run build` fails. |
| F2 mcp.json | FIXED | .kiro/settings/mcp.json → `node bin/graveward-mcp.mjs`; provenance disclosed KIRO.md:79-81, CLAIMS.md:20. |
| F3 MCP snippet | FIXED | web/src/ward/snippets.ts:29-40; executed: curl + initialize/tools/list OK. |
| F4 live UNKNOWN storm | FIXED | Live: expressjs/express 44 pkgs, 0 UNKNOWN; all three samples 0 UNKNOWN. |
| F5 look-alike fail-open | FIXED (regression elsewhere) | classify.ts:145-169; 429 shim → expresss/reactt/expres WARN CHANGELING try X. Rules page lacks the rule (precedence.ts), CLAIMS #12 now false; evidence text "1–2 edits" even for folding (classify.ts:158). |
| F6 vulnerable "Try" | PARTIAL | lodash@4.17.15 → 4.18.0 = deprecated "Bad release" + GHSA-f23m-r3pf-42rh; vitest 1.1.0 → 3.2.6 → ZOMBIE; vite ^5.4.0 → 6.4.4 → ZOMBIE; hbs@4.4.0 → 4.4.0. |
| F7 spec tasks | PARTIAL | web 33/33, core 38 [x]/22 [ ] with reasons, integrations 29/1 — good. Still: web design.md:215 "never auto-starts the Dig"; core tasks.md:112 "~500 names" (129 shipped); the open reasons contradict KIRO.md:63-66. |
| F8 npx / alias | PARTIAL | Command line: npx/npm exec/dlx/bunx/`@npm:` all exit 2. Manifest `"lodash":"npm:loadsh@^1"` → ALLOW ALIVE; `npm create/init <x>` not treated as a runner. |
| F9 heredoc / prose | FIXED | heredoc, echo, git commit -m → exit 0; wrappers timeout/nice/env/sudo/xargs, bash -c, eval, $(…) → exit 2. |
| F10 costume on first load | PARTIAL | Recorded scene above the fold, sample click digs, bigger stones: done. Full names (graveyard-scene.tsx:181, no tooltip) not done. |
| F11 Power self-contained | PARTIAL | power/graveward/bin/* byte-identical to bin/*; but INSTRUCTIONS.md:38-45 says relative mcp.json path is unverified and may need an absolute path; Ward page overclaims the hook. |
| F12 wording | FIXED | KIRO.md:23 merge commits, :63 "40–300", BENCHMARK.md exists, eval/results/latest.md "Stable across 2 runs". |
| F13 CLI manifests | FIXED (gap) | invalid JSON → exit 1; `{}` → "0 dependencies"; git/file/tarball → [SKIP]. Gap: `workspace:` → PHANTOM BLOCK. |
| F14 About | FIXED | homepage = Pages URL, 7 topics, license MIT (`gh api …/license`). |
| F15 polish | PARTIAL | (a) lodahs → try lodash FIXED; (b) ABANDONED uses facts.repoUrl (classify.ts:223) FIXED; (c) deferred, but the promised KIRO.md note is absent. |
| L1 downloads scope | FIXED | facts gated to candidates; live 0 UNKNOWN. |

**Regressions / new problems introduced by the round-1 fixes:** (1) F6's approved suggestion lodash@4.18.0 is a deprecated
bad release, locked by recorded-regression.test.ts:83; (2) F5 added a verdict path the Rules page and CLAIMS #12 do not know
about; (3) F8 fixed aliases only on the command line, leaving the manifest path open; (4) the new docs introduced false
statements (JUDGES.md:11-12, README.md:49, README.md:131, KIRO.md:63-66, ward page Power claim, transcript timestamp).

---

## Scores (HEAD 14e757a + live site)

### 1. Potential Impact — 7.5/10
The live site now works on a stranger's repo (expressjs/express: 0 UNKNOWN) and every sample is clean; the look-alike
fail-open is closed (classify.ts:145-169); npx/dlx and command-line aliases are guarded; the hook resolves wrappers and
`sh -c`. The guard still has holes a careful judge (or attacker) finds in minutes: npm's own install aliases and any flag
before the subcommand (`npm --prefix web install x`, `pnpm --filter web add x`, `yarn workspace web add x`) skip the check
(install-command.ts:158-196); `npm create <x>` is unguarded; manifest aliases are unguarded. Worse for adoption, it
**false-blocks every pnpm/yarn/bun monorepo** (`workspace:*` → PHANTOM) and private-registry scopes, and blocks
`npm install` inside its own web/ and packages/cli workspaces. Resurrection advice is sometimes wrong (lodash → deprecated
4.18.0, hbs → same version, hijacked chalk → none). Transposition typos of short names (`raect`) pass.

### 2. Technological Implementation (Kiro depth) — 8.5/10
590 tests / 51 files green; gate passes; four specs with honest task ledgers (tasks.md reasons per open item); steering
with fileMatch; Stop gate + PreToolUse product hook verified against Kiro's real payload (docs/kiro-hook-contract.md);
MCP server registered (.kiro/settings/mcp.json); two custom agents; a Power that now ships its bundles; 50 committed
prompt/run logs incl. four parallel round-1 sessions; hash-committed held-out set. Deductions: core rule contradicts its
spec (Req 6.6 Damerau + digit folding vs changeling.ts:144-169); claimed property suites absent (tasks.md:121,133,160 vs
KIRO.md:63-66); no Kiro Crew surface while several 2026 rivals ship one; bugfix spec is a single bugfix.md.

### 3. Design (Costume Contest) — 7.5/10
Big step: first screen is now a moonlit recorded graveyard with chained red CURSED stones and a dated label; one click on a
sample digs; the autopsy drawer (verdict, evidence with OSV link, "Resurrection path") is polished; the ledger and mobile
card view are clean; shapes carry meaning, not just colour (Rules page "The headstones"). Still: names truncated at 12
chars with no tooltip, including the flagship `@ctrl/tinyco…`; after a dig the sky dominates and stones sit at the fold;
"0 need resurrection" next to three CURSED hijacked versions reads oddly; the "click a stone" label shows on mobile where
there are no stones.

### 4. Innovation / Idea — 7.5/10
README.md:24 now names npq/Socket/Aikido and argues the difference (talks to the agent, at decision time, with a
successor; ships as hook + MCP + Power, keyless). The agent-in-the-loop transcript (docs/kiro-demo-transcript.md) shows
the self-correction loop working. Prior art remains close and the "living replacement" — the differentiator — is the
weakest part of the engine today (wrong or missing successors above).

### 5. Presentation (docs; video pending) — 7.5/10
README above the fold is now strong (hero, badges, live link, "Review it in 5 minutes", numbers with links, honest limits);
JUDGES.md is a real 5-minute path; CLAIMS.md with evidence tiers and NOT-CLAIMED rows is unusual and good; BENCHMARK.md
documents misses. But a judge following JUDGES.md step 1 sees "none known" where a clean version is promised
(JUDGES.md:11-12); README.md:49 and :131, KIRO.md:63-66, CLAIMS.md #8/#12, the Ward page Power line and the transcript
timestamp are each checkable and wrong. For an entry whose pitch is "every claim with its evidence", each one costs more
than it would elsewhere. Video not recorded (not penalised).

OVERALL_SCORE=7.7

---

## Findings (ordered by expected gain per effort)

**R2-1 — Correct the false/stale claims (S2, docs-only except one web line).** Files: JUDGES.md:11-12 (drop "the clean
version" or land R2-4 first), README.md:49 ("ALLOW" — or land R2-6), README.md:131 + BENCHMARK.md:62 (`npm install && npm
run build --workspaces --if-present`), KIRO.md:63-66 + SUBMISSION.md:63 (list only properties that exist, or write them),
CLAIMS.md:18 #8 (add transcript or downgrade), CLAIMS.md:22 #12 (until R2-5), README.md:58/CLAIMS.md:13/SUBMISSION.md:46
("hidden until d4ce319; later fixes saw it"), docs/kiro-demo-transcript.md:3 (real time; split the two replies; commit the
raw log under .kiro/logs/ — protected path, needs operator), KIRO.md (the vitest ZOMBIE note STATE promises),
web/src/pages/ward-your-agent.tsx:20,25 (Power does not install the hook). Protected: only the .kiro/logs addition.
Gain: Presentation +0.6, Tech +0.1. Effort: 30 min.

**R2-2 — Never block workspace siblings, `workspace:`/`catalog:`/`portal:` ranges, or private-registry scopes (S3).** Files:
packages/core/src/parse/package-json.ts:21-23 (add `workspace:`, `catalog:`, `portal:` → skipped), packages/cli/src/hook.ts
(+ scan): read the nearest root package.json `workspaces` (and pnpm-workspace.yaml) and skip declared names; read `.npmrc`
`@scope:registry=` and report those scopes as skipped. Tests: this repo's `cd web && npm install` → exit 0; a pnpm monorepo
fixture → exit 0. Protected: no. Gain: Impact +0.5 (the guard becomes usable in real monorepos, and stops tripping itself).

**R2-3 — Successors must be safe: check the suggestion before printing it (S2).** Files:
packages/core/src/rules/successor.ts:46-100, packages/core/src/facts.ts, packages/core/test/recorded-regression.test.ts:83
(expectation change needs operator approval). Fix: from the packument already fetched, drop deprecated versions; walk
candidates upward and skip any inside an advisory range for that package (one OSV query for the candidate, or query by
package without version once and test ranges locally); treat `last_affected` ranges as unfixed; if no clean version exists,
return no version successor and say "no fixed version; consider replacing". Expected: lodash@4.17.15 → 4.18.1 (or
4.17.21 per the author's message), hbs@4.4.0 → none, vite ^5.4.0 → a clean 6.4.x. For CURSED versions of a real package
(chalk@5.6.1) suggest the nearest clean version. Gain: Impact +0.4, Innovation +0.2, Design +0.1.

**R2-4 — Parse npm/pnpm/yarn/bun subcommands robustly (S2).** Files: packages/core/src/parse/install-command.ts:142-224,
packages/core/src/parse/shell.ts:201, tests. Fix: skip global flags (and their values: `--prefix`, `-C`, `--dir`, `--filter`,
`-w/--workspace`, `--cwd`, `--loglevel`, `--tag`, `--omit`, …) before the subcommand; accept npm's aliases (`in`, `ins`,
`inst`, `insta`, `instal`, `isnt`, `isnta`, `isntal`, `isntall`, `add`, `it`, `install-test`, `install-ci-test`),
`pnpm i`, `bun i/install <pkg>`, `yarn global add`, `yarn workspace <w> add`, `corepack <pm>`; treat `npm create|init <x>`,
`pnpm create`, `yarn create`, `bun create` as runners of `create-<x>`; strip a leading `\` or quotes from the command word.
Also stop treating flag values as packages (fixes the `-w my-app-web` false block). Tests: each bypass listed in the
running notes → exit 2; `npm i -w my-app-web lodash` → exit 0. Gain: Impact +0.3.

**R2-5 — Put Rule 5b on the Rules page and make the drift test two-sided (S2).** Files: web/src/results/precedence.ts,
web/test/engine-integration.test.ts (assert that for random facts the first matching PRECEDENCE row equals classify()'s
verdict/action — a property, so a new engine rule without a row fails), MCP tool description in packages/mcp/src (+ bundle).
Gain: Presentation +0.1, Tech +0.1, restores CLAIMS #12.

**R2-6 — Tell the agent when a check could not be completed (S2).** Files: packages/cli/src/hook.ts:192-229. Fix: on any
UNKNOWN print one stdout line per package ("Graveward could not verify X (osv: …); proceed with care / tell the user").
Optionally `GRAVEWARD_FAIL_CLOSED=1` (spec task 12.1 already asks for it). Gain: Impact +0.1, makes README.md:49 true.

**R2-7 — Resolve npm aliases in manifests (S2).** Files: packages/core/src/parse/package-json.ts, package-lock.ts (use
`resolveAlias` from npm-spec.ts as the command path does). Test: `{"lodash":"npm:loadsh@^1"}` → BLOCK loadsh. Gain: Impact +0.1.

**R2-8 — Implement the spec's Damerau-Levenshtein and folding (S2).** Files: packages/core/src/rules/changeling.ts:144-169
(real optimal-string-alignment distance; fold separators *and* digits as Req 6.6 says), tests (`raect` → CHANGELING react,
`axiso` → PHANTOM/CHANGELING axios), then re-run both benchmarks and the real-world control (`eval/**` outputs, protected —
runner only). Gain: Impact +0.1, Tech +0.1 (spec and code agree on the core rule).

**R2-9 — Show full names on the stones (S1).** Files: web/src/components/graveyard-scene.tsx:181 (add `<title>`/hover
tooltip and focus label; wrap to two lines or shrink font before truncating), styles/scene.css (reduce sky height after a
dig so stones sit mid-screen). Gain: Design +0.3.

**R2-10 — Bare installs behind wrappers and subshells (S1).** Files: packages/cli/src/bare-install.ts. `timeout 60 npm
install`, `(cd sub; npm i)`, `pushd sub && npm i` → scan the right manifest. Gain: Impact +0.05.

**R2-11 — Spec hygiene leftovers (S1, docs-only).** .kiro/specs/graveward-web/design.md:215 (Dig now starts on sample
click), core tasks.md:112 ("~500" → 129), core requirements 6.6 vs code (after R2-8), add design.md/tasks.md to the
bugfix spec if Kiro generated them. Gain: Tech +0.1.

**R2-12 — Add one more Kiro surface judges are seeing in 2026 entries (S1, optional).** A small Kiro Crew app or a
file-event hook (e.g. `fileEdited` on `**/package.json` → `graveward scan`), plus `.kiro/skills/` (the power's skill
copied in). Gain: Tech +0.2. Effort: hours; only after R2-1…R2-6.

---

## Only verifiable live
- Kiro honouring `power/graveward/mcp.json`'s relative `bin/graveward-mcp.mjs` after `kiro-cli powers install` — and
  whether the GitHub-URL form on the Ward page (`…/tree/main/power/graveward`) installs at all (INSTRUCTIONS.md uses a
  local path).
- The demo transcript itself (docs/kiro-demo-transcript.md): a raw Kiro log would settle it; also whether WARN on stdout
  reaches the agent in the IDE as it does in the CLI.
- `dependency-warden` loading the MCP server through `includeMcpJson: true` in a fresh clone; Stop hook running gate.mjs
  (≈45 s of tests + build) within its 300 s budget inside Kiro.
- Rate limits from judges' shared networks: all live checks here returned 0 UNKNOWN from one residential IP.
- Demo video (< 3 min, public YouTube) and the Devpost form.
