---
inclusion: always
---

# Structure

```
/.kiro/            steering, specs, hooks, agents, settings/mcp.json  (never gitignored)
/packages/core/    engine: input parsers, data sources, rules, successors, report
  src/parse/       install-command, package.json, package-lock (v1/v2/v3) parsers
  src/sources/     DataSource interface + live HTTP implementation + fixture implementation
  src/rules/       thresholds.ts (all numbers in one place), classify.ts (pure), changeling.ts
  src/data/        successors.json (curated, each entry has a source URL), popular.json (top npm names)
  test/
/packages/cli/     graveward CLI (check, scan, hook)
/packages/mcp/     MCP server
/power/            Kiro Power (plugin.json, skills/, mcp.json, hook)
/web/              graveyard UI (Vite + React)
/eval/             cases.yaml (expected verdicts written BEFORE running), run.ts, results/
/docs/             architecture notes, screenshots
README.md JUDGES.md CLAIMS.md BENCHMARK.md KIRO.md LICENSE
```

Rules:

- `classify()` is a pure function of `(spec, facts, thresholds) → Verdict`. Fetching facts and deciding are separate modules.
- Every public function in core has a unit test; every parser and the classifier have property-based tests.
- No file over ~300 lines; split by responsibility.
