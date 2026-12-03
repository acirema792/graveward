/**
 * Build a FixtureDataSource from the HTTP bodies recorded by scripts/record-fixtures.js.
 * A recorded "NOT_FOUND" body is replayed the way live HTTP behaves: the registry answers
 * 'NOT_FOUND'; downloads/scorecard have no fixture, so they come back as a source error (HTTP 404).
 */
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FixtureDataSource } from '../src/sources/fixture.js';
import { extractRepoUrl } from '../src/facts.js';

const DIR = join(dirname(fileURLToPath(import.meta.url)), 'fixtures');

const unsafe = (file: string) => file.replace('__', '/');
const encode = (name: string) => (name.startsWith('@') ? name.replace('/', '%2F') : name);

export function recordedDataSource(): FixtureDataSource {
  const ds = new FixtureDataSource();
  for (const file of readdirSync(DIR)) {
    if (!file.endsWith('.json')) continue;
    const body = JSON.parse(readFileSync(join(DIR, file), 'utf8'));
    const base = file.slice(0, -'.json'.length);
    let m: RegExpMatchArray | null;
    if ((m = base.match(/^npm-registry-(.+)$/))) {
      const name = unsafe(m[1]);
      ds.registerFixture(`https://registry.npmjs.org/${encode(name)}`, body);
      const repo = body === 'NOT_FOUND' ? undefined : extractRepoUrl(body);
      if (repo) {
        const key = repo
          .replace(/^https?:\/\//, '')
          .split('/')
          .join('%2F');
        const scorecard = join(DIR, `deps-dev-project-${m[1]}.json`);
        try {
          const card = JSON.parse(readFileSync(scorecard, 'utf8'));
          if (card !== 'NOT_FOUND')
            ds.registerFixture(`https://api.deps.dev/v3/projects/${key}`, card);
        } catch {
          // no scorecard recorded for this package
        }
      }
    } else if ((m = base.match(/^npm-downloads-(.+)$/))) {
      if (body !== 'NOT_FOUND') {
        ds.registerFixture(
          `https://api.npmjs.org/downloads/point/last-week/${encode(unsafe(m[1]))}`,
          body
        );
      }
    } else if ((m = base.match(/^osv-batch-1-(.+@.+)$/))) {
      ds.registerFixture(`osv-batch-1-${unsafe(m[1])}`, body);
    } else if ((m = base.match(/^osv-vuln-(.+)$/))) {
      ds.registerFixture(`https://api.osv.dev/v1/vulns/${m[1]}`, body);
    }
  }
  return ds;
}
