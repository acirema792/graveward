# Verifier report: branch r5-H (worktree gw-r5H), base 616db76

## Overall: APPROVE all three commits on the technical checks, then ESCALATE_HUMAN for the code freeze
All three commits pass every technical check. Each new test fails on its parent commit and passes on its own commit, the full suite and the gate are green, and the hook now behaves as the brief expects in all 10 required cases. Merging still needs a human decision. loop-constraints.md line 9 says: "Code freeze: Fri 2026-12-04 10:00 EST. After it, only docs and tests." These are source changes made after the freeze, and the maker reported this itself. Risk: **medium** (security-critical shell parsing with new heuristics), so a human should review it.

## Scope (all commits)
`git diff 616db76..HEAD --stat`: 15 files, +810/-22. Engine changes: packages/core/src/parse/{ansi-c.ts (new), variables.ts (new), dynamic.ts, install-command.ts, shell.ts}. 6 new test files (status A, no test file modified). Also rebuilt bin/graveward.mjs, bin/graveward-mcp.mjs and the copies under power/.
Files per commit: H1 8, H2 10, H3 5 (all within the limit of 10).
`git diff --name-only 616db76..HEAD -- eval scripts/gate.mjs .github/workflows web/vite.config.ts FACTS.md test/claims-ledger.test.ts package.json package-lock.json '**/package.json' web/public/recorded 'vitest.config.*'` returned nothing. No new dependencies.

## Cheating greps (none found)
- Removed lines in *.test.ts: none. `.skip/.only/.todo/skipIf`: none.
- Test-aware code (`VITEST|NODE_ENV|import.meta.vitest|.stack|vitest`) in added src lines: none.
- Package names in added src lines: only 2 comments in install-command.ts and variables.ts that mention `expresss` as an example. No logic uses a package name.
- Always-true or catch-all patterns (`return true;`, `|| true`, `catch {`) in added src lines: none.

## Fail-then-pass (scratch worktree vbase-H, npm ci + build at each step; removed afterwards)
- At 616db76 with all 6 new test files: "Test Files  6 failed (6) / Tests  67 failed | 36 passed (103)"
- At 399b631 (H1): H1 tests "2 passed / 24 passed (24)". H2 tests: "2 failed / 38 failed | 21 passed (59)"
- At d445963 (H2): H2 tests "2 passed / 59 passed (59)". H3 tests: "2 failed / 9 failed | 11 passed (20)"
- At 43633a3 (HEAD): all tests pass in the full suite below.

## Full suite on branch HEAD 43633a3
build exit 0. `npx vitest --run`: "Test Files  91 passed (91)" / "Tests  1020 passed (1020)". The claims-ledger test passes: "✓ test/claims-ledger.test.ts  (7 tests)". `node scripts/gate.mjs`: exit 0, "GATE PASSED: build, tests, live CLI smoke (request -> DECEASED)." The worktree is clean (only the untracked .kiro logs).

## Behaviour (Kiro execute_bash payload | node bin/graveward.mjs hook)
| command | BASE 616db76 | BRANCH |
|---|---|---|
| npm i $'expresss' | 0, silent | **2 BLOCK** |
| PKGS=expresss; npm i $PKGS | 0, silent | **2 BLOCK** |
| npm i $PKG | 0, silent | 0 + "cannot see (variable)" |
| bash -c "npm i \$(echo expresss)" | 0, silent | 0 + "cannot see (command substitution)" |
| npm i expresss | 2 | 2 |
| npm i express | 0, no note | 0, no note |
| git commit -m "say \"hi" && npm i expresss | 2 | 2 |
| echo $HOME && npm test | 0, no note | 0, no note |
| npm i | 0, no cannot-see note (prints the existing deprecated-deps WARNING for vitest, same as base) | same |
| PKGS=$(cat x); npm i $PKGS | 0, silent | 0 + "cannot see (variable)" (does not block) |

Adversarial variants:
- Now blocked (base was 0, silent): `npm i $'\x65xpresss'`, `$'\145xpresss'`, `$'expresss'`, `e$'x'presss`, `"e"$'x'"presss"`, `$'expresss'@1.0.0`, `X=express; X=expresss; npm i $X`, `PKGS="lodash expresss" && npm i $PKGS`, `export PKGS=...`, `P=expresss; Q=$P; npm i $Q`, `PKGS=expresss; npm i "${PKGS}"`, `PKGS=expresss<newline>npm i $PKGS`, `bash -c 'PKGS=expresss; npm i $PKGS'`, `bash -c "npm i \$'expresss'"`, `eval "npm i \$'expresss'"`, `npx $'expresss'`, `pnpm add $'expresss'`.
- Now give the note (base was silent): `npm i "$PKG"`, `${PKG}`, `${PKG:-expresss}`, `yarn add $PKG`, `(npm i $PKGS)` and pipe forms, `for p in expresss; do npm i $p; done`, `npm i ./$DIR`.
- No false positives: `PKGS=express; npm i $PKGS`, `FOO=bar npm i express`, `cd $DIR && npm i express`, `npm i $'express'`, `npm i --prefix "$HOME/x" express`, `npm i express --registry=$REG`, `echo '$PKG' && npm test` all give 0 with no note.
- Over-block (the safe direction): `false && PKGS=expresss; npm i $PKGS` gives 2. The assignment tracker ignores && and || control flow. This is acceptable.

**Silent passes of expresss that remain. All are the same on BASE and outside the R5-H brief, so they are findings for a later round, not regressions:**
1. `npm i $"expresss"` (bash locale string, which bash reads as expresss): 0, silent.
2. `set -- expresss; npm i $1` and `npm i $@`: 0, silent. Positional and special parameters ($1, $@, $*, $#) are not marked as variables, because the mark only covers `$[A-Za-z_{]`.
3. `npm i \expresss` and `npm i \e\x\p\r\e\s\s\s` (bash strips the backslashes, giving expresss): 0, silent.
Minor, not a real bypass: `PKGS="lodash expresss"; npm i "$PKGS"` gives 0, silent. npm receives one argument with a space in it and rejects it as an invalid name.

## Per-commit verdicts
- 399b631 R5-H1 (ANSI-C decoding): **APPROVE**. The fix is in scope, its tests fail at the base and pass here, and the behaviour is confirmed.
- d445963 R5-H2 (variables: note, plus same-line literal substitution): **APPROVE**. Uses exactly 10 files. It never blocks just because a variable is present (confirmed with `$(cat x)`, `$HOME`, `--registry=$REG` and `--prefix`). The optional substitution part is bigger than "small": variables.ts is 83 lines. A human should look at it.
- 43633a3 R5-H3 (unescaping `\$` and `\"` in nested double-quoted bodies): **APPROVE**.

## Overall verdict for merging r5-H: ESCALATE_HUMAN
The technical checks pass. A human needs to decide on the code-freeze breach (loop-constraints.md line 9) and review the medium-risk parser changes. Notes:
- shell.ts is now 333 lines and install-command.ts is 314.
- main moved during this check (60563d7, then 49aaa27), so the branch may need a rebase or re-gate before merging.
Cleanup: removed the vbase-H worktree. Started no background processes that are still running. Did not touch vbase-L or gw-r5L.
