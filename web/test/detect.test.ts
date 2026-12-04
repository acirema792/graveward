import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { detect } from '../src/input/detect';
import { stripFences } from '../src/input/strip-fences';
import { isDetectError, ACCEPTED_KINDS } from '../src/input/types';

const lock = (v: number, names: string[]) =>
  JSON.stringify(
    v === 1
      ? {
          lockfileVersion: 1,
          dependencies: Object.fromEntries(names.map((n) => [n, { version: '1.0.0' }])),
        }
      : {
          lockfileVersion: v,
          packages: {
            '': { name: 'root' },
            ...Object.fromEntries(
              names.map((n) => [`node_modules/${n}`, { name: n, version: '1.0.0' }])
            ),
          },
        }
  );

describe('detect: the five kinds', () => {
  it('package.json', () => {
    const r = detect('{"dependencies":{"lodash":"^4.0.0"},"devDependencies":{"vitest":"1.0.0"}}');
    expect(r).toMatchObject({ kind: 'package-json' });
    expect(r.message).toBe('Detected: package.json, 2 dependencies');
  });
  it('package-lock.json with its version and count', () => {
    const r = detect(lock(3, ['a', 'b', 'c']));
    expect(r).toMatchObject({ kind: 'package-lock', lockfileVersion: 3 });
    expect(r.message).toBe('Detected: package-lock.json v3, 3 packages');
  });
  it('install command, reporting skipped tokens', () => {
    const r = detect('npm install lodash ./local-dir --save-dev axios@1.6.0');
    expect(r).toMatchObject({ kind: 'install-command' });
    expect((r as { specs: unknown[] }).specs).toHaveLength(2);
    expect(r.message).toMatch(/parsed 2 packages, skipped 1 \(local-path\)/);
  });
  it('spec list', () => {
    const r = detect('lodash\nexpress@4.16.0\n@ctrl/tinycolor@4.1.1');
    expect(r).toMatchObject({ kind: 'spec-list' });
    expect((r as { specs: unknown[] }).specs).toHaveLength(3);
  });
  it.each([
    'https://github.com/acirema792/graveward',
    'github.com/acirema792/graveward.git',
    'acirema792/graveward',
    'https://github.com/a/b/tree/main/x',
  ])('github url %s', (url) => {
    const r = detect(url);
    expect(r.message).toMatch(/GitHub repository/);
    expect(r).toMatchObject({ kind: 'github-url' });
  });
  it('strips markdown fences and whitespace', () => {
    expect(detect('  ```bash\nnpm i zod\n```  ')).toMatchObject({ kind: 'install-command' });
  });
  it('reports helpful errors listing every accepted kind', () => {
    for (const bad of [
      '',
      '   ',
      'hello world!',
      '{"name":"x"}',
      '{"lockfileVersion":9}',
      'npm install ./only-a-path',
    ]) {
      const r = detect(bad);
      expect(isDetectError(r)).toBe(true);
      if (isDetectError(r)) expect(r.acceptedKinds).toEqual(ACCEPTED_KINDS);
    }
  });
});

describe('Feature: graveward-web, Property 1: Detection is total and functional', () => {
  const jsonish = fc.object().map((o) => JSON.stringify(o));
  const command = fc
    .array(fc.stringMatching(/^[a-z@/.0-9^~-]{1,12}$/), { maxLength: 5 })
    .map((a) => `npm install ${a.join(' ')}`);
  const url = fc
    .tuple(fc.stringMatching(/^[a-z0-9-]{1,8}$/), fc.stringMatching(/^[a-z0-9-]{1,8}$/))
    .map(([o, r]) => `https://github.com/${o}/${r}`);
  const any = fc.oneof(
    fc.fullUnicodeString(),
    fc.string({ maxLength: 2000 }),
    jsonish,
    url,
    command
  );

  it('returns exactly one of DetectedInput or DetectError and never throws', () => {
    fc.assert(
      fc.property(any, (s) => {
        const r = detect(stripFences(s));
        const err = isDetectError(r);
        expect(err !== 'kind' in r).toBe(true);
        if (!err) {
          expect(r.message.length).toBeGreaterThan(0);
          if (r.kind !== 'github-url') expect(r.specs.length).toBeGreaterThanOrEqual(1);
        } else {
          expect(r.acceptedKinds.length).toBe(7);
        }
      }),
      { numRuns: 300 }
    );
  });
});

describe('Feature: graveward-web, Property 2: Fence stripping preserves detection', () => {
  it('fences and whitespace do not change the result', () => {
    const fence = fc.integer({ min: 2, max: 4 }).map((n) => '`'.repeat(n));
    const ws = fc.stringMatching(/^[ \t\n]{0,4}$/);
    const input = fc.oneof(
      fc.string({ maxLength: 200 }),
      fc.constantFrom('npm i zod', '{"dependencies":{"a":"1"}}', 'lodash\naxios')
    );
    fc.assert(
      fc.property(input, fence, ws, ws, (s, f, a, b) => {
        // The body may not itself contain the fence, or the fence is no longer a wrapper.
        fc.pre(!s.includes('`'));
        const wrapped = `${a}${f}\n${s}\n${f}${b}`;
        expect(detect(wrapped)).toEqual(detect(s));
        expect(detect(`${a}${s}${b}`)).toEqual(detect(s));
      }),
      { numRuns: 200 }
    );
  });
});

describe('Feature: graveward-web, Property 3: Lockfile version reported correctly', () => {
  it('names the exact lockfile version and package count', () => {
    const names = fc.uniqueArray(fc.stringMatching(/^[a-z][a-z0-9]{0,9}$/), {
      minLength: 1,
      maxLength: 50,
    });
    fc.assert(
      fc.property(fc.constantFrom(1, 2, 3), names, (v, ns) => {
        const r = detect(lock(v, ns));
        expect(r).toMatchObject({ kind: 'package-lock', lockfileVersion: v });
        expect(r.message).toContain(`v${v}`);
        expect(r.message).toContain(`${ns.length} package`);
      }),
      { numRuns: 150 }
    );
  });
});
