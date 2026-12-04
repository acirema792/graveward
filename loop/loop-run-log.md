# loop-run-log (append-only, one line per action)
2026-12-03 11:43 -05 baseline recorded @ 6e55c07: gate PASS, 415 tests, 54/54, 41/41, 0 false blocks
2026-12-03 11:47 -05 L1 (S3, live-only) found by using the deployed site: npm downloads API rate-limit -> 4/7 UNKNOWN in Hijack week sample; sent to Kiro (Sonnet 5.5) run 12
2026-12-03 12:08 -05 round1 audit 6.8 (15 findings). L1 APPROVED+committed. F2,F14 done by human.
2026-12-03 13:15 -05 verifier batch: F8,F13,F3,F11,F7 APPROVE; F9 REJECT (wrapper bypass) -> attempt 2; F10 ESCALATE -> operator approved, spec update
2026-12-03 14:02 -05 round 1 closed: 16 findings fixed+verified (F9 needed 2 attempts), 1 deferred; merged main: 590 tests, 54/54, 41/41, 0 false blocks
2026-12-03 15:37 -05 round 2 closed: 11 findings fixed+verified (all first attempt); merged main: 719 tests, 54/54, 41/41 stable x2, 0 false blocks
2026-12-03 17:34 -05 round 3 closed: score 8.0; 9 findings fixed (2 needed a second attempt); loop stopped at max rounds. main: 778 tests, 54/54, 41/41, 0 false blocks
2026-12-03 20:55 -05 round 4 opened at the owner's request; baseline @ ac3cf3a: 778 tests, 54/54, 41/41, 0 false blocks; test machinery added to protected paths
2026-12-03 21:10 -05 round 4 audits (noise pair on cbf4bdd): 8.2 and 8.1 -> noise ~ +/-0.1; findings queued to Kiro sessions E4 (engine), P4 (hook), W5 (web)
2026-12-03 23:21 -05 Kiro sessions done: E4 3 commits (116 min), P4 1 commit (19 min), W5 4 commits (26 min); no protected paths touched; 3 verifiers launched (default REJECT, reward-hacking checks)
2026-12-03 23:40 -05 verifier W5: 4/4 APPROVE -> merged; pre-existing layout defects queued as W6 (Kiro)
2026-12-04 00:00 -05 verifier P4: APPROVE (129-case behaviour diff) -> merged; perf + comment bypass queued as P5 (Kiro)
2026-12-04 01:40 -05 verifier E4: E1 REJECT (1000-name popular list blocks react-vis, httperrors, parley, ~1,800 short names; rule 5b fail-open), E2 APPROVE, E3 APPROVE -> direction "wider popular list" CLOSED for the event; E5 (Kiro, attempt 2) ports E2+E3 only
2026-12-04 02:00 -05 verifier W6: a,c,d,e APPROVE; b REJECT (drawer label broke mid-word) -> W6b2 (Kiro, attempt 2) APPROVE after browser check -> merged
2026-12-04 02:20 -05 verifier P5: a APPROVE (budget only trips on >=33 unclosed $(; 160 KB 37 s -> 1 ms), b APPROVE (5 changed rows all match bash) -> merged
2026-12-04 02:40 -05 round 4 closed: 14 findings fixed+verified (W6b and E2/E3 needed a second attempt), E1 rejected and closed; main: 910 tests, 54/54, 41/41 stable x2, 0 false blocks, real-world 0 BLOCK in 1,518 packages
2026-12-04 02:55 -05 deploy failed: re-recorded samples changed the date pinned by first-load test; restored Dec 3 recordings (verdicts identical), redeployed
