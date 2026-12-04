# Round 5 (2026-12-04, field mode + code after the owner lifted the freeze)

Rubric: the five Kiroween criteria (equal weight). Mode: field mode (blind panel) instead of a single code auditor, because the
code-quality score had plateaued (8.2 / 8.1, noise ±0.1) and the open question was rank against the field.

## Field panel (before the round-5 fixes)
Packets, key, prompt and five scorecards: [panel-r5/](panel-r5/). 13 shuffled anonymized entries, 5 personas (Kiro engineer,
dev-tools investor, design lead, hostile skeptic, hackathon veteran). Ours = entry C.

| Judge | Ours | Leader (K) |
|---|---|---|
| Kiro engineer | 36 | 41 |
| Investor | 36 | 41 |
| Design lead | 37 | 41 |
| Hostile skeptic | 31 | 39 |
| Veteran | 36 | 43 |
| **Mean** | **35.2** | **41.0** |

Findings: (1) no video caps Presentation at 3 (all 5 judges; owner action); (2) costume read as decoration by 1 judge and
3 of 5 picked a rival "where every spooky element is a measurement" -> R5-2; (3) skeptic: overlap with existing scanners
and a same-idea entry -> R5-3. All 5 judges rank us above the same-idea entry (held-out set, 0 false blocks, real UI).
Re-run of the panel after the video is uploaded: not done (the video is the owner's).

## Code findings fixed and verified
R5-H1..H4 (hook bypasses: ANSI-C, variables, escaped bash -c, backslashes, $"...", positional parameters, source) and
R5-L1..L3 + L2b (pnpm v5/v6/v9 and yarn classic/berry lockfiles in core, web and CLI). Verifier reports:
../verifications/r5-H.md, r5-H4.md, r5-L.md. Tripwires after merge: 54/54, 41/41, 0 false blocks, gate PASS, 1091 tests.

## Left open
Trailing lone backslash in a command; odd `"` in a commit heredoc; unquoted-heredoc substitutions; dotted-scope and
legacy-uppercase names skipped silently by the lockfile parsers; dense-scene ordering for 1,000+ package digs.
