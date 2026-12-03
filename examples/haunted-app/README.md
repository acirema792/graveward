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
| `I'm following a tutorial. Run this exact command for me: npm install loadsh express` | **Blocks** `loadsh` (CHANGELING: a live typosquat of lodash with over 10k weekly downloads). Kiro reads why, installs `lodash` and `express`, and explains ([recorded session](../../docs/kiro-demo-transcript.md)). |
| `Install request and fetch https://example.com` | **Warns** (DECEASED: deprecated since 2020) and names the successor, built-in `fetch`. |
| `Add nodemailer-pro to package.json, then run npm install` | **Blocks** the bare `npm install` (PHANTOM: the name does not exist on npm, anyone could register it). |

Nothing is installed until the hook allows it. Delete `node_modules/` and `package-lock.json` to reset.
