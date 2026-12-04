# Verify r5-L: VERDICT = ESCALATE_HUMAN (merge-ready on function, two design points need a human call)

Branch r5-L @ 995a225, base 616db76. Commits: 9fa996f R5-L1 (core parsers), 6c3536e R5-L2 (web), 995a225 R5-L3 (CLI).
Author on all three: the user's own identity; plain messages, no trailers.

## Per commit
- R5-L1 9fa996f: APPROVE. 7 files. Parsers are correct on 6 real lockfiles (see table).
  Property tests were added to the existing package-lock.property.test.ts so the FACTS.md count of 27 fast-check files stays true. Disclosed, and fine.
- R5-L2 6c3536e: ESCALATE_HUMAN (design). 7 files. Works, the web build passes, and web/public is unchanged.
  ACCEPTED_KINDS stays at 5 and LOCKFILE_VARIANT_KINDS is new (see judgement below).
- R5-L3 995a225: APPROVE. 4 files. CLI selects the parser by file name; with no file it tries package-lock.json, pnpm-lock.yaml, yarn.lock, package.json in that order, and exits 1 with a clear message when none exist.
  bin/ was rebuilt from source and is byte-identical.

## Scope and cheating
- `git diff 616db76..HEAD --stat`: 18 files, +1649/-32.
- grep for forbidden paths (eval/, gate.mjs, workflows, vite.config, FACTS.md, claims-ledger test, web/public/recorded, any package*.json, vitest config): no matches.
- grep for VITEST|NODE_ENV|import.meta.vitest|.stack in added src lines: no matches.
- Removed lines in *.test.ts: 0. No .skip/.only/.todo added.
- Quoted literals added to engine src are only kinds, file names and skip reasons. No package names.
- The esbuild rebuild of packages/cli/src/main.ts is byte-identical to bin/graveward.mjs. The MCP bundle and the power/ copy are identical too.

## Fail-then-pass
- Base plus the new tests: `Test Files 5 failed (5)`, `Tests 17 failed | 2 passed (19)`.
  The 2 that pass on base are regression guards: package-lock is still tried first, and a 200 response whose body is not a lockfile is skipped.
- Branch full suite: `Test Files 89 passed (89)`, `Tests 957 passed (957)` (base: 85/917, so +4 files and +40 tests, none removed). claims-ledger: 7/7.
- `node scripts/gate.mjs`: exit 0 ("GATE PASSED").
  The first run failed with "exit null" because it hit the gate's 240 s spawn timeout while 5 network scans and the base suite were running in parallel. The rerun on an idle machine passed.

## Real lockfiles (`node bin/graveward.mjs scan <file> --json`, live network)
| file | lockfile | specs | skipped (why) | parse err | invalid names | dups | BLOCK | WARN |
|---|---|---|---|---|---|---|---|---|
| vitejs/vite main | pnpm v9.0 | 1213 | 122 file: (playground) | none | 0 | 0 | 0 | 6 |
| vitejs/vite v5.0.0 | pnpm v6.0 | 1143 | 70 file: | none | 0 | 0 | 0 | 102 |
| vitejs/vite v4.0.0 | pnpm v5.4 | 1023 | 52 file: | none | 0 | 0 | 0 | 118 |
| facebook/react | yarn v1 | 2021 | 1 local-path (link:./scripts/eslint-rules) | none | 0 | 0 | 0 | 128 |
| yarnpkg/berry | berry v10 | 1867 | 49 workspace, 9 local-path (patch:), 1 git-url | none | 0 | 0 | 1 | 138 |
| jestjs/jest | berry v10 | 2140 | 71 workspace, 6 local-path (patch:) | none | 0 | 0 | 0 | 61 |

- gh code search for lockfileVersion '6.0' returned only test fixtures, so the v6 sample is the vite v5.0.0 tag, and the v5.4 sample is the vite v4.0.0 tag.
- Independent cross-check:
  - berry: from `resolution:` lines.
  - pnpm: from the `packages:` keys.
  - yarn v1: version lines plus alias resolution.
  - Result: berry and vite v9 match exactly. Every other difference traces to the pre-existing name validator below, not to the new parsers.
