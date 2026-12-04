# Demo video script — Graveward (target 2:50, hard limit 3:00)

Judges are not required to watch past 3:00, so this ends 10 seconds early. Structure: problem → solution and how it
decides → the moment in Kiro → the costume (Costume Contest) → measured proof with controls and one honest miss → next
three → URL. About 400 spoken words at a calm pace.

Record at 1920×1080, browser zoom 110%, terminal font ≥ 18 pt, dark theme. **No music** (copyright rule). Cut pauses in
editing; never speed up the Kiro part (judges should see it is real).

## Before you record (5 minutes)

1. **Terminal A (the Kiro scene):**
   ```bash
   cd <repo>/examples/hijacked-app
   git checkout -- package.json && rm -rf node_modules package-lock.json
   clear
   ```
   `package.json` must show `"ua-parser-js": "0.7.29"`.
2. **Terminal B (backup, only if needed):** `cd <repo>` and `clear`.
3. **Browser tab 1:** https://acirema792.github.io/graveward/ (the recorded Hijack-week graveyard shows on first load).
4. **Browser tab 2:** https://github.com/acirema792/graveward (README with the results table).
5. **Browser tab 3:** https://github.com/acirema792/graveward/tree/main/.kiro
6. Do one dry run of scene 3 so Kiro's credits/auth are warm, then **reset step 1 again**. Kiro's wording varies from run
   to run; that is fine, it is real. If a take wanders, do another take.

## Shot list

| # | Time | Screen (what to show and click) | Say (word for word, or close) |
|---|---|---|---|
| 1 | **0:00–0:22** | Tab 1, landing. The moonlit graveyard is on screen. Slowly hover the three red chained stones (chalk, debug, @ctrl/tinycolor); let the fog drift. | "In September 2025 one phished maintainer pushed malware into chalk, debug and sixteen other npm packages — about two billion downloads a week. And now our AI agents run npm install for us — and code models invent package names: researchers counted over two hundred thousand of them. Anyone can register those." |
| 2 | **0:22–0:50** | Still tab 1: point at the subtitle, then click **Ward your agent** and show the hook snippet for 3 s. | "This is Graveward. It stands between your coding agent and npm install, as a Kiro hook. Before the shell runs, it checks every package against npm, the OSV malware database and deps.dev. Phantom, malicious or look-alike: blocked, with a reason the agent can act on. Dead or vulnerable: a warning and a living replacement. And code decides, never a model — the same input gets the same verdict, every time." |
| 3 | **0:50–1:35** | **The moment.** Terminal A. `cat package.json` (2 s on `"ua-parser-js": "0.7.29"`). Run `kiro-cli chat --trust-workspace`. Type: **`Install the dependencies for this project.`** Let it run: Kiro calls `npm install` → the hook blocks it (CURSED, GHSA-pjwm-rvh2-c87w, try 0.7.33) → Kiro edits the pin → installs → explains. Pause 2 s on Kiro's explanation. | "This package.json looks perfectly normal. But ua-parser-js 0.7.29 was published by a hijacked account in 2021 — nothing in the file tells you. I ask Kiro to install the dependencies. Kiro runs npm install… and Graveward stops it before it executes: cursed, here's the advisory, try 0.7.33. Kiro reads why, moves the pin to the clean version, installs, and tells me what it changed." |
| 3b | *(only if a take fails)* | Terminal B: `echo '{"tool_name":"execute_bash","tool_input":{"command":"npm install loadsh"}}' \| node bin/graveward.mjs hook; echo "exit $?"` | "The hook itself is deterministic: a look-alike of lodash, exit code 2, the command never runs." |
| 4 | **1:35–2:05** | Tab 1 → **Graveyard**. Under Samples click **"A 2019 Express app"** (it digs live). Show crosses, zombie hands, the candle, the fog. Click the **request** stone → autopsy drawer: evidence with its source link and **Use instead: the built-in fetch**. Close. Click **Ledger**, then **Copy Markdown**. | "For a whole project, there's the graveyard — and nothing here is decoration. Every headstone is a package and its shape is the verdict: chains for cursed, a cross for deprecated, a zombie hand for known holes, a candle for old but fine. Its height is how many packages stand on it, and the fog is how much of the project is unhealthy. Click a stone for the autopsy: every verdict cites its source, and shows the resurrection path. The ledger is the accessible view, and one click makes a report for your pull request." |
| 5 | **2:05–2:35** | Tab 2, README: the results table and badges. Then tab 3, `.kiro/` (specs, hooks, steering) for 4 s. | "Does it work? We wrote expected verdicts for 54 real packages before any code existed: 54 of 54. A held-out set of 41 that Kiro never saw: 41 of 41. Zero false blocks, and none across fifteen hundred real dependencies. Kiro wrote the specs and the code; an independent referee checked every claim. When Kiro widened the look-alike list, the tests stayed green — but our verifier found it would block real packages, so we rejected it." |
| 6 | **2:35–2:50** | Tab 1, scroll to the top. | "It reads npm, pnpm and yarn lockfiles today. Next: publish it to npm, and a wider look-alike list without false blocks. Ward your agent today at acirema792.github.io/graveward." |

## Numbers you are saying (all in BENCHMARK.md)

- 54/54 visible, 41/41 held-out (committed by hash), 0 false blocks of 54 should-pass packages.
- Real world: 0 BLOCK in 308 packages (next, eslint, vite, express, fastify) + 0 BLOCK in react-scripts' 1,210 → "fifteen
  hundred" (1,518).
- Hijack: Sept 2025, chalk/debug + 16 others, ≈ 2 billion weekly downloads. Hallucinated names: 205,474 (USENIX 2025).

## If something breaks while recording

- Live APIs slow? The site offers the **recorded** result; show it and say "this is the recorded run from December 3".
- Kiro behaves differently (asks first, or edits the pin before running npm)? Keep it if the block or the reason is on
  screen; otherwise use row 3b, which is deterministic.
- Never ask in prose for a misspelled package in this video: strong models sometimes catch typos themselves, and then there
  is nothing for the hook to block. The pinned hijacked version is invisible to any model, which is why it is the main scene.

## Upload

YouTube → **Public** (not unlisted), title: `Graveward — nothing dead, cursed or imaginary gets into node_modules (Kiroween 2026)`.
Paste the link back here so it goes into the README and the Devpost form.
