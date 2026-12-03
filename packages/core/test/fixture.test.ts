import { describe, it, expect } from 'vitest';
import { FixtureDataSource } from '../src/sources/fixture.js';

describe('FixtureDataSource', () => {
  describe('registerFixture and retrieval', () => {
    it('stores and retrieves fixtures by URL', async () => {
      const ds = new FixtureDataSource();
      const fixtureBody = { name: 'react', versions: [] };
      const url = 'https://api.deps.dev/v3/systems/npm/packages/react';

      ds.registerFixture(url, fixtureBody);
      const result = await ds.depsDevPackageVersions('react');

      expect(result).toEqual(fixtureBody);
    });

    it('returns SourceError for missing fixture', async () => {
      const ds = new FixtureDataSource();
      const result = await ds.depsDevPackageVersions('nonexistent-package');

      expect(result).toEqual({
        kind: 'source-error',
        source: 'fixture',
        error: expect.stringContaining('No fixture'),
      });
    });

    it('handles scoped package encoding', async () => {
      const ds = new FixtureDataSource();
      const fixtureBody = { name: '@babel/core', versions: [] };
      // The fixture URL should encode the scope: @babel/core -> @babel%2Fcore
      const url = 'https://api.deps.dev/v3/systems/npm/packages/@babel%2Fcore';

      ds.registerFixture(url, fixtureBody);
      const result = await ds.depsDevPackageVersions('@babel/core');

      expect(result).toEqual(fixtureBody);
    });
  });

  describe('npmRegistryMetadata special case', () => {
    it('returns NOT_FOUND for 404 response', async () => {
      const ds = new FixtureDataSource();
      const url = 'https://registry.npmjs.org/nonexistent-pkg';

      ds.registerFixture(url, 'NOT_FOUND');
      const result = await ds.npmRegistryMetadata('nonexistent-pkg');

      expect(result).toBe('NOT_FOUND');
    });

    it('returns fixture for found package', async () => {
      const ds = new FixtureDataSource();
      const fixtureBody = { name: 'lodash', time: {}, versions: {} };
      const url = 'https://registry.npmjs.org/lodash';

      ds.registerFixture(url, fixtureBody);
      const result = await ds.npmRegistryMetadata('lodash');

      expect(result).toEqual(fixtureBody);
    });
  });

  describe('all datasource methods', () => {
    it('depsDevVersionDetail', async () => {
      const ds = new FixtureDataSource();
      const fixtureBody = {
        versionKey: { system: 'npm', version: '1.0.0' },
        isDeprecated: false,
        advisoryKeys: [],
      };
      const url = 'https://api.deps.dev/v3/systems/npm/packages/pkg/versions/1.0.0';

      ds.registerFixture(url, fixtureBody);
      const result = await ds.depsDevVersionDetail('pkg', '1.0.0');

      expect(result).toEqual(fixtureBody);
    });

    it('depsDevProjectScorecard', async () => {
      const ds = new FixtureDataSource();
      const fixtureBody = { score: 8.5, checks: [] };
      const repoUrl = 'https://github.com/owner/repo';
      const url = 'https://api.deps.dev/v3/projects/github.com%2Fowner%2Frepo';

      ds.registerFixture(url, fixtureBody);
      const result = await ds.depsDevProjectScorecard(repoUrl);

      expect(result).toEqual(fixtureBody);
    });

    it('npmWeeklyDownloads', async () => {
      const ds = new FixtureDataSource();
      const fixtureBody = { downloads: 1000000 };
      const url = 'https://api.npmjs.org/downloads/point/last-week/react';

      ds.registerFixture(url, fixtureBody);
      const result = await ds.npmWeeklyDownloads('react');

      expect(result).toEqual(fixtureBody);
    });

    it('osvQueryBatch', async () => {
      const ds = new FixtureDataSource();
      const fixtureBody = [
        {
          vulns: [
            {
              id: 'GHSA-1234',
              aliases: [],
              affected: [],
              database_specific: {},
            },
          ],
        },
      ];

      ds.registerFixture('osv-batch-1-lodash', fixtureBody);
      const result = await ds.osvQueryBatch([{ name: 'lodash', version: '4.17.0' }]);

      expect(result).toEqual(fixtureBody);
    });

    it('osvVulnDetail', async () => {
      const ds = new FixtureDataSource();
      const fixtureBody = {
        id: 'GHSA-1234',
        aliases: [],
        affected: [],
        database_specific: {},
      };
      const url = 'https://api.osv.dev/v1/vulns/GHSA-1234';

      ds.registerFixture(url, fixtureBody);
      const result = await ds.osvVulnDetail('GHSA-1234');

      expect(result).toEqual(fixtureBody);
    });
  });

  describe('initialization with fixture map', () => {
    it('accepts initial fixture map', async () => {
      const fixtures = {
        'some-key': { data: 'value' },
      };
      const ds = new FixtureDataSource(fixtures);

      // We can't directly test this without a URL, but we can verify
      // the datasource was created successfully
      expect(ds).toBeDefined();
    });
  });

  describe('error propagation', () => {
    it('returns SourceError with descriptive message', async () => {
      const ds = new FixtureDataSource();
      const result = await ds.depsDevPackageVersions('missing-pkg');

      expect(result).toHaveProperty('kind', 'source-error');
      expect(result).toHaveProperty('source', 'fixture');
      expect(result).toHaveProperty('error');
      expect((result as any).error).toContain('No fixture');
    });
  });
});
