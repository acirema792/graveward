# Feedback for the Kiro team

Everything here happened while building Graveward with Kiro CLI 3.8.1 (V3 engine, headless) on 2026-12-02/03.
Each item points to the evidence in this repo. Ordered by how much time it cost us.

## What worked better than expected

- **Headless spec mode** (`kiro-cli chat --v3 --no-interactive --mode spec`) is genuinely scriptable: requirements in 80 s,
  an approval gate we answered with `--resume`, then design + tasks. Every run's prompt and transcript is in `.kiro/logs/`.
- **Kiro respected its own permission rule.** When the `kiro-scope` rule refused a write to `.kiro/settings/mcp.json`,
  Kiro reported the block instead of routing around it with a shell command (`.kiro/logs/run-08-integrations.log`).
- **Kiro refused to change test expectations** that a requested fix contradicted, and asked instead
  (`.kiro/logs/r1-blocked.md`). Exactly the behaviour you want from a maker in a maker/checker loop.
- **Parallel sessions in git worktrees** worked without interference (up to four at once).
- **`--resume`** recovered a session that was terminated mid-write (exit 143) with its context intact.

## Where we lost time (with suggestions)

1. **The PreToolUse payload for the built-in shell tool is not documented.** We had to probe it with a throwaway hook to
   learn `tool_name: "execute_bash"` and `tool_input.command` (`docs/kiro-hook-contract.md`).
   *Suggestion:* document the payload of each built-in tool category (`shell`, `write`, …) on the hooks page.
2. **Output channel asymmetry.** On exit 0 the agent sees the hook's **stdout**; on a non-zero exit it sees **stderr**. Our
   warnings went to stderr with exit 0, so the agent never saw them — found only in a real session.
   *Suggestion:* a structured PreToolUse response (e.g. `{"decision":"allow|warn|block","reason":…}` on stdout) so "allow
   with a note" is explicit.
3. **Some trigger IDs and semantics are undocumented:** exact IDs for File Create/Delete and Pre/Post Task Execution, what
   a non-zero exit from a `Stop` hook does, and whether the `PostFileSave` payload carries the saved path (our manifest
   scan therefore re-scans the root `package.json`). One hook-types page returned 404 during the build.
4. **"Done" is self-reported.** Kiro's first implementation run ticked all 16 tasks while the CLI was a 4-line placeholder;
   its own Stop-hook gate passed because its fallback could never fail (commit `acf2525`).
   *Suggestion:* an optional `verify:` command per task in `tasks.md` that must exit 0 before Kiro may tick it.
5. **Repo-wide formatting crossed a boundary.** A `prettier --write .` during a bugfix run reformatted our benchmark file,
   and the runner then read 28 of 54 cases; Kiro reported "28/28".
   *Suggestion:* a steering-level "protected paths" list that file-writing tools and shell commands respect.
6. **Headless auth and credits.** A run failed after 10 s with `HTTP 403 … bearer token … invalid` and succeeded unchanged
   on retry (`.kiro/logs/run-05a-auth-403.log`); the free tier's monthly limit ended a run mid-task with no prior warning
   (`run-07-osv-fix.log`). *Suggestion:* auto-refresh the token once in headless mode, and a `kiro-cli usage` command (we
   read credits off app.kiro.dev).
7. **Powers + relative paths.** It is not documented how a Power's `mcp.json` resolves a relative `args` path, so our
   Power ships its bundles and documents an absolute-path fallback (`power/graveward/dev.kiro/INSTRUCTIONS.md`).
8. **Kiro Web needs a paid tier**, so hackathon entrants on credits could not try it; a short trial would have let us
   compare surfaces as the write-up asks.

## Model notes (credits vs. results on this project)

Cheap models (Qwen3 Coder Next, Haiku) got structure and tests right but missed external API contracts (OSV's request
shape) until given a precise bug report; Sonnet 5.5 handled the UI and multi-file bugfixes well. Choosing per job and
feeding back benchmark failures as bugfix specs was the best credits-to-quality trade we found.
