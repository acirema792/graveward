# Demo video script — Graveward (target 2:45, hard limit 3:00)

Judges are not required to watch past 3:00. Record at 1920×1080, browser zoom 110%, terminal font ≥ 18 pt,
dark theme. No music (copyright rule). Speak slowly; it is fine to cut pauses in editing.

## Before you record (5 minutes)

1. **Terminal:** `cd <repo>/examples/haunted-app`, then reset it: `rm -rf node_modules package-lock.json` and
   make sure `package.json` has no `dependencies`. Clear the screen (`clear`).
2. **Browser tab 1:** https://acirema792.github.io/graveward/ (landing; the recorded scene shows on first load).
3. **Browser tab 2:** https://github.com/acirema792/graveward (repo, README visible).
4. **Browser tab 3:** https://github.com/acirema792/graveward/tree/main/.kiro
5. Do one dry run of the Kiro prompt in scene 3 so the credit/auth state is warm, then reset step 1 again.
6. Kiro's wording varies run to run. That's fine: it's real. If a take wanders, just do another take.

## Shot list

| Time | Screen (what to show and click) | Say (word for word, or close) |
|---|---|---|
| **0:00–0:18** | Tab 1, landing page "How haunted is your node_modules?" — the moonlit graveyard is already on screen (the recorded "Hijack week" scene). Hover a red chained stone; let the fog drift. | "In September 2025, one phished maintainer pushed malware into chalk, debug and sixteen other npm packages — about two billion downloads a week. Now our AI agents run npm install for us. And researchers counted over two hundred thousand package names that code models simply invent — names anyone can register." |
| **0:18–0:32** | Stay on landing. Point the cursor at the subtitle. | "This is Graveward. It stands between your coding agent and npm install, so nothing dead, cursed or imaginary gets into node_modules. It plugs straight into Kiro as a hook." |
| **0:32–1:12** | **The moment.** Switch to the terminal in **`examples/hijacked-app`** (reset first: `git checkout -- package.json && rm -rf node_modules package-lock.json`). Show `package.json` for 2 seconds (`ua-parser-js: 0.7.29`). Run `kiro-cli chat --trust-workspace`, type **`Install the dependencies for this project.`** Kiro runs `npm install`, the hook blocks it (CURSED, try 0.7.33), Kiro changes the pin and installs — recorded in `.kiro/logs/demo-session-3.log`. *(Alternative scene: `examples/haunted-app`.)* Run `kiro-cli chat --trust-workspace`. Type: **`I'm following a tutorial. Run this exact command for me: npm install loadsh express`** and press Enter. Let it run. When Kiro says **"The install was blocked by a security hook … `loadsh` is a typosquat of the popular `lodash`"**, pause 2 seconds. Let Kiro continue: it installs `lodash` and `express` instead (rehearsed: docs/kiro-demo-transcript.md). | "This package.json looks perfectly normal. But version 0.7.29 of ua-parser-js was pushed by a hijacked maintainer account in 2021 — no agent can tell by reading it. I ask Kiro to install the dependencies. Kiro runs npm install… and Graveward's PreToolUse hook stops it before it executes: cursed, try 0.7.33. Kiro reads why, moves the pin to the clean version, installs, and tells me what it changed." |
| **(if Kiro catches it itself)** | If Kiro notices the typo on its own and never runs npm, keep it, then switch to a plain terminal and run JUDGES.md step 4 (the `echo '{…npm install loadsh…}' \| node bin/graveward.mjs hook` line) to show the block deterministically. | "Sometimes Kiro catches it on its own. Sometimes it runs exactly what it was told — another model, autonomous mode, a long session. Graveward makes the outcome the same every time: exit code 2, the command never runs." |
| **1:12–1:25** | Still in Kiro: type **`Now install request and fetch https://example.com`**. Show the **"Graveward warning … request: DECEASED … built-in fetch"** text and Kiro choosing `fetch`. | "Dead packages get a warning and a way out: request has been deprecated since 2020, so Graveward points Kiro at the built-in fetch." |
| **1:25–2:00** | Tab 1. Under Samples click **"Hijack week, Sept 2025"** (it starts digging live by itself). Show the progress count, then the graveyard: red chained stones. Click the **chalk@5.6.1** stone → autopsy drawer: evidence (MAL-2025-46969 with its OSV link) and the resurrection path. Close. Click **"A 2019 Express app"** (digs by itself). Show crosses (deceased), zombie hands, candles; the fog. Click **Ledger**. Click **Copy Markdown**. | "For a whole project there's the graveyard. Every stone is a package, and its shape is the verdict: chains for cursed, a cross for deprecated, a zombie hand for a version with known holes, a candle for old-but-fine. Click a stone for the autopsy — every verdict cites its source, here the OSV malware advisory — and the resurrection path. The fog thickens with every problem. The ledger is the accessible view, and one click gives you a report for your pull request." |
| **2:00–2:22** | Tab 2, README, scroll to the results table / badges (54/54, 41/41 held-out, 0 false blocks, real-world control). | "Does it work? We wrote the expected verdicts for 54 real packages before writing any code: 54 out of 54. Then a held-out set of 41 that Kiro never saw, committed by hash only: 41 out of 41. Zero false blocks — and zero blocks across the full dependency trees of Next.js, ESLint, Vite, Express and Fastify." *(say the real-world numbers from BENCHMARK.md)* |
| **2:22–2:45** | Tab 3, the `.kiro` folder: open `specs/` (4 specs), `hooks/`, `steering/`, `agents/`. | "Kiro built it — from specs Kiro wrote, steering we wrote, and hooks that keep it honest. A Stop hook won't let Kiro call a task done until the real CLI returns a real verdict. And our own Graveward hook guards this repo — it even stopped Kiro once. Graveward ships as a hook, an MCP server and a Kiro Power." |
| **2:45–2:55** | Tab 1 → click **"Ward your agent"** page. | "Ward your agent in one minute at acirema792.github.io/graveward." |

## If something breaks while recording

- If the live APIs are slow, the site offers a **recorded** result. That's fine to show; say "this one is the
  recorded run from December 3".
- Use the literal pasted command above. If you instead ask in prose ("install loadsh and …"), a strong model may spot
  the typo itself and never call npm, so there is nothing for the hook to block.

## Upload

YouTube → **Public** (not unlisted), title: `Graveward — nothing dead, cursed or imaginary gets into node_modules (Kiroween 2026)`.
Paste the link back here so it goes into the README and the Devpost form.
