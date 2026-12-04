import { describe, it, expect } from 'vitest';
import { detect } from '../src/input/detect';
import { ACCEPTED_KINDS, KIND_LABEL, isDetectError } from '../src/input/types';
import { fetchGithubManifest, rawUrl, type FetchLike } from '../src/input/github-fetch';
import { runDig, type DigDeps } from '../src/dig/dig-controller';
import type { CheckResult, EngineRunner } from '../src/engine';
import { result } from './generators';

const respond = (status: number, body = ''): ReturnType<FetchLike> =>
  Promise.resolve({ ok: status >= 200 && status < 300, status, text: async () => body });

const PNPM = [
  "lockfileVersion: '9.0'",
  '',
  'packages:',
  '',
  '  lodash@4.17.21:',
  '    resolution: {integrity: sha512-abc}',
  '',
  "  '@babel/core@7.24.0':",
  '    resolution: {integrity: sha512-def}',
  '',
  'snapshots:',
  '',
  '  lodash@4.17.21: {}',
].join('\n');

const YARN_V1 = [
  '# yarn lockfile v1',
  '',
  '"@babel/core@^7.0.0":',
  '  version "7.24.0"',
  '',
  'lodash@^4.17.21:',
  '  version "4.17.21"',
].join('\n');

const YARN_BERRY = [
  '__metadata:',
  '  version: 6',
  '',
  '"lodash@npm:^4.17.21":',
  '  version: 4.17.21',
].join('\n');

describe('detect: pnpm-lock.yaml and yarn.lock', () => {
  it('recognises a pnpm-lock.yaml', () => {
    const r = detect(PNPM);
    expect(r).toMatchObject({ kind: 'pnpm-lock' });
    expect(r.message).toBe('Detected: pnpm-lock.yaml, 2 packages');
    if (!isDetectError(r))
      expect(r.specs.map((s) => s.rawSpec)).toEqual(['lodash@4.17.21', '@babel/core@7.24.0']);
  });

  it('recognises a yarn.lock v1 and a berry yarn.lock', () => {
    const v1 = detect(YARN_V1);
    expect(v1).toMatchObject({ kind: 'yarn-lock' });
    expect(v1.message).toBe('Detected: yarn.lock, 2 packages');
    const berry = detect(YARN_BERRY);
    expect(berry).toMatchObject({ kind: 'yarn-lock' });
    expect(berry.message).toBe('Detected: yarn.lock, 1 package');
  });

  it('reads a lockfile pasted inside a code fence', () => {
    expect(detect('```yaml\n' + PNPM + '\n```')).toMatchObject({ kind: 'pnpm-lock' });
  });

  it('says so when a recognised lockfile lists nothing to check', () => {
    const empty = detect("lockfileVersion: '9.0'\npackages:\n");
    expect(isDetectError(empty)).toBe(true);
    expect(empty.message).toMatch(/pnpm-lock\.yaml lists no packages/);
    const yarn = detect('# yarn lockfile v1\n');
    expect(isDetectError(yarn)).toBe(true);
    expect(yarn.message).toMatch(/yarn\.lock lists no packages/);
  });

  it('lists both new kinds, with labels, in the accepted-kinds error', () => {
    expect(ACCEPTED_KINDS).toHaveLength(5);
    expect(KIND_LABEL['pnpm-lock']).toMatch(/pnpm-lock\.yaml/);
    expect(KIND_LABEL['yarn-lock']).toMatch(/yarn\.lock/);
    const err = detect('hello world!');
    expect(isDetectError(err)).toBe(true);
    expect(err.message).toMatch(/pnpm-lock\.yaml.*yarn\.lock/);
  });
});

describe('github fetch chain with pnpm and yarn', () => {
  const only =
    (...present: string[]): FetchLike =>
    (u) => {
      const file = ['package-lock.json', 'pnpm-lock.yaml', 'yarn.lock', 'package.json'].find((f) =>
        u.endsWith(`/${f}`)
      );
      if (!file || !present.includes(file)) return respond(404);
      return respond(200, file === 'pnpm-lock.yaml' ? PNPM : file === 'yarn.lock' ? YARN_V1 : '{}');
    };

  it('tries package-lock.json, pnpm-lock.yaml, yarn.lock, package.json in that order', async () => {
    const urls: string[] = [];
    await fetchGithubManifest('o', 'r', (u) => (urls.push(u), respond(404)));
    expect(urls).toEqual(
      ['package-lock.json', 'pnpm-lock.yaml', 'yarn.lock', 'package.json'].map((f) =>
        rawUrl('o', 'r', f)
      )
    );
  });

  it('prefers package-lock.json over every other file', async () => {
    const r = await fetchGithubManifest(
      'o',
      'r',
      only('package-lock.json', 'pnpm-lock.yaml', 'yarn.lock', 'package.json')
    );
    expect(r).toMatchObject({ ok: true, file: 'package-lock.json' });
  });

  it('falls back to pnpm-lock.yaml, then yarn.lock, then package.json', async () => {
    expect(
      await fetchGithubManifest('o', 'r', only('pnpm-lock.yaml', 'yarn.lock', 'package.json'))
    ).toMatchObject({ ok: true, file: 'pnpm-lock.yaml' });
    expect(await fetchGithubManifest('o', 'r', only('yarn.lock', 'package.json'))).toMatchObject({
      ok: true,
      file: 'yarn.lock',
    });
    expect(await fetchGithubManifest('o', 'r', only('package.json'))).toMatchObject({
      ok: true,
      file: 'package.json',
    });
  });

  it('skips a 200 whose body is not the lockfile it claims to be', async () => {
    const r = await fetchGithubManifest('o', 'r', (u) =>
      u.endsWith('/package-lock.json') ? respond(404) : respond(200, '<html>not a lockfile</html>')
    );
    expect(r).toMatchObject({ ok: true, file: 'package.json' });
  });

  it('names every file it looked for when none exists', async () => {
    const r = await fetchGithubManifest('o', 'r', () => respond(404));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.message).toMatch(/pnpm-lock\.yaml.*yarn\.lock/);
  });
});

describe('runDig with a pasted pnpm-lock.yaml or yarn.lock', () => {
  const engine: EngineRunner = async ({ specs, onProgress }) => {
    const out: CheckResult[] = specs.map((s) => result('ALIVE', s.name));
    onProgress(out.length, specs.length);
    return out;
  };
  const deps: DigDeps = { engine, fetch: () => respond(404) };
  const noop = { onStart: () => {}, onProgress: () => {} };

  it('checks every package in the lockfile', async () => {
    for (const text of [PNPM, YARN_V1, YARN_BERRY]) {
      const out = await runDig(text, deps, noop, new AbortController().signal);
      expect(out.results.length).toBeGreaterThan(0);
    }
  });

  it('digs a GitHub repo whose only lockfile is pnpm-lock.yaml', async () => {
    const fetch: FetchLike = (u) =>
      u.endsWith('/pnpm-lock.yaml') ? respond(200, PNPM) : respond(404);
    const out = await runDig(
      'github.com/o/r',
      { engine, fetch },
      noop,
      new AbortController().signal
    );
    expect(out.results.map((r) => r.spec.name).sort()).toEqual(['@babel/core', 'lodash']);
  });
});
