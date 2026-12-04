# Benchmark

Graveward is a security gate, so the question is not "does it look right" but "does it block what it must,
and nothing else". This page says how we measured that and how you can rerun it.

## Method

| Piece | What it is |
|---|---|
| [`eval/cases.yaml`](eval/cases.yaml) | 54 real npm packages with the expected verdict **and** the expected gate decision (block / warn / allow). Written on 2026-12-02 **before any Graveward code existed** — commit [`884dc3c`](https://github.com/acirema792/graveward/commit/884dc3c) contains only steering docs and this file. |
| [`eval/LABELING.md`](eval/LABELING.md), [`eval/label.py`](eval/label.py) | How ground truth was labelled: straight from npm, OSV and deps.dev by a Python script that shares no code with Graveward. |
| [`eval/run.mjs`](eval/run.mjs) | A **black-box** referee. It never imports Graveward; it runs the built CLI (`graveward check <spec> --json`) and the Kiro hook (`graveward hook` with a real `PreToolUse` payload for `npm install <spec>`). A case passes only if the verdict **and** the gate decision both match. Default is fail. |
| [`eval/holdout.yaml`](eval/holdout.yaml), [`eval/HOLDOUT.sha256`](eval/HOLDOUT.sha256) | 41 more packages, labelled later, **committed by hash only** (commit [`8e7cfda`](https://github.com/acirema792/graveward/commit/8e7cfda)) while the classifier was still being fixed, kept out of the repo and away from Kiro, then revealed ([`d4ce319`](https://github.com/acirema792/graveward/commit/d4ce319)). `shasum -a 256 -c eval/HOLDOUT.sha256` verifies it was not edited. |
| [`eval/realworld.mjs`](eval/realworld.mjs) | False-positive control at scale: every package in the full resolved dependency trees (from deps.dev) of popular, healthy projects, checked through the CLI. Any BLOCK there is a false positive until shown otherwise. |

All runs use **live** data (npm, OSV, deps.dev), so results can drift as the world changes (a phantom name
gets registered, an advisory is published). The runner reports drift separately instead of counting it.

## Results

Latest independent runs (also re-run by a separate verifier agent before each merge):

| Set | Cases | Verdict + gate match | Must-block blocked | False blocks |
|---|---|---|---|---|
| Visible ([results](eval/results/latest.md)) | 54 | **54/54** | 25/25 | 0/29 |
| <a id="held-out-set"></a>Held-out ([results](eval/results/holdout/latest.md)) | 41 | **41/41** | 16/16 | 0/25 |

Per class (visible + held-out): CURSED 23/23 · PHANTOM 13/13 · CHANGELING 5/5 · DECEASED 17/17 · ZOMBIE 9/9 ·
DORMANT 12/12 · ALIVE 16/16.

### <a id="false-positive-controls"></a>False-positive controls

- 54 packages across both sets **should pass** (warn or allow): **0 were blocked**.
- Real-world dependency trees ([`eval/results/realworld.json`](eval/results/realworld.json)):

| Tree | Packages checked | BLOCK |
|---|---|---|
| next 16.4.6 | 51 | 0 |
| eslint 10.14.0 | 77 | 0 |
| vite 6.4.6 | 64 | 0 |
| express 5.3.0 | 68 | 0 |
| fastify 5.12.8 | 48 | 0 |
| **Total** | **308** | **0** |

Scenario (not a control: an old toolchain, warnings expected): **react-scripts 5.0.1**, 1,210 packages — **0 BLOCK**,
34 DECEASED and 23 ZOMBIE warnings, 0 UNKNOWN.

### <a id="known-false-positives"></a>Known false positives

Look-alike detection is a distance rule over 129 popular names, so very short names can collide. Scanning every existing
two- and three-letter npm package against the current engine, the transposition rule added in round 4 blocks nine new
names; seven are squats or empty placeholders (e.g. `veu`, whose description reads "You misspelled Vue"), and two are
small real packages: `oji` (68 weekly downloads) and `jio` (49). A blocked install tells the agent why, so a human can
still install either one deliberately. Scan output: [`loop/verifications/r4-E5.md`](loop/verifications/r4-E5.md) and, for the rejected list, [`r4-E4.md`](loop/verifications/r4-E4.md).

One more, found when lockfile scanning reached yarnpkg/berry's own tree (round 5): **`fs@0.0.1-security`** is blocked
as CURSED. It is npm's empty placeholder for the retired `fs` name, and OSV lists every version as malicious
(MAL-2025-21003). Installing it does nothing harmful, but `npm i fs` is always a mistake (`fs` is built into Node), so we
keep the rule and list the case here. It is not in the 308-package control set behind "0 false blocks".

### pnpm and yarn lockfiles on real repos (round 5)

Since round 5, Graveward reads `pnpm-lock.yaml` (v5, v6, v9) and `yarn.lock` (classic and berry) as well as
`package-lock.json`. The independent verifier fetched six real lockfiles and scanned them live
(`node bin/graveward.mjs scan <file> --json`): 9,407 package entries, no parse errors, no invalid names, no duplicates.

| Lockfile | Format | Packages | BLOCK | WARN |
|---|---|---|---|---|
| vitejs/vite (main) | pnpm v9 | 1,213 | 0 | 6 |
| vitejs/vite v5.0.0 | pnpm v6 | 1,143 | 0 | 102 |
| vitejs/vite v4.0.0 | pnpm v5.4 | 1,023 | 0 | 118 |
| facebook/react | yarn v1 | 2,021 | 0 | 128 |
| yarnpkg/berry | yarn berry | 1,867 | 1 (`fs@0.0.1-security`, above) | 138 |
| jestjs/jest | yarn berry | 2,140 | 0 | 61 |

Workspace, `file:`, `link:`, `patch:` and git entries are skipped with a reason. Known gap (also true of the
package-lock parser): names npm no longer allows for new packages, such as dotted scopes (`@jsonjoy.com/*`) and old
uppercase names (`JSONStream`), are dropped without a "skipped" line, so they go unchecked; this can miss a problem but
never causes a false block. Verifier report: [`loop/verifications/r5-L.md`](loop/verifications/r5-L.md).

## How the score got here (the misses we documented)

The benchmark was run after every Kiro implementation run. It is the reason the numbers above can be trusted:

| Run | Score | What the referee caught |
|---|---|---|
| Kiro run 1 (Haiku 4.5) | — | Kiro marked 16/16 tasks done; the CLI was a placeholder and nothing built. |
| Kiro run 2 (Qwen3 Coder Next) | 25/54 | "No release ⇒ ABANDONED" rule the spec never had, measured from the *creation* date; OSV request malformed. |
| Bugfix spec round 1 | 43/54 | Kiro reported **28/28**: a repo-wide `prettier --write` had reformatted `eval/cases.yaml` and the runner read only 28 of 54 cases. We restored `eval/` and added it to `.prettierignore`. |
| Bugfix round 2 (credits ran out mid-run) | 37/54 | PHANTOM regressed when an OSV error was checked before the registry 404. |
| Bugfix round 3 (Sonnet 5.5) | **54/54** | — |
| Held-out reveal | **41/41** | — |
| Live site, round-1 audit | — | In the browser, npm's downloads API rate-limited and healthy packages showed UNKNOWN. Fixed (downloads now fetched only for look-alike candidates). |
| Audit loop, round 4 | 54/54, 41/41 | Kiro widened the popular-package list from 129 to 1,000 names. Both sets still passed, but a verifier scan of 17,420 real npm names found it would block real packages (react-vis, httperrors, parley, and about 1,800 existing two- and three-letter names). **Rejected**; the list stays at 129. Our benchmarks could not see this, so we now scan broad name lists before any look-alike change. |

## Reproduce

```bash
npm install && npm run build --workspaces --if-present
node eval/run.mjs --runs 2                                                   # visible set, twice
node eval/run.mjs --runs 2 --cases eval/holdout.yaml --out eval/results/holdout
shasum -a 256 -c eval/HOLDOUT.sha256                                         # held-out file is unedited
node eval/realworld.mjs                                                      # slow: hundreds of live lookups
```

Network note: npm's downloads API rate-limits bursts (HTTP 429). Graveward only asks it about look-alike
candidates; if it still refuses, a candidate becomes a warning, never a silent pass.
