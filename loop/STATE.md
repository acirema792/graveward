# Loop state (read at start of every run, rewritten at end)

Round: 2 closed (2026-12-03 ~16:30 EST); round 3 audit next
Baseline @ 6e55c07: gate PASS · 415 tests/39 files · visible 54/54 · held-out 41/41 · false blocks 0/54 · web build OK
Scores: round 1 = 6.8, round 2 = 7.7
Budget: Kiro credits used before loop ≈ 50 free + see app.kiro.dev; loop cap 400
Code freeze: Fri 2026-12-04 10:00 EST

## Open findings
- Deferred (low gain / risky before freeze): R2-8 full Damerau-Levenshtein; R2-10 bare installs behind wrappers/subshells; R2-12 Crew app; PostFileSave hook scans root package.json only.

## Watch list
- Real-world control rerun on merged main (react-scripts included) running.

## Waiting on a human (Escalations)
- F15(c) vitest 1.x -> 3.2.6 (GHSA-5xrq-8626-4rwp, dev-only): deferred past the deadline; our own guard flags it as ZOMBIE (noted in KIRO.md).

## Operator decisions
- 2026-12-03 13:05 F5, F6: Kiro stopped because the fixes contradict existing test expectations. Approved changing exactly those expectations: they encoded the audited bugs and the new ones are strictly safer (look-alike never silently allowed; suggested version fixes every advisory). Benchmark expectations untouched.
- 2026-12-03 14:10 F6: also approved recorded-regression lodash@4.17.15 successor 4.17.19 -> 4.18.0 (same bug; five advisories, one fixed only in 4.18.0).
- 2026-12-03 13:40 F10: approved 'sample click starts the dig' as product behaviour; Kiro amended spec Req 7.3 / Property 14 to match (bbe732f).

## Closed directions
- Round 1 fixed and verified: L1, F1, F2, F3, F5, F6, F7, F8, F9 (2 attempts), F10, F11, F12, F13, F14, F15(a,b). Deferred: F15(c) vitest major upgrade.
- Round 2 fixed and verified: R2-1, R2-2, R2-3, R2-4, R2-5, R2-6, R2-7, R2-9, R2-11, R2-12a, L2.
