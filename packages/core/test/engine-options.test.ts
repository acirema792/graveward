import { describe, it, expect } from 'vitest';
import { check, FixtureDataSource, LiveHttpDataSource } from '../src/index.js';

describe('check options', () => {
  it('reports one progress event per completed spec, in order, with concurrency', async () => {
    const events: Array<[number, number]> = [];
    const ds = new FixtureDataSource();
    const results = await check(['a', 'b@1', '!!bad!!', 'c'], ds, {
      concurrency: 3,
      onProgress: (done, total) => events.push([done, total]),
    });
    expect(results.map((r) => r.spec.rawSpec)).toEqual(['a', 'b@1', '!!bad!!', 'c']);
    expect(events.map((e) => e[0])).toEqual([1, 2, 3]); // the invalid spec is not examined
    expect(events.every((e) => e[1] === 3)).toBe(true);
  });

  it('rejects when the signal is already aborted', async () => {
    const ctl = new AbortController();
    ctl.abort();
    await expect(
      check(['a'], new FixtureDataSource(), { signal: ctl.signal })
    ).rejects.toBeTruthy();
  });
});

describe('LiveHttpDataSource abort', () => {
  it('returns a source-error without retrying once aborted', async () => {
    const ctl = new AbortController();
    ctl.abort();
    const started = Date.now();
    const r = await new LiveHttpDataSource({ signal: ctl.signal }).npmWeeklyDownloads('ms');
    expect(r).toMatchObject({ kind: 'source-error' });
    expect(Date.now() - started).toBeLessThan(200);
  });
});

describe('checkSpecs', () => {
  it('classifies already-parsed specs and keeps their source and path', async () => {
    const { checkSpecs } = await import('../src/index.js');
    const spec = {
      rawSpec: 'a@1.0.0',
      name: 'a',
      range: '1.0.0',
      source: 'lockfile' as const,
      path: ['a'],
    };
    const [r] = await checkSpecs([spec], new FixtureDataSource());
    expect(r.spec).toEqual(spec);
  });
});
