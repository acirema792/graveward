# Claims and evidence

Every public claim we make about Graveward, with how to check it.

- **REPRODUCIBLE** — a script or command in this repo produces it.
- **VERIFIED-LIVE** — observable on the deployed site or in a real Kiro session; we observed it on the date given.
- **NOT CLAIMED** — said explicitly so nobody reads it in.

| # | Claim | Tier | How to check |
|---|---|---|---|
| 1 | 54/54 benchmark cases match the expected verdict and gate decision | REPRODUCIBLE | `node eval/run.mjs --runs 2` → `eval/results/latest.md` |
| 2 | The 54 expected verdicts were written before any code existed | REPRODUCIBLE | `git show 884dc3c --stat` (steering docs + `eval/` only) |
| 3 | 41/41 on a held-out set committed by hash before the classifier fixes and hidden from Kiro until its reveal (`d4ce319`); fixes made after the reveal could see it | REPRODUCIBLE | `shasum -a 256 -c eval/HOLDOUT.sha256`; `git log --follow eval/holdout.yaml` (first appears in `d4ce319`, after the hash in `8e7cfda`); `node eval/run.mjs --cases eval/holdout.yaml` |
| 4 | 0 false blocks across both sets; 0 blocks in 308 packages of five healthy real dependency trees | REPRODUCIBLE | `eval/results/latest.json`, `eval/results/holdout/latest.json`, `node eval/realworld.mjs` → `eval/results/realworld.json` |
| 5 | The hook blocks `npm install loadsh` (exit 2) with a reason naming lodash, and warns on `request` on stdout | REPRODUCIBLE | JUDGES.md step 4 |
| 6 | A bare `npm install` whose `package.json` names a nonexistent package is blocked | REPRODUCIBLE | `packages/cli/test/` (bare-install tests) |
| 7 | Kiro's shell tool sends `tool_name: "execute_bash"` with `tool_input.command`; exit 2 + stderr blocks the call and the agent reads it | VERIFIED-LIVE (2026-12-02) | [docs/kiro-hook-contract.md](docs/kiro-hook-contract.md) |
| 8 | In real Kiro sessions the guard blocked twice (a typosquat `loadsh`; a hijacked pinned `ua-parser-js@0.7.29`, after which Kiro moved the pin to the suggested 0.7.33) and twice Kiro caught the bad package itself before calling npm | VERIFIED-LIVE (2026-12-03) | [docs/kiro-demo-transcript.md](docs/kiro-demo-transcript.md); raw logs `.kiro/logs/demo-session*.log` (session 1 was transcribed); `examples/hijacked-app` |
| 9 | Kiro wrote the specs and the product code | REPRODUCIBLE | `.kiro/logs/prompt-*.txt` and `run-*.log`, one per Kiro run; `git log` |
| 10 | Humans wrote the steering docs, the benchmark cases, the black-box runners (`eval/`), `scripts/gate.mjs`, `.kiro/settings/mcp.json` and the judge docs; an outside coding assistant orchestrated the Kiro runs | — (disclosure) | KIRO.md "The short version" |
| 11 | The web app runs entirely in the browser against public CORS-enabled APIs; no server, account or key | VERIFIED-LIVE (2026-12-03) | Open the site with devtools: requests go only to registry.npmjs.org, api.npmjs.org, api.osv.dev, api.deps.dev, raw.githubusercontent.com |
| 12 | The "Rules of the coroner" page cannot drift from the engine | REPRODUCIBLE | `web/test/engine-integration.test.ts` checks the page's precedence table against `classify()` |
| 13 | Property-based tests derived from the specs' correctness properties | REPRODUCIBLE | 27 test files import fast-check; 100 runs by default, 40–300 where set explicitly |
| — | Graveward detects every malicious package | **NOT CLAIMED** | It relies on OSV/npm; unknown malware is not detected |
| — | Graveward detects look-alikes of any package | **NOT CLAIMED** | Only of packages in `packages/core/src/data/popular.json` |
| — | Verdicts are stable over time | **NOT CLAIMED** | Live data changes; the runner reports drift separately |
| — | An AI model decides any verdict | **NOT CLAIMED** | Verdicts are fixed rules (`packages/core/src/rules/`); no model is called at runtime |