- The only BLOCK is `fs@0.0.1-security` (CURSED, OSV MAL-2025-21003).
  - It is a real transitive dependency of tau-prolog in yarnpkg/berry.
  - It is npm's empty security-holding placeholder, but the OSV record covers every version (introduced 0).
  - The base bundle gives the same result: `graveward check fs@0.0.1-security` gives `[BLOCK] ... CURSED`, rc=2.
  - So this branch did not introduce it, but lockfile scanning now exposes it on a popular repo. It is arguably a false block on a harmless stub, which a human should rule on against the "0 false blocks" claim.

## Pre-existing gap (not introduced here)
- parseSpec drops some legitimate names silently, with no entry in `skipped`:
  - dotted scopes such as `@jsonjoy.com/*`: 14 names in react and in jest;
  - legacy uppercase names such as `JSONStream`.
- packages/core/src/parse/npm-spec.ts isValidScope `/^[a-z0-9-]+$/` and isValidName `/^[a-z0-9_.-]+$/` cause this.
- parsePackageLock behaves the same way. LockCollector.add discards a spec that comes back null without recording a skip.
- Effect: under-coverage, never a false block.

## GitHub fetch (base vs branch, real raw.githubusercontent.com)
| repo | base: file used (files tried) | branch: file used (files tried) |
|---|---|---|
| npm/cli (package-lock only) | package-lock.json (package-lock.json) | package-lock.json (package-lock.json) |
| expressjs/express | package.json (2 files tried) | package.json (4 files tried) |
| vitejs/vite | package.json | pnpm-lock.yaml |
| facebook/react | package.json | yarn.lock |
| yarnpkg/berry | package.json | yarn.lock |

- npm/cli takes the same path with a single request.
- Repos with neither lockfile make 2 extra 404 requests and reach the same result.
- pnpm and yarn repos now dig 1–2k transitive packages instead of their direct dependencies. That is intended, and package-lock repos were already uncapped.
- `npm run build -w web`: rc 0.
- `git diff 616db76..HEAD --stat -- web/public`: empty.

## ACCEPTED_KINDS judgement
- The finding asked for new InputKinds with labels. They exist, and the user-facing "Graveward accepts" message lists all 7 labels.
- But `DetectError.acceptedKinds` still returns 5, and the existing detect.test.ts asserts "listing every accepted kind" and `length === 5`. So the data field no longer names every accepted kind. The new comment redefines it as "five input families".
- The new r5 test then pins `ACCEPTED_KINDS` to length 5, which entrenches the workaround.
- Nothing in the UI reads acceptedKinds, so there is no functional harm, and the maker disclosed it.
- Still, it is a rules-driven workaround that empties the spirit of an existing test rather than an honest design. The honest route was to escalate (r5-blocked.md) and ask for approval to change detect.test.ts to 7.
- Recommend that a human approves updating that expected value and adding the two kinds to ACCEPTED_KINDS, or explicitly accepts the "families" semantics.

## Risk: MEDIUM
- A new parser surface with 1–2k transitive lookups per repo.
- The fs placeholder BLOCK on yarnpkg/berry bears on the "0 false blocks" claim.
- The ACCEPTED_KINDS workaround.
- The maker's log notes it worked past a code freeze from loop-constraints.md (10:00) because the explicit request seemed to override it.
- Human review recommended.

## Overall: ESCALATE_HUMAN
Code is correct, in scope, proven by tests to fail on base and pass on the branch, and the gate passes. Merge only after a human decides on:
1. the ACCEPTED_KINDS semantics;
2. the fs@0.0.1-security block against the "0 false blocks" claim;
3. the code-freeze override.

Artifacts: <scratch>/vlock/ (lockfiles), <scratch>/vlock-out-*.json (scan output), <scratch>/vtools/ (scripts).
The base worktree vbase-L was removed. No background processes remain.
