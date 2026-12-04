# Every Kiro run, its model and its mode

Kiro's headless transcripts (`.kiro/logs/run-*.log`) do not record which model answered, so this table is
**reconstructed from the launch commands the operator issued** during the build (the pattern is
`scripts/kiro-run.sh`). "auto" means no `--model` flag (Kiro's default). All runs: Kiro CLI 3.8.1, `--v3 --no-interactive
--trust-all-tools --trust-workspace`. Prompts are the matching `prompt-*.txt` files next to each log.

| Log | When (EST) | Model | Mode / flags | Job | Outcome |
|---|---|---|---|---|---|
| run-01-spec-core | Dec 2 ~21:23 | auto | `--mode spec` | Core spec: requirements | Stopped at the approval gate |
| run-02-spec-core-design | Dec 2 ~21:26 | auto | `--mode spec --resume` | Design + tasks (one fix requested) | Spec complete |
| run-03-implement-core | Dec 2 21:28–21:52 | claude-haiku-4.5 | — | Implement 16 tasks | Ticked 16/16; CLI/engine were placeholders |
| run-04-spec-web | Dec 2 21:30–21:40 | auto | `--mode spec` | Web Quick Spec | Spec complete |
| run-05a-auth-403 | Dec 2 ~22:05 | qwen3-coder-next | — | Finish core | HTTP 403 token error after 10 s |
| run-05-finish-core | Dec 2 ~22:10–22:30 | qwen3-coder-next | — | Finish core | Gate passes; benchmark 25/54 |
| run-06-bugfix | Dec 2 22:25–23:00 | qwen3-coder-next | — | Bugfix spec round 1 | 43/54 (reported 28/28) |
| run-07-osv-fix | Dec 2 23:05–23:18 | qwen3-coder-next | — | Bugfix round 2 | Free credits ran out mid-run |
| run-10-osv-fix-2 | Dec 3 ~10:20–10:40 | claude-sonnet-5.5 | — | Bugfix round 3 | 54/54 |
| run-09-web | Dec 3 ~10:20–10:54 | claude-sonnet-5.5 | worktree `web` | Web graveyard | Built; found 2 engine bugs |
| run-08-integrations | Dec 3 ~10:20–10:37 | claude-haiku-5.5 | worktree `integrations`, later `--resume` | MCP, hook, Power, agents, Action | Killed once (exit 143), resumed |
| run-11a-empty-prompt | Dec 3 ~11:10 | claude-sonnet-5.5 | — | (prompt file missing) | No-op |
| run-11-integrate-and-hook | Dec 3 ~11:12–11:33 | claude-sonnet-5.5 | — | Merge fixes, hook channel, bare installs | Gate passes |
| run-12-L1-downloads | Dec 3 ~11:45 | claude-sonnet-5.5 | — | L1 downloads rate limit | Approved |
| run-r1-A / A2 / A3 | Dec 3 12:10–13:30 | claude-sonnet-5.5 | worktree; A3 `--resume` | F15, F5, F6 | F5/F6 needed operator approval of test changes |
| run-r1-B / B2 | Dec 3 12:10–13:20 | claude-sonnet-5.5 | worktree | F8, F9, F13 | F9 rejected once, then approved |
| run-r1-C | Dec 3 12:10–12:50 | claude-sonnet-5.5 | worktree | F10, F3 | Approved |
| run-r1-C2 | Dec 3 ~13:00 | claude-haiku-5.5 | worktree | F10 spec text | Approved |
| run-r1-D | Dec 3 12:10–12:50 | claude-sonnet-5.5 | worktree | F11, F7 | Approved |
| run-r2-E / P / W | Dec 3 14:10–15:15 | claude-sonnet-5.5 | three worktrees | Round-2 findings | All approved |
| run-r3-E / E2 / P / flake / flake2 | Dec 3 16:00–17:40 | claude-sonnet-5.5 | worktrees | Round-3 findings | R3-2 and the flake fix each rejected once, then approved |
| run-r4-E / P / W | Dec 3 21:25– | claude-sonnet-5.5 | three worktrees | Round-4 findings | (see loop/ledger.json) |
| demo-session*.log | Dec 3 14:24–16:03 | auto | copies of `examples/*` | Real agent sessions with the guard | See docs/kiro-demo-transcript.md |
