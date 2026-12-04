# Loop state (read at start of every run, rewritten at end)

Round: 4 (owner asked for another round after the planned stop; started 2026-12-03 20:55 EST). Code freeze Fri 10:00 EST.
Baseline @ 6e55c07: gate PASS · 415 tests/39 files · visible 54/54 · held-out 41/41 · false blocks 0/54 · web build OK
Scores: round 1 = 6.8, round 2 = 7.7, round 3 = 8.0 (target 9.0 not reached; stopped on max rounds and the Fri 10:00 code freeze)
Budget: Kiro credits used before loop ≈ 50 free + see app.kiro.dev; loop cap 400
Code freeze: Fri 2026-12-04 10:00 EST

## Open findings
- Not done (deliberately): R3-8 transposition distance (needs a full re-verification), R3-9 publish to npm (outward action, after the event), R3-10 PostFileSave scans the saved file / catalog: resolution, R2-10 bare installs behind wrappers/subshells, F15(c) vitest major upgrade.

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
- Round 3 fixed and verified: R3-1, R3-2 (2 attempts), R3-3, R3-4, R3-5, R3-6, R3-7a, R3-7b, R3-flake (2 attempts).
- Round 2 fixed and verified: R2-1, R2-2, R2-3, R2-4, R2-5, R2-6, R2-7, R2-9, R2-11, R2-12a, L2.
