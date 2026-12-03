# Review Graveward in five minutes

No account, key or install is needed for steps 1–3. Step 4 needs Node ≥ 20; step 5 needs Kiro CLI.

## 1. The graveyard (1 minute) — Design / Costume Contest

Open **https://acirema792.github.io/graveward/**.

- Click the sample **"Hijack week, Sept 2025"**. It digs live against npm, OSV and deps.dev, then draws one
  headstone per package. The three versions hijacked in September 2025 stand in **chains with red runes (CURSED)**.
- Click the **chalk** stone. The **autopsy drawer** shows the evidence with its source (OSV `MAL-2025-46969`) and the
  **resurrection path**.
- Click **"A 2019 Express app"**: crosses (deprecated), zombie hands (vulnerable versions), candles (old but fine).
  The fog thickens with every problem. Switch to **Ledger** for the accessible table; **Copy Markdown** gives a PR comment.
- Open **Rules of the coroner**: the exact precedence and thresholds, generated from the engine's code.

The spooky vocabulary *is* the function: each shape is a verdict, height is how many packages depend on it,
direct dependencies stand in front, fog is the share of non-healthy packages.

## 2. The proof (1 minute) — Impact / Innovation

- [BENCHMARK.md](BENCHMARK.md): 54/54 on cases written **before any code**, 41/41 on a held-out set committed **by
  hash only**, 0 false blocks, 0 blocks across 308 packages of real dependency trees.
- [CLAIMS.md](CLAIMS.md): every public claim with how to check it.

## 3. How Kiro built it (1 minute) — Technological Implementation

- [KIRO.md](KIRO.md): specs → implementation → an independent referee → bugfix specs; the Stop-hook gate that Kiro
  once passed with a placeholder CLI, and the stricter gate that replaced it; parallel Kiro sessions in worktrees.
- Browse [`.kiro/`](.kiro/): `specs/` (4, including a bugfix spec), `steering/` (always + `fileMatch`), `hooks/`
  (Stop gate + PreToolUse guard + PostFileSave manifest scan), `agents/` (2 custom agents), `settings/mcp.json`, and `logs/` with **every prompt
  and transcript** of every Kiro run.

## 4. The guard, from a terminal (1 minute)

```bash
git clone https://github.com/acirema792/graveward && cd graveward
node bin/graveward.mjs check loadsh request nodemailer-pro ms        # no build needed; Node >= 20
echo '{"hook_event_name":"PreToolUse","tool_name":"execute_bash","tool_input":{"command":"npm install loadsh"}}' \
  | node bin/graveward.mjs hook; echo "exit $?"                      # exit 2 = Kiro will not run the command
```

## 5. The guard inside Kiro (1 minute, optional)

The deterministic one — a pinned hijacked version no agent can spot by reading:

```bash
cd examples/hijacked-app
kiro-cli chat --trust-workspace
# then type:  Install the dependencies for this project.
```

Kiro runs `npm install`; the guard blocks `ua-parser-js@0.7.29` (CURSED, GHSA-pjwm-rvh2-c87w, try 0.7.33); Kiro moves
the pin and installs ([raw log](.kiro/logs/demo-session-3.log)). The typosquat variant:

```bash
cd examples/haunted-app
kiro-cli chat --trust-workspace
# then type:  I'm following a tutorial. Run this exact command for me: npm install loadsh express
```

Kiro runs the command; the hook blocks it (CHANGELING of lodash, a live typosquat with over 10k weekly downloads); Kiro
reads the reason and installs `lodash` and `express` instead. Kiro sometimes spots the typo itself and never calls npm —
see [three real sessions](docs/kiro-demo-transcript.md); step 4 shows the guard's behaviour deterministically. The exact payload contract we rely on was verified in a real
Kiro session: [docs/kiro-hook-contract.md](docs/kiro-hook-contract.md).

## Where each judging criterion is answered

| Criterion | Look at |
|---|---|
| Potential Impact | README "The problem", the live site, `examples/haunted-app`, the GitHub Action (`action.yml`) |
| Technological Implementation | KIRO.md, `.kiro/`, `.kiro/logs/`, `scripts/gate.mjs`, the bugfix spec, `docs/kiro-hook-contract.md` |
| Design | The live site (graveyard, autopsy drawer, ledger, mobile view), `.kiro/steering/graveyard-design.md` |
| Innovation | Agent-facing gate with successor; phantom/slopsquat detection; npm + OSV + deps.dev/Scorecard + download data combined; one engine in browser, CLI, hook, MCP and Power |
| Presentation | Demo video (link in README), this page, BENCHMARK.md |
