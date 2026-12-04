# Demo video script — Graveward (target 2:55, hard limit 3:00)

Judges are not required to watch past 3:00. Structure: cold open (2 cards) → the product by 0:20 → how it decides (card)
→ **the moment in Kiro** → the costume (card + live graveyard) → measured proof (card) → built with Kiro (card) → end card.
About 420 spoken words at a calm pace. **No music** (copyright rule).

**One recording, no editing needed.** The "cards" are a slide deck you switch to on screen
([`docs/video/slides.html`](video/slides.html), opened in a browser window). Screen Studio records whatever is on screen,
so you just switch windows and press → between cards. Afterwards, in Screen Studio, only trim the start/end and cut long
pauses. Never speed up the Kiro part (judges should see it is real).

## Before you record (10 minutes)

1. **A clean copy with a short path** (the hook prints the file path on screen; this keeps it short):
   ```bash
   git clone https://github.com/acirema792/graveward ~/graveward
   ```
   No `npm install` is needed: the hook is a committed single-file bundle.
2. **Window A — the cards.** Open `~/graveward/docs/video/slides.html` in Chrome (drag the file onto Chrome, or
   `open -a "Google Chrome" ~/graveward/docs/video/slides.html`). Press **F** for full screen, **H** to hide the corner
   hint, **1** to start on card 1. Keys: → next, ← back, 1–7 jump to a card.
3. **Window B — Terminal (the Kiro scene).** Font ≥ 18 pt, dark theme:
   ```bash
   cd ~/graveward/examples/hijacked-app
   git checkout -- package.json && rm -rf node_modules package-lock.json && clear
   cat package.json
   ```
   `package.json` must show `"ua-parser-js": "0.7.29"`.
4. **Window C — the live site** in a second Chrome window, zoom 110%: https://acirema792.github.io/graveward/
   (the recorded "Hijack week" graveyard shows on first load). Second tab: https://github.com/acirema792/graveward
