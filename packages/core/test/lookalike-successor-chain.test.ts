import { describe, it, expect } from 'vitest';
import { check } from '../src/engine.js';
import { DataSource } from '../src/sources/datasource.js';
import { loadSuccessors } from '../src/data/loader.js';
import { recordedDataSource } from './recorded.js';

/** Serve one invented package (registry document and download count); everything else is recorded. */
function stub(name: string, latest: string, downloads: number): DataSource {
  const doc = {
    name,
    'dist-tags': { latest },
    time: { created: '2026-11-01T00:00:00.000Z', [latest]: '2026-11-01T00:00:00.000Z' },
    versions: { [latest]: { version: latest } },
  };
  return new Proxy(recordedDataSource(), {
    get(target, prop, receiver) {
      if (prop === 'npmRegistryMetadata') {
        return async (n: string) => (n === name ? doc : target.npmRegistryMetadata(n));
      }
      if (prop === 'npmWeeklyDownloads') {
        return async (n: string) => (n === name ? { downloads } : target.npmWeeklyDownloads(n));
      }
      const value = Reflect.get(target, prop, receiver);
      return typeof value === 'function' ? value.bind(target) : value;
    },
  });
}

describe('a look-alike of a package that is itself dead', () => {
  it('reqeust (CHANGELING of request) is sent to what request says to use', async () => {
    const curated = (await loadSuccessors()).get('request')!;
    const [r] = await check(['reqeust'], stub('reqeust', '1.0.0', 40));
    expect(r.verdict).toBe('CHANGELING');
    expect(r.successor?.value).toBe(`request — itself deprecated; use ${curated.value}`);
    expect(r.successor?.sourceUrl).toBe(curated.sourceUrl);
  });

  it('reqeust as an npm security holding package (CURSED) gets the same successor', async () => {
    const curated = (await loadSuccessors()).get('request')!;
    const [r] = await check(['reqeust'], stub('reqeust', '0.0.1-security', 40));
    expect(r.verdict).toBe('CURSED');
    expect(r.successor?.value).toBe(`request — itself deprecated; use ${curated.value}`);
  });

  it('a look-alike of a live package still names that package', async () => {
    const [r] = await check(['loadsh'], stub('loadsh', '1.0.0', 12));
    expect(r.verdict).toBe('CHANGELING');
    expect(r.successor?.value).toBe('lodash');
  });
});
