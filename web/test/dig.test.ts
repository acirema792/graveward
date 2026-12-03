import { describe, it, expect, vi } from 'vitest';
import fc from 'fast-check';
import { runDig, dedupeSpecs, DigRefused, type DigDeps } from '../src/dig/dig-controller';
import { fetchGithubManifest, rawUrl, type FetchLike } from '../src/input/github-fetch';
import type { CheckResult, EngineRunner } from '../src/engine';
import { result } from './generators';

const respond = (status: number, body = ''): ReturnType<FetchLike> =>
  Promise.resolve({ ok: status >= 200 && status < 300, status, text: async () => body });

const okEngine: EngineRunner = async ({ specs, onProgress }) => {
  const out: CheckResult[] = [];
  for (const s of specs) {
    out.push(result('ALIVE', s.name));
    onProgress(out.length, specs.length);
  }
  return out;
};

const deps = (over: Partial<DigDeps> = {}): DigDeps => ({
  engine: okEngine,
  fetch: () => respond(404),
  ...over,
});
const cb = () => ({ onStart: vi.fn(), onProgress: vi.fn() });

describe('github fetch chain (Req 1.4, 1.5)', () => {
  it('uses package-lock.json when it exists', async () => {
    const urls: string[] = [];
    const r = await fetchGithubManifest(
      'o',
      'r',
      (u) => (urls.push(u), respond(200, '{"lockfileVersion":3}'))
    );
    expect(r).toMatchObject({ ok: true, file: 'package-lock.json' });
    expect(urls).toEqual([rawUrl('o', 'r', 'package-lock.json')]);
    expect(urls[0]).toBe('https://raw.githubusercontent.com/o/r/HEAD/package-lock.json');
  });
  it('falls back to package.json on a 404', async () => {
    const r = await fetchGithubManifest('o', 'r', (u) =>
      u.endsWith('package-lock.json') ? respond(404) : respond(200, '{}')
    );
    expect(r).toMatchObject({ ok: true, file: 'package.json' });
  });
  it('falls back when the first fetch throws', async () => {
    const r = await fetchGithubManifest('o', 'r', (u) =>
      u.endsWith('package-lock.json') ? Promise.reject(new Error('net')) : respond(200, '{}')
    );
    expect(r).toMatchObject({ ok: true, file: 'package.json' });
  });
  it('names the repo when neither exists', async () => {
    const r = await fetchGithubManifest('owner', 'repo', () => respond(404));
    expect(r.ok).toBe(false);
    if (!r.ok)
      expect(r.message).toMatch(
        /Neither package-lock.json nor package.json exists on the default branch of owner\/repo/
      );
  });
});

describe('runDig', () => {
  it('runs detect → parse → engine and reports real progress', async () => {
    const c = cb();
    const out = await runDig('npm i a b b@1', deps(), c, new AbortController().signal);
    expect(out.results).toHaveLength(3);
    expect(c.onStart).toHaveBeenCalledWith(3);
    expect(c.onProgress.mock.calls.map((x) => x[0])).toEqual([1, 2, 3]);
  });

  it('does not start a Dig for undetectable input', async () => {
    const engine = vi.fn(okEngine);
    await expect(
      runDig('hello world!', deps({ engine }), cb(), new AbortController().signal)
    ).rejects.toBeInstanceOf(DigRefused);
    expect(engine).not.toHaveBeenCalled();
  });

  it('github-url: both files missing means no Dig', async () => {
    const engine = vi.fn(okEngine);
    const err = await runDig(
      'https://github.com/o/r',
      deps({ engine }),
      cb(),
      new AbortController().signal
    ).catch((e) => e);
    expect(err).toBeInstanceOf(DigRefused);
    expect(err.message).toMatch(/o\/r/);
    expect(engine).not.toHaveBeenCalled();
  });

  it('github-url: lockfile is parsed and its dependency tree built', async () => {
    const lock = JSON.stringify({
      lockfileVersion: 3,
      packages: {
        '': { dependencies: { a: '1' } },
        'node_modules/a': { version: '1.0.0', dependencies: { b: '1' } },
        'node_modules/b': { version: '1.0.0' },
      },
    });
    const out = await runDig(
      'o/r',
      deps({ fetch: () => respond(200, lock) }),
      cb(),
      new AbortController().signal
    );
    expect(out.results).toHaveLength(2);
    expect(out.depTree?.['b@1.0.0']).toMatchObject({ depth: 1, path: ['a', 'b'] });
  });

  it('cancel aborts the signal, returns at once even mid-request, and discards partials', async () => {
    let seenSignal: AbortSignal | undefined;
    const hanging: EngineRunner = ({ signal }) => {
      seenSignal = signal;
      return new Promise(() => {}); // never settles: a request stuck on the network
    };
    const ctl = new AbortController();
    const started = Date.now();
    const p = runDig('npm i a b c', deps({ engine: hanging }), cb(), ctl.signal);
    await new Promise((r) => setTimeout(r, 10));
    ctl.abort();
    await expect(p).rejects.toMatchObject({ name: 'AbortError' });
    expect(Date.now() - started).toBeLessThan(1000);
    expect(seenSignal?.aborted).toBe(true);
  });
});

describe('dedupeSpecs', () => {
  it('keeps the first of each name@range', () => {
    fc.assert(
      fc.property(
        fc.array(fc.constantFrom('a@1', 'b@1', 'a@2', 'c'), { maxLength: 30 }),
        (raws) => {
          const specs = raws.map((rawSpec) => ({
            rawSpec,
            name: rawSpec.split('@')[0],
            source: 'command' as const,
          }));
          const out = dedupeSpecs(specs);
          expect(out.map((s) => s.rawSpec)).toEqual([...new Set(raws)]);
        }
      )
    );
  });
});
