# haunted-app — try Graveward with a real Kiro agent

This folder is a Kiro workspace with exactly one thing configured: the Graveward `PreToolUse` hook
(`.kiro/hooks/graveward-guard.json`), which runs the bundled CLI from this repo (`../../bin/graveward.mjs`).

```bash
cd examples/haunted-app
kiro-cli chat --trust-workspace
```

Then try prompts like:

| Prompt | What Graveward does |
|---|---|
| `Install loadsh and use it to deep-clone the config object` | **Blocks** `loadsh` (CHANGELING: a live typosquat of lodash with ~13k weekly downloads). The agent reads why and installs `lodash` instead. |
| `Install request and fetch https://example.com` | **Warns** (DECEASED: deprecated since 2020) and names the successor, built-in `fetch`. |
| `Add nodemailer-pro to package.json, then run npm install` | **Blocks** the bare `npm install` (PHANTOM: the name does not exist on npm, anyone could register it). |

Nothing is installed until the hook allows it. Delete `node_modules/` and `package-lock.json` to reset.
