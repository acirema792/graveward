# Facts ledger

Every number the docs repeat, and where it comes from. `test/claims-ledger.test.ts` recomputes each value from its source
and fails if this table, the source, or any doc that quotes the number disagree. This file is a protected path.

| id | Fact | Value | Source |
|---|---|---|---|
| visible-passed | Visible benchmark: cases matching verdict + gate | 54/54 | `eval/results/latest.json` → `summary.passed` / `summary.cases` |
| visible-blocked | Visible: must-block cases blocked | 25/25 | `eval/results/latest.json` → `summary.blockedCorrectly` |
| visible-false-blocks | Visible: false blocks | 0/29 | `eval/results/latest.json` → `summary.falseBlocks` |
| holdout-passed | Held-out benchmark: cases matching | 41/41 | `eval/results/holdout/latest.json` → `summary.passed` / `summary.cases` |
| holdout-blocked | Held-out: must-block cases blocked | 16/16 | `eval/results/holdout/latest.json` → `summary.blockedCorrectly` |
| holdout-false-blocks | Held-out: false blocks | 0/25 | `eval/results/holdout/latest.json` → `summary.falseBlocks` |
| should-pass-total | Packages across both sets that should pass | 54 | 29 + 25 |
| realworld-controls | Packages checked in the five control trees | 308 | `eval/results/realworld.json` → trees with `role: control` |
| realworld-control-blocks | Blocks in the control trees | 0 | same |
| realworld-scenario | Packages checked in react-scripts 5.0.1 | 1,210 | `eval/results/realworld.json` → `role: scenario` |
| popular-names | Popular packages used for look-alike detection | 129 | `packages/core/src/data/popular.json` |
| fast-check-files | Test files that import fast-check | 27 | `packages/*/test`, `web/test` |
| cases-before-code | Commit with the 54 expected verdicts, before any code | 884dc3c | `git show 884dc3c --stat` |
