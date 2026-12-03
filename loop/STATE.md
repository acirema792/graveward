# Loop state (read at start of every run, rewritten at end)

Round: 1 closed (2026-12-03 14:05 EST); round 2 audit starting
Baseline @ 6e55c07: gate PASS · 415 tests/39 files · visible 54/54 · held-out 41/41 · false blocks 0/54 · web build OK
Scores: round 1 = 6.8
Budget: Kiro credits used before loop ≈ 50 free + see app.kiro.dev; loop cap 400
Code freeze: Fri 2026-12-04 10:00 EST

## Open findings
- Round-1 leftovers for round 2: F10 spec Req 7.2 + Property 14 title still say the Dig waits for the user; F5 evidence says '1–2 edits' even when matched by name folding; F7 task 10.1 says ~500 popular names (actual 129); bare wrapped installs (timeout 60 npm i) not scanned against package.json; osv.ts drops ranges without a fixed event.

## Watch list
- L2 (S2, found by the real-world control): CLI truncates piped stdout at 64 KiB (`check … --json | wc -c` = 65536 vs 92867 to a file); process.exit(code) at packages/cli/src/main.ts:57 before the pipe drains. react-scripts tree (1,209 packages) therefore yields no JSON. Queue for round 2.
- Real-world control rerun on merged main (react-scripts included) running.

## Waiting on a human (Escalations)
- F15(c) vitest 1.x -> 3.2.6 (GHSA-5xrq-8626-4rwp, dev-only): deferred past the deadline; our own guard flags it as ZOMBIE (noted in KIRO.md).

## Operator decisions
- 2026-12-03 13:05 F5, F6: Kiro stopped because the fixes contradict existing test expectations. Approved changing exactly those expectations: they encoded the audited bugs and the new ones are strictly safer (look-alike never silently allowed; suggested version fixes every advisory). Benchmark expectations untouched.
- 2026-12-03 14:10 F6: also approved recorded-regression lodash@4.17.15 successor 4.17.19 -> 4.18.0 (same bug; five advisories, one fixed only in 4.18.0).
- 2026-12-03 13:40 F10: approved 'sample click starts the dig' as product behaviour; Kiro amended spec Req 7.3 / Property 14 to match (bbe732f).

## Closed directions
- Round 1 fixed and verified: L1, F1, F2, F3, F5, F6, F7, F8, F9 (2 attempts), F10, F11, F12, F13, F14, F15(a,b). Deferred: F15(c) vitest major upgrade.
