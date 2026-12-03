---
inclusion: always
---

# Tech

- **Language:** TypeScript, `strict: true`, ES2022, ESM only. Node ≥ 20 (global `fetch`).
- **Monorepo:** npm workspaces. No other package manager.
- **Engine (`packages/core`):** pure TypeScript, runs unchanged in the browser and Node. No Node built-ins in core. All network access goes through an injected `DataSource` interface so tests run offline on recorded fixtures.
- **Data sources (all public, CORS-enabled, no key):**
  - deps.dev v3 — `GET https://api.deps.dev/v3/systems/npm/packages/{name}` (versions, publishedAt, isDefault), `.../versions/{version}` (isDeprecated, deprecatedReason, advisoryKeys, relatedProjects), `GET https://api.deps.dev/v3/projects/{github.com%2Fowner%2Frepo}` (scorecard incl. `Maintained` check).
  - npm registry — `GET https://registry.npmjs.org/{name}` for existence (404 ⇒ PHANTOM), `time.created`, `deprecated`, security holding packages (`0.0.1-security`).
  - npm downloads — `GET https://api.npmjs.org/downloads/point/last-week/{name}`.
  - OSV — `POST https://api.osv.dev/v1/querybatch`, `GET https://api.osv.dev/v1/vulns/{id}`.
  - Encode scoped names correctly (`@scope/name` → `@scope%2Fname`).
- **Resilience:** per-request timeout (8 s), 2 retries with backoff on 429/5xx, concurrency limit 8, in-memory cache keyed by URL. A failed source yields UNKNOWN with the error as evidence — never a crash, never a guess.
- **Semver:** the `semver` package for range resolution.
- **Tests:** Vitest + fast-check (property-based tests for parsers, the rule engine and the hook decision). Recorded HTTP fixtures in `packages/core/test/fixtures/`.
- **CLI:** `packages/cli`, bin `graveward`, zero heavy deps; output text, `--json`, `--markdown`.
- **MCP server:** `packages/mcp`, `@modelcontextprotocol/sdk`, stdio transport.
- **Web:** `web/`, Vite + React 18, plain CSS (custom properties), no UI kit, no CSS framework. Static build deployed to GitHub Pages under base path `/graveward/`.
- **Lint/format:** Prettier defaults. No `any` without a comment explaining why.
