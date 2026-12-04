# Judge 1: senior Kiro engineer (deep, inventive Kiro use; file counts alone don't impress)

| Entry | Impact | Tech | Design | Innovation | Presentation | Total(50) |
|---|---|---|---|---|---|---|
| A | 6 | 7 | 8 | 7 | 9 | 37 |
| B | 5 | 7 | 9 | 8 | 9 | 38 |
| C | 9 | 9 | 8 | 7 | 3 | 36 |
| D | 5 | 5 | 7 | 6 | 7 | 30 |
| E | 5 | 5 | 7 | 9 | 3 | 29 |
| F | 8 | 8 | 4 | 6 | 6 | 32 |
| G | 5 | 6 | 7 | 5 | 3 | 26 |
| H | 9 | 7 | 8 | 7 | 3 | 34 |
| I | 5 | 8 | 8 | 7 | 8 | 36 |
| J | 6 | 7 | 5 | 7 | 4 | 29 |
| K | 7 | 9 | 8 | 9 | 8 | 41 |
| L | 2 | 4 | 8 | 4 | 6 | 24 |
| M | 7 | 8 | 6 | 7 | 3 | 31 |

Notes on Tech scoring: I gave the most credit where Kiro is part of the product, not just the build process. K drives Kiro CLI agents over ACP with IRC modes as permissions. C ships a PreToolUse hook, MCP, a Power and a custom agent, and logs headless CLI runs. I puts an MCP server and a "play" Power skill in front of agent players. Large .kiro folders (G, H) without a matching inventive mechanism did not score high on count alone.

## Overall
- 1st: K (Kiro CLI agents as IRC users, with /mode and /kick as real permission controls; the most inventive use of Kiro, with a working video and live demo)
- 2nd: B (polished, source-grounded BBS resurrection; a hook and steering table showing what each Kiro feature decided; a script that refuses unsourced events)
- 3rd: A (one engine with policies plus skins, and CI enforces the skeleton claim; strong presentation with a video, a blog post and 4 live apps)

## Category winners
- Resurrection (B, D, I, K, L, M): K
- Frankenstein (E, J): E (connectome stitched into a game body, with a scrambled-brain control; J is honest but not themed and adds no model advantage)
- Skeleton Crew (A, G): A
- Costume Contest (C, H): H ("every spooky element is a measurement" fits the brief of spooky design that serves function; C's graveyard is a close second)

## Biggest single improvement per entry
- A: Show one Kiro feature that is part of the product itself (e.g. a hook or Power that generates a new policy and app from a spec) (Tech).
- B: State who uses the archive beyond the newspaper and how, e.g. researcher queries or citations (Impact).
- C: Upload the planned under-3-minute video of the hook blocking a hallucinated install end to end (Presentation, capped at 3 now).
- D: Measure anything, e.g. show the pet's health tracking real repo outcomes on real repos rather than simulated demo pets (Impact).
- E: Link a video of the fly walking and the scramble control (Presentation, capped at 3 now).
- F: Add screenshots and a real UI for the verdicts, plus a held-out false-block measurement like C's (Design).
- G: Upload the video and show the Kiro-proposed balance-edit loop as the centrepiece, not the file count (Presentation).
- H: Link a video of the guided tour (Presentation, capped at 3 now).
- I: Make the impact case with something measured, e.g. agent-vs-human matches or player counts (Impact).
- J: Show any case where the model finds a failure that seeded search misses, or reframe the pitch around the replayable verdict (Innovation).
- K: Report the CI and e2e counts with one reproducible command, so the reliability claim can be checked (Impact).
- L: State a real problem or audience the museum serves, such as teaching web history (Impact).
- M: Link a video, and back the self-reported 10,471 screened calls with a reproducible command (Presentation, capped at 3 now).

## Same-idea entries
C and F are the same idea: a Kiro PreToolUse hook, MCP server, Power and CLI that block hallucinated or slopsquatted packages before an agent installs them. C wins on Tech and Design. It has a held-out set committed by hash before scoring (41/41), 0 false blocks on 308 real packages, a separate verifier and a graveyard UI, while F has no screenshots and mainly cites outside statistics. F's only edge is a shipped video.
