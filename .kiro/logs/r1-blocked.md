# Round 1, engine area: blocked items

Baseline before any change: `node scripts/gate.mjs` exit 0, 415 tests passing.

## F5 (changeling candidate ALLOWED when the downloads API fails): not started, blocked by loop-constraints

The required behavior contradicts an existing test. Changing it is forbidden ("never change an expected value").

- `packages/core/test/downloads-scope.test.ts`, "a candidate whose downloads are unavailable is UNKNOWN with the downloads error" expects `verdict === 'UNKNOWN'`, `action === 'ALLOW'` for `loadsh` when `npmWeeklyDownloads` fails. F5 requires CHANGELING/WARN for that exact situation.
- I confirmed it with a throwaway edit to `classify.ts` (reverted). It failed 2 tests: the one above, and "candidate with unavailable downloads and a typosquat deprecation stays CHANGELING" (expects BLOCK, got WARN, because the new rule ran ahead of the typosquat-deprecation rule).
- Special-casing the error text (only "HTTP 429") would pass the test, but it would be gaming the test and would leave open the browser case from the audit, where the same 429 arrives as `Failed to fetch`.
- The downloads plumbing (shared cache, Retry-After, bulk endpoint) is part of the same finding and was not committed on its own. Without the CHANGELING/WARN rule it does not close the fail-open.

Needed from a human:
1. Approve replacing the expectation in that test with CHANGELING/WARN, evidence "1–2 edits from <popular>; download count unavailable (<error>)" and successor = the popular package.
2. Decide the precedence of the new rule against the typosquat-deprecation rule (BLOCK must still win there).
3. File budget: the plan fits 10 files (changeling.ts, classify.ts, datasource.ts, live-http.ts, engine.ts, one new core test, one new cli hook test, 2 bin files). A new `sources/downloads.ts` would make it 11, and live-http.ts is already 395 lines (limit ~300).

## F6 (ZOMBIE successor can still be vulnerable): not started, blocked by loop-constraints

The required rule (smallest version >= the fixed version of every affecting advisory) contradicts two existing tests in `packages/core/test/successor.test.ts`. I confirmed it with a throwaway edit (reverted):

- "picks the lowest fix above the version, ignoring fixes for older ranges": advisories B (fixed 4.17.19) and C (fixed 4.17.21) both contain 4.17.15. The test expects 4.17.19, F6 requires 4.17.21.
- "compares versions numerically, not as strings": advisories fixed at 4.17.100 and 4.17.9 both contain 4.17.1. The test expects 4.17.9, F6 requires 4.17.100.

Both tests encode the "lowest fixed version of any advisory" behavior that F6 calls a bug. Needed from a human: approve changing those two expected values (to 4.17.21 and 4.17.100), then F6 is a small change in `successor.ts` plus the property test.

## F15 (c): vitest upgrade not done

- The fix is not available on the 1.x line. GHSA-5xrq-8626-4rwp is fixed in 3.2.6 (and 4.1.0), so the upgrade is two majors (installed 1.6.1).
- The 10-file cap per finding rules it out. F15 (a)+(b) already used 7 files (commit dff86f1). The upgrade touches root, core, cli and mcp `package.json` plus `package-lock.json`, which is 5 more.
- Whether the suite passes unchanged on vitest 3.x is untested.

Suggested: track it as its own finding. `web/package.json` has no vitest devDependency, so there are 4 manifests to change.
