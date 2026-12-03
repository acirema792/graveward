/**
 * Picks the DataSource for this process.
 * Live HTTP by default. Set GRAVEWARD_FIXTURE_MAP to a JSON file to answer from recorded bodies
 * instead: keys are URLs (hashed by FixtureDataSource) or fixture keys such as
 * `osv-batch-1-<name>`. Keys starting with `_` are comments. Used by tests and offline demos.
 */

import { readFileSync } from 'node:fs';
import { DataSource, FixtureDataSource, LiveHttpDataSource } from 'graveward-core';

export const FIXTURE_MAP_ENV = 'GRAVEWARD_FIXTURE_MAP';

export function createDataSource(env: NodeJS.ProcessEnv = process.env): DataSource {
  const mapPath = env[FIXTURE_MAP_ENV];
  if (!mapPath) {
    return new LiveHttpDataSource();
  }

  // Fixture maps are recorded JSON; the shape is checked by FixtureDataSource when it is read.
  const map = JSON.parse(readFileSync(mapPath, 'utf8')) as Record<string, unknown>;
  const dataSource = new FixtureDataSource();
  for (const [key, body] of Object.entries(map)) {
    if (!key.startsWith('_')) {
      dataSource.registerFixture(key, body);
    }
  }
  return dataSource;
}
