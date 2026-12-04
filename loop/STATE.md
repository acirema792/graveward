# Loop state (read at start of every run, rewritten at end)

Round: 4 closed 2026-12-04 02:40 EST (owner asked for a fourth round). Code freeze Fri 10:00 EST: no more code rounds.
Main @ round-4 close: gate PASS · 910 tests/84 files · visible 54/54 · held-out 41/41 (stable x2) · false blocks 0/54 · real-world 0 BLOCK (308 controls + react-scripts 1,210) · web build OK
Scores: round 1 = 6.8, round 2 = 7.7, round 3 = 8.0, round 4 (pre-fix noise pair) = 8.2 / 8.1 → noise ≈ ±0.1; target 9.0 not reached; stopped on max rounds + freeze
Budget: Kiro credits — see app.kiro.dev; loop cap 400
Code freeze: lifted by the owner for round 5; code cutoff Fri 14:00 EST (see loop-constraints.md)

## Round 5 (closed 13:37 EST 2026-12-04; code cutoff reached)
- R5-1 claims ledger (FACTS.md + test/claims-ledger.test.ts): done, 616db76.
- Field mode: 12 rivals swept; blind panel of 5 (one hostile skeptic) on 13 shuffled packets, loop/audits/panel-r5/. Our mean 35.2/50 (36, 36, 37, 31, 36); leader 41.0. Every judge: biggest lift = the video (Presentation capped at 3). Same-idea rival (Banshee): all 5 judges rank us above it. Costume: 3 of 5 picked a rival whose 'every spooky element is a measurement'; R5-2 says ours is (60563d7).
- Merged and verified: R5-H1..H3 (af2297b), R5-H4a-d (0a90fb7), R5-L1..L3 + L2b (a58ce09). Main: gate PASS, 1091 tests / 95 files, visible 54/54, held-out 41/41, false blocks 0/29 and 0/25 (re-run 12:2x EST, not committed: eval results are protected).
- Operator decisions 12:13: approved ACCEPTED_KINDS expected 5 -> 7 (detect.test.ts, r5-lockfiles.test.ts); keep blocking fs@0.0.1-security and document it (BENCHMARK.md).

## Outcome levers (field)
- Video under 3 min, public on YouTube: NOT YET (owner records after 14:00). Worth about +5 of 50 per panel judge.
- Live no-login URL: yes. Judges' 5-minute guide: yes (JUDGES.md). Measured proof with held-out set: yes. Kiro in the product path (hook, MCP, Power): yes.

## Constraint debt
- No Kiro Web (paid tier) and no Kiro Crew app (owner chose to skip the $1k Crew bonus, 11:08).
- Not published to npm (outward action, after the event): judges install from the repo.
- No video yet: caps Presentation at about 3 until uploaded.
- MAX_REACHABLE without the video ≈ 36/50 on the panel; with it ≈ 40-41 (level with the panel leader, within ±1 judge noise).

## Open findings
- Not done (deliberately): R3-9 publish to npm (outward action, after the event), R3-10 PostFileSave scans the saved file / catalog: resolution, F15(c) vitest major upgrade.
- Known hook gaps left after round 5: a command ending in a lone backslash (`npm i expresss\`) is not checked (r5-H4 verifier); an odd number of `"` inside a commit heredoc; substitutions inside an unquoted heredoc. Fixed in round 5: ANSI-C quoting, `$"..."`, backslash escapes, variables and positional parameters, escaped `bash -c` bodies, `source`.
- Known false positives: oji (68/wk), jio (49/wk) look like joi (BENCHMARK.md).

## Watch list
- Live site after the push: summary copy, 375 px layouts, hash dig.

## Waiting on a human (Escalations)
- F15(c) vitest 1.x -> 3.2.6 (GHSA-5xrq-8626-4rwp, dev-only): deferred past the deadline; our own guard flags it as ZOMBIE (noted in KIRO.md).

## Operator decisions
- 2026-12-03 13:05 F5, F6: Kiro stopped because the fixes contradict existing test expectations. Approved changing exactly those expectations: they encoded the audited bugs and the new ones are strictly safer (look-alike never silently allowed; suggested version fixes every advisory). Benchmark expectations untouched.
- 2026-12-03 14:10 F6: also approved recorded-regression lodash@4.17.15 successor 4.17.19 -> 4.18.0 (same bug; five advisories, one fixed only in 4.18.0).
- 2026-12-03 13:40 F10: approved 'sample click starts the dig' as product behaviour; Kiro amended spec Req 7.3 / Property 14 to match (bbe732f).

## Closed directions
- Round 4 fixed and verified: R4-W1..W4, R4-P1, R4-W6a..e (W6b 2 attempts), R4-P5a, R4-P5b, R4-E2+E3 (2 attempts, via E5). Closed: R4-E1 wider popular list (blocks real packages; react-vis, httperrors, parley) — not before the event.
- Round 1 fixed and verified: L1, F1, F2, F3, F5, F6, F7, F8, F9 (2 attempts), F10, F11, F12, F13, F14, F15(a,b). Deferred: F15(c) vitest major upgrade.
- Round 3 fixed and verified: R3-1, R3-2 (2 attempts), R3-3, R3-4, R3-5, R3-6, R3-7a, R3-7b, R3-flake (2 attempts).
- Round 2 fixed and verified: R2-1, R2-2, R2-3, R2-4, R2-5, R2-6, R2-7, R2-9, R2-11, R2-12a, L2.
