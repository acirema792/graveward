/**
 * Same contract as packages/cli/src/data-source.ts: live HTTP unless GRAVEWARD_FIXTURE_MAP names
 * a JSON fixture map. Kept separate so the MCP package does not depend on the CLI package.
 */

import { readFileSync } from 'node:fs';
import { DataSource, FixtureDataSource, LiveHttpDataSource } from 'graveward-core';

export function createDataSource(env: NodeJS.ProcessEnv): DataSource {
  const mapPath = env.GRAVEWARD_FIXTURE_MAP;
  if (!mapPath) {
    return new LiveHttpDataSource();
  }

  const map = JSON.parse(readFileSync(mapPath, 'utf8')) as Record<string, unknown>;
  const dataSource = new FixtureDataSource();
  for (const [key, body] of Object.entries(map)) {
    if (!key.startsWith('_')) {
      dataSource.registerFixture(key, body);
    }
  }
  return dataSource;
}
