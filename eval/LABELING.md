# How the expected verdicts were labelled

`eval/cases.yaml` was written on 2026-12-02 (~21:30 EST) **before any Graveward code existed**
(see the git history: the first commit contains only steering docs and this benchmark).

Ground truth comes from the public sources, read by an independent script (`eval/label.py`,
Python standard library only, shares no code with Graveward):

| Class | Ground-truth source |
|---|---|
| CURSED | OSV advisory on that exact version with a `MAL-*` id/alias or CWE-506 (Embedded Malicious Code), or npm's `0.0.1-security` holding package |
| PHANTOM | `registry.npmjs.org/<name>` returned 404 on 2026-12-02 |
| CHANGELING | 1–2 edits from a top npm package, tiny download count, or the author's own deprecation text says "typosquat" |
| DECEASED | `deprecated` field set on the package's `latest` version |
| ZOMBIE | latest not deprecated, but this version is deprecated or has OSV advisories fixed in a later version |
| DORMANT | last release > 24 months ago, nothing archived/deprecated/malicious |
| ALIVE | release within 24 months, no advisories on the version |

Run it yourself: `python3 eval/label.py event-stream@3.3.6 request ms react`
