# Improvement loop: Graveward for Kiroween 2026

**Goal.** Raise the judged quality of Graveward (Potential Impact, Technological Implementation = depth of Kiro use,
Design, Innovation/Idea, Presentation — 20% each) to ≥ 9.0/10 as scored by a fresh independent auditor, without
moving any published number by anything other than a real code improvement.

**Non-goals.** New product surfaces; rewriting working code; changing benchmark cases or expected verdicts;
chasing 10/10.

**Scope.** `packages/**`, `web/**`, `bin/**` (regenerated only by `npm run bundle`), `power/**`, `examples/**`,
`.kiro/{specs,steering,hooks,agents,settings}/**`, docs (`README.md`, `JUDGES.md`, `CLAIMS.md`, `BENCHMARK.md`, `KIRO.md`, `docs/**`).

**Autonomy.** Maker = Kiro CLI (V3, headless), one minimal fix per finding. Checker = a separate verifier agent,
default REJECT, that reruns the tests itself. Auditor = a fresh read-only agent every round.
Pushes to the public repo: allowed (owner approved). Devpost submission, YouTube, social/blog posts: owner only.

**Per round.** audit → stop checks → triage (protected paths/claims/design → Escalations) → Kiro fixes →
verifier → commit with finding ID → STATE.md pruned → one line in loop-run-log.md → tripwires rechecked.

**Checker gates (all must hold after every commit).**
- `node scripts/gate.mjs` exits 0
- `npx vitest --run` all green (baseline 415 tests / 39 files at 6e55c07); no test removed or loosened
- `node eval/run.mjs --runs 1` = 54/54 and `--cases eval/holdout.yaml` = 41/41, false blocks 0
- `npm run build -w web` succeeds

**Budget & kill switch.** Max 3 rounds; max 3 attempts per finding (stop early on the same error twice);
Kiro credits ≤ 400 for the loop; code freeze Fri 2026-12-04 10:00 EST (docs/tests only after). Kill switch: the
line `loop-pause-all` anywhere in loop/STATE.md stops the loop.
