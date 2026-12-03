import { describe, it, expect } from 'vitest';
import { check } from '../src/engine.js';
import { DataSource } from '../src/sources/datasource.js';
import { isChangelingCandidate } from '../src/rules/changeling.js';
import { loadPopularPackages } from '../src/data/loader.js';
import { recordedDataSource } from './recorded.js';

/** Record every npmWeeklyDownloads call; optionally make the call fail like a CORS-blocked 429. */
function watched(ds: DataSource, failDownloads = false) {
  const downloadCalls: string[] = [];
  const proxy = new Proxy(ds, {
    get(target, prop, receiver) {
      if (prop === 'npmWeeklyDownloads') {
        return async (name: string) => {
          downloadCalls.push(name);
          return failDownloads
            ? { kind: 'source-error', source: 'npm-downloads', error: 'Failed to fetch' }
            : target.npmWeeklyDownloads(name);
        };
      }
      const value = Reflect.get(target, prop, receiver);
      return typeof value === 'function' ? value.bind(target) : value;
    },
  });
  return { ds: proxy, downloadCalls };
}

/** Replace the registry packument (and optionally downloads) for one name; everything else is recorded. */
function stub(ds: DataSource, name: string, doc: object, downloads?: number): DataSource {
  return new Proxy(ds, {
    get(target, prop, receiver) {
      if (prop === 'npmRegistryMetadata') {
        return async (n: string) => (n === name ? doc : target.npmRegistryMetadata(n));
      }
      if (prop === 'npmWeeklyDownloads' && downloads !== undefined) {
        return async (n: string) => (n === name ? { downloads } : target.npmWeeklyDownloads(n));
      }
      const value = Reflect.get(target, prop, receiver);
      return typeof value === 'function' ? value.bind(target) : value;
    },
  });
}

const packument = (name: string, deprecated?: string) => ({
  name,
  'dist-tags': { latest: '1.0.0' },
  time: { created: '2026-11-01T00:00:00.000Z', '1.0.0': '2026-11-01T00:00:00.000Z' },
  versions: { '1.0.0': { version: '1.0.0', ...(deprecated && { deprecated }) } },
});

describe('weekly downloads are requested only for changeling candidates', () => {
  const ds = recordedDataSource();

  it('makes zero downloads requests for ms, react and chalk@5.6.2', async () => {
    const w = watched(ds);
    await check(['ms', 'react', 'chalk@5.6.2'], w.ds);
    expect(w.downloadCalls).toEqual([]);
  });

  it('a downloads error for a non-candidate leaves its verdict unchanged', async () => {
    const specs = ['ms', 'react', 'chalk@5.6.1'];
    const baseline = await check(specs, watched(ds).ds);
    const failing = await check(specs, watched(ds, true).ds);
    expect(failing.map((r) => r.verdict)).toEqual(baseline.map((r) => r.verdict));
    expect(failing.map((r) => r.verdict)).not.toContain('UNKNOWN');
    for (const r of failing) {
      expect(r.evidence.map((e) => e.detail).join('\n')).not.toContain('Failed to fetch');
    }
  });

  it('loadsh and expres are still CHANGELING (and do request downloads)', async () => {
    const w = watched(stub(ds, 'expres', packument('expres'), 12));
    const results = await check(['loadsh', 'expres'], w.ds);
    expect(results.map((r) => r.verdict)).toEqual(['CHANGELING', 'CHANGELING']);
    expect(results.map((r) => r.successor?.value)).toEqual(['lodash', 'express']);
    expect(w.downloadCalls.sort()).toEqual(['expres', 'loadsh']);
  });

  it('a candidate whose downloads are unavailable is CHANGELING (WARN) naming the popular package', async () => {
    const [r] = await check(['loadsh'], watched(stub(ds, 'loadsh', packument('loadsh')), true).ds);
    expect(r.verdict).toBe('CHANGELING');
    expect(r.action).toBe('WARN');
    expect(r.evidence.map((e) => e.detail)).toEqual([
      '1–2 edits from lodash; download count unavailable (Failed to fetch)',
    ]);
    expect(r.successor?.value).toBe('lodash');
  });
});

describe('candidate with unavailable downloads and a typosquat deprecation', () => {
  it('stays CHANGELING on the deprecation text', async () => {
    const doc = packument('loadsh', 'typosquat of lodash');
    const [r] = await check(
      ['loadsh'],
      watched(stub(recordedDataSource(), 'loadsh', doc), true).ds
    );
    expect(r.verdict).toBe('CHANGELING');
    expect(r.action).toBe('BLOCK');
  });
});

describe('isChangelingCandidate', () => {
  it('flags look-alikes of popular names and nothing else', async () => {
    const popular = await loadPopularPackages();
    expect(isChangelingCandidate('loadsh', popular)).toBe(true);
    expect(isChangelingCandidate('expres', popular)).toBe(true);
    for (const name of ['react', 'chalk', 'ms', '@babel/core']) {
      expect(isChangelingCandidate(name, popular)).toBe(false);
    }
    expect(isChangelingCandidate('loadsh', [])).toBe(false);
  });
});
