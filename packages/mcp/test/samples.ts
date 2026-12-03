/**
 * Hand-written sample responses for the MCP tests, served through FixtureDataSource.
 * These are labelled samples, not recorded live responses.
 */

import { FixtureDataSource } from 'graveward-core';

const REGISTRY = 'https://registry.npmjs.org';
const DOWNLOADS = 'https://api.npmjs.org/downloads/point/last-week';

export const requestDoc = {
  name: 'request',
  'dist-tags': { latest: '2.88.2' },
  time: { '2.88.2': '2020-02-11T00:00:00.000Z' },
  versions: {
    '2.88.2': {
      version: '2.88.2',
      deprecated: 'request has been deprecated, see https://github.com/request/request/issues/3142',
    },
  },
};

export const oldLibDoc = {
  name: 'old-lib',
  'dist-tags': { latest: '1.0.0' },
  time: { '1.0.0': '2019-01-01T00:00:00.000Z' },
  versions: {
    '1.0.0': { version: '1.0.0', deprecated: 'This package is deprecated. Use new-lib instead.' },
  },
};

export function aliveDoc(name: string) {
  const published = new Date().toISOString();
  return {
    name,
    'dist-tags': { latest: '1.2.0' },
    time: { '1.2.0': published },
    versions: { '1.2.0': { version: '1.2.0' } },
  };
}

/** Sample source: nodemailer-pro is 404 (PHANTOM); request is deprecated (DECEASED); alive-lib is maintained. */
export function sampleSource(): FixtureDataSource {
  const ds = new FixtureDataSource();

  ds.registerFixture(`${REGISTRY}/nodemailer-pro`, 'NOT_FOUND');
  ds.registerFixture(`${REGISTRY}/request`, requestDoc);
  ds.registerFixture(`${DOWNLOADS}/request`, { downloads: 1000000 });
  ds.registerFixture('osv-batch-1-request', { results: [{}] });

  ds.registerFixture(`${REGISTRY}/alive-lib`, aliveDoc('alive-lib'));
  ds.registerFixture(`${DOWNLOADS}/alive-lib`, { downloads: 5000 });
  ds.registerFixture('osv-batch-1-alive-lib', { results: [{}] });

  ds.registerFixture(`${REGISTRY}/old-lib`, oldLibDoc);
  ds.registerFixture(`${DOWNLOADS}/old-lib`, { downloads: 800 });
  ds.registerFixture('osv-batch-1-old-lib', { results: [{}] });

  return ds;
}
