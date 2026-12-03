# Graveward web graveyard

Static Vite + React 18 site. It runs the Graveward engine (`packages/core`) in the browser against the
public deps.dev, npm registry, npm downloads and OSV APIs. No backend.

```sh
npm run build -w graveward-core   # the web app imports the engine's built output
npm run dev -w web                # http://localhost:5173/graveward/
npm run build -w web              # type-check + static build into web/dist (base path /graveward/)
npm test -w web
npm run record -w web             # re-record web/public/recorded/*.json with the built CLI (needs network)
```

- `src/engine.ts` is the only file that imports from the engine.
- Samples live in `web/samples/`; recorded runs in `web/public/recorded/` carry their recording date.
- Deployed by `.github/workflows/pages.yml`.
