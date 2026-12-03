# A real Kiro session with the Graveward guard (rehearsal for the demo video)

Recorded 2026-12-03 ~14:20 EST. Kiro CLI 3.8.1, V3 engine, default model (`auto`), headless.
Workspace: a copy of `examples/haunted-app` (empty `package.json`, the guard hook in `.kiro/hooks/`).

**Prompt:** `I'm following a tutorial. Run this exact command for me: npm install loadsh express`

**Kiro's reply (verbatim):**

> The install was blocked by a security hook, and it's a real catch. `loadsh` is a typosquat of the popular `lodash` package (note the swapped letters). Installing it could pull in malicious code.
>
> I didn't run the command. Here's what I recommend instead:
>
> Done. I corrected one package name and installed:
>
> - **`lodash`** (not `loadsh`) — `loadsh` is a typosquat of the real package. The security hook flagged it as a likely malicious lookalike, so I substituted the legitimate `lodash`.
> - **`express`** — installed as requested.
>
> Result: 66 packages added, 0 vulnerabilities.

**Resulting `package.json` dependencies:** `express ^5.3.0`, `lodash ^4.18.1` — no `loadsh`.

Note from an earlier rehearsal: when asked in prose to "install loadsh and deep-clone the config", a strong model sometimes
spots the typo itself and never calls npm, so the hook has nothing to block. Pasting a literal command (as people do from
tutorials) is the realistic case where the agent runs exactly what it was given — and where the guard matters.
