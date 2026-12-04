# Graveward — pitch and Q&A sheet

**One sentence:** Graveward stands between your AI coding agent and `npm install`, so nothing dead, cursed or imaginary
gets into `node_modules`.

**30-second pitch:** Agents run `npm install` for us now. Models invent package names — a USENIX 2025 study counted
205,474 of them — and real packages get hijacked: chalk and debug, about two billion weekly downloads, in September
2025. Graveward is a Kiro hook that checks every package before the shell runs: it blocks phantom, malicious and
look-alike packages with a reason the agent can act on, warns on dead ones and names the living replacement. Code
decides, never a model. 54/54 on cases written before the code, 41/41 on a hidden held-out set, zero false blocks.

## Answers (direct → evidence → honest scope)

1. **Who is it for?** Developers who let Kiro or any agent install dependencies; team leads who want a PR gate.
   → hook, MCP server, Power, GitHub Action. → Not yet on npm; you copy one file.
2. **What does it do that existing tools don't?** It answers the *agent*, at the moment it decides, with an actionable
   reason and a successor. → `examples/hijacked-app`: Kiro moved the pin itself. → npq, Socket CLI and Aikido Safe Chain
   also gate installs; they talk to humans at a terminal.
3. **How did you validate it? False-positive rate?** Expected verdicts committed before any code; a held-out set
   committed by hash. → 54/54 and 41/41, 0 false blocks of 54; 0 blocks in 308 packages from five real dependency trees.
   → Live data drifts; the runner reports drift separately.
4. **What's built and what's mocked?** Everything is real and live: npm registry, OSV, deps.dev. → Tests use recorded
   fixtures so they run offline. → Look-alike detection covers the 129 bundled popular names.
5. **What breaks at 100 users?** Nothing server-side — there is no server; each browser queries public APIs. → Downloads
   API rate-limits bursts, so we only ask it about look-alike candidates. → A big shared network could still hit 429s; the
   result is a warning, never a silent pass.
6. **How does the AI part work?** No model decides anything. Fixed rules over public data; Kiro built it. → `packages/core/src/rules/`. → The agent only *reads* our verdict.
7. **What if an API is down?** UNKNOWN with the error as evidence, plus a note to the agent; `GRAVEWARD_FAIL_CLOSED=1`
   blocks instead. → R2-6 tests. → Default is allow-with-note, to not break unrelated work.
8. **Where does the data live?** Nowhere: the site is static; your manifest never leaves your browser except as package
   names sent to the public APIs.
9. **Why this stack?** TypeScript core that runs unchanged in the browser and Node, so one engine powers six surfaces.
10. **With four more weeks?** Publish to npm (`npx graveward`), pnpm/yarn lockfiles in the web app, a wider popular list,
    a Kiro Crew app that wards repos on a schedule.
11. **First 100 users?** Kiro users through the Power and the hook snippet; the GitHub Action for teams.
12. **Who owned what?** Kiro wrote the product code from specs it wrote; I wrote steering, the benchmark and the referee,
    with an AI assistant orchestrating the Kiro runs — all disclosed in KIRO.md.
13. **Hardest bug?** Kiro reported 28/28 when a formatter had silently cut our benchmark to 28 of 54 cases — and its first
    "all 16 tasks done" when the CLI was a placeholder. Both caught by the independent referee.
14. **Can I try it now?** https://acirema792.github.io/graveward/ — click "Hijack week".
15. **Other entries also block hallucinated package names. What's different?** A name check asks "does this name
    exist?". The most damaging case is a name that exists, is popular, and has one poisoned *version*: `ua-parser-js@0.7.29`,
    `chalk@5.6.1`. → Graveward judges the exact version (OSV `MAL-*`, npm security holding packages) and names the clean
    one, then warns on deprecated and abandoned packages with a living successor. → It is measured: verdicts written
    before the code, a hash-committed held-out set, 0 false blocks across real dependency trees. → And the graveyard is the
    report, not decoration: shape = verdict, height = dependents, fog = share unhealthy.
