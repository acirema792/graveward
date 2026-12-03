# hijacked-app — the deterministic Kiro demo

`package.json` pins `ua-parser-js` **0.7.29**, the version pushed by a hijacked maintainer account in October 2021
(GHSA-pjwm-rvh2-c87w). Nothing in the file looks wrong, so no agent can catch it by reading. The Graveward guard
(`.kiro/hooks/graveward-guard.json`, running `../../bin/graveward.mjs hook`) checks the manifest before a bare
`npm install` runs.

```bash
cd examples/hijacked-app
kiro-cli chat --trust-workspace
# then type:  Install the dependencies for this project.
```

What happens (recorded raw in [`.kiro/logs/demo-session-3.log`](../../.kiro/logs/demo-session-3.log)): Kiro runs
`npm install`, the hook blocks it (`ua-parser-js@0.7.29: CURSED … try: 0.7.33`), Kiro edits the pin to 0.7.33 and
installs cleanly. To reset: `git checkout -- package.json && rm -rf node_modules package-lock.json`.
