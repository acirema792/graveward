# Judge 2: developer-tools investor and former startup CTO

My test: would real people use this next week, and does it beat the tools they already have?

| Entry | Impact | Tech | Design | Innovation | Presentation | Total(50) |
|---|---|---|---|---|---|---|
| A | 6 | 8 | 8 | 7 | 8 | 37 |
| B | 5 | 8 | 9 | 8 | 8 | 38 |
| C | 9 | 9 | 8 | 7 | 3 | 36 |
| D | 5 | 6 | 8 | 6 | 7 | 32 |
| E | 4 | 5 | 7 | 9 | 3 | 28 |
| F | 7 | 7 | 4 | 6 | 6 | 30 |
| G | 5 | 8 | 7 | 6 | 3 | 29 |
| H | 8 | 9 | 8 | 8 | 3 | 36 |
| I | 5 | 8 | 8 | 6 | 8 | 35 |
| J | 6 | 8 | 5 | 6 | 4 | 29 |
| K | 7 | 9 | 8 | 8 | 9 | 41 |
| L | 3 | 4 | 9 | 5 | 7 | 28 |
| M | 7 | 8 | 6 | 7 | 3 | 31 |

Notes: Entries C, E, G, H and M have no video, so Presentation is capped at 3. J has only a clip in its repo and no published video, so I gave it 4. I gave no credit for self-reported counts that come without a command to reproduce them (I, M, G's blinded review). Having a large .kiro folder did not earn points by itself.

## Overall
- 1st: K. Developers running several agents can try it next week, with classic IRC clients and judge accounts. It turns permissions and a stop button into familiar /kick and /mode commands, the Kiro CLI/ACP integration is real, and it has the best video.
- 2nd: B. It is fully sourced, its claims can be checked, and it ships with a refusal script. The BBS terminal and microfilm reader are memorable and work. The market is narrow.
- 3rd: A. A single engine powers four deployed apps, and CI proves the engine never has to change for a new app. Video, blog and live hub are all shipped.
- Close behind: C and H. Of all entries these have the strongest case that people would use them next week, but neither has a video.

## Category winners
- Resurrection (B, D, I, K, L, M): K
- Frankenstein (E, J): E. J scores 1 point higher overall, but E's connectome-in-a-platformer is the stronger stitch of unrelated parts. J has no theme and says itself that the model adds nothing over plain search.
- Skeleton Crew (A, G): A. The skeleton is proven by CI, and G has no video.
- Costume Contest (C, H): H. Every spooky element is a measurement (tombstones mark spoiled appliances), which is exactly "spooky design that enhances function." C's graveyard is good but works more as decoration on a security tool.

## Biggest single lift per entry
- A: Show real users keeping up their study or their contacts past day 30, against Anki or a reminders app. (Impact)
- B: Name a real user group (journalists, analysts) and a task the archive makes faster than reading DART/EDGAR directly. (Impact)
- C: Upload the under-3-minute video of a blocked hallucinated install inside Kiro. (Presentation, up from a cap of 3)
- D: Measure whether pet health matches maintainer behavior on real repos, not only simulated pets. (Impact)
- E: Upload a video of the live WebGPU brain and the cut-wire lab. (Presentation)
- F: Add screenshots or a web UI, and publish a held-out precision/false-block test comparable to C's. (Design)
- G: Upload a video of a designer running an old-vs-new rules audit. (Presentation)
- H: Upload the guided-tour video. (Presentation, up from a cap of 3)
- I: Give a reproducible command for the test suite and agent matches, and show who would play beyond nostalgia. (Impact)
- J: Find a mechanism where the LLM adversary finds a failure that seeded search misses. (Innovation/Impact)
- K: Publish test counts and one real multi-agent session that ends in an /kick or permission revocation. (Tech)
- L: Give the museum a purpose beyond browsing, for example a teaching or research angle on why platforms died. (Impact)
- M: Upload a video of a broken paper notebook being repaired and verified. (Presentation)

## Same idea
C and F are the same product: an agent-time PreToolUse/MCP/Power guard that blocks hallucinated, slopsquatted or hijacked package installs. C wins the pair because its verdicts are deterministic and auditable, and it was scored on a held-out set committed by hash with 0 false blocks on 308 real packages, while F leans on an external paper and a single demo PR, even though F has a video.