5. **Dry run scene 3 once** (so Kiro's sign-in and credits are warm), then **reset step 3 again**. Kiro's wording varies
   from run to run; that is fine, it is real. If a take wanders, do another take.
6. Screen Studio: record the **whole display** (not one window) so window switches are captured. Turn off automatic
   zoom for the cards if it zooms on your clicks there (cards change with the keyboard, so there are no clicks).

## Shot list

| # | Time | On screen (what to show and press) | Say (word for word, or close) |
|---|---|---|---|
| 1 | **0:00–0:12** | **Window A, card 1** (September 2025, ≈ 2 billion, 205,474). | "In September 2025 one phished maintainer pushed malware into chalk, debug and sixteen other npm packages — about two billion downloads a week. And code models invent package names: researchers counted over two hundred thousand of them. Anyone can register those." |
| 2 | **0:12–0:20** | Press **→** for **card 2** ("Your AI agent runs npm install for you"). | "Now our AI agents run npm install for us — and nobody reads the name any more." |
| 3 | **0:20–0:32** | Switch to **Window C** (live graveyard). Slowly hover the three red chained stones (chalk, debug, @ctrl/tinycolor). | "This is Graveward. It stands between your coding agent and npm install. These three chained stones are the hijacked versions from that week." |
| 4 | **0:32–0:47** | Back to **Window A**, press **→** for **card 3** (the verdict table). | "Before the shell runs, every package gets a verdict from npm, the OSV malware database and deps.dev. Phantom, cursed or look-alike: blocked, with a reason the agent can act on. Dead or vulnerable: a warning and a living replacement. And code decides, never a model." |
| 5 | **0:47–1:35** | **The moment. Window B (Terminal).** `package.json` is on screen (point at `"ua-parser-js": "0.7.29"` for 2 s). Run **`kiro-cli chat --trust-workspace --trust-all-tools`**. Type: **`Install the dependencies for this project.`** and press Enter. Let it run: Kiro calls `npm install` → the hook blocks it (CURSED, GHSA-pjwm-rvh2-c87w, try 0.7.33) → Kiro edits the pin → installs → explains. Pause 2 s on Kiro's explanation, then `/quit`. | "This package.json looks perfectly normal. But ua-parser-js 0.7.29 was published by a hijacked account in 2021 — nothing in the file tells you. I ask Kiro to install the dependencies. Kiro runs npm install… and Graveward stops it before it executes: cursed, here's the advisory, try 0.7.33. Kiro reads why, moves the pin to the clean version, installs, and tells me what it changed." |
| 5b | *(only if a take fails)* | Terminal: `printf '%s' '{"tool_name":"execute_bash","tool_input":{"command":"npm install"}}' \| node ../../bin/graveward.mjs hook; echo "exit $?"` | "The hook itself is deterministic: the hijacked version is blocked, exit code 2, the command never runs." |
| 6 | **1:35–1:47** | **Window A, card 4** (press **4**): "Nothing in the graveyard is decoration." | "For a whole project, there's the graveyard — and nothing in it is decoration. The shape is the verdict, the height is how many packages stand on it, and the fog is how much of the project is unhealthy." |
| 7 | **1:47–2:12** | **Window C.** Under Samples click **"A 2019 Express app"** (it digs live). Show crosses, zombie hands, the candle, the fog. Click the **request** stone → autopsy drawer: evidence with its source link and **Use instead: the built-in fetch**. Close. Click **Ledger**, then **Copy Markdown**. | "Here's a 2019 Express app, checked live. Click a stone for the autopsy: every verdict cites its source and shows the resurrection path. The ledger is the accessible view, and one click makes a report for your pull request. It reads npm, pnpm and yarn lockfiles." |
| 8 | **2:12–2:32** | **Window A, card 5** (press **5**): 54/54 · 41/41 · 0 · 9,407. | "Does it work? We wrote expected verdicts for 54 real packages before any code existed: 54 of 54. A held-out set Kiro never saw: 41 of 41. Zero false blocks. When Kiro widened the look-alike list, the tests stayed green — but our verifier found real packages it would block, so we rejected it." |
| 9 | **2:32–2:46** | Press **→** for **card 6** (Built with Kiro). | "Kiro wrote the specs and the code: hooks that guard installs and refuse to stop until the build is real, steering for the design, the same engine as an MCP server and a Kiro Power — and five audit rounds with a verifier that defaults to reject." |
| 10 | **2:46–2:55** | Press **→** for **card 7** (end card). Hold 3 s in silence at the end. | "Graveward. Ward your agent — acirema792.github.io/graveward." |

## Numbers you are saying (all in BENCHMARK.md / FACTS.md)

- 54/54 visible, 41/41 held-out (committed by hash), 0 false blocks (0/29 and 0/25 should-pass); 0 blocks across 308
  real packages (next, eslint, vite, express, fastify).
- 9,407 packages from six real npm/pnpm/yarn lockfiles scanned in round 5 (one explained block: npm's `fs` placeholder).
- Hijack: Sept 2025, chalk/debug + 16 others, ≈ 2 billion weekly downloads. Hallucinated names: 205,474 (USENIX 2025).

## If something breaks while recording

- Live APIs slow in shot 7? The site offers the **recorded** result; show it and say "this is the recorded run".
- Kiro behaves differently (asks first, or edits the pin before running npm)? Keep it if the block or the reason is on
  screen; otherwise use row 5b, which is deterministic.
- Kiro asks to approve each command? You started it without `--trust-all-tools`; approve with `y` or restart with it.
- Never ask in prose for a misspelled package in this video: strong models sometimes catch typos themselves, and then
  there is nothing for the hook to block. The pinned hijacked version is invisible to any model, which is why it is the
  main scene.
- Running long? Drop shot 3 (go straight from card 2 to card 3) and shorten shot 7 to the autopsy drawer only.

## Upload

YouTube → **Public** (not unlisted), title: `Graveward — nothing dead, cursed or imaginary gets into node_modules (Kiroween 2026)`.
Paste the link back here so it goes into the README and the Devpost form.
