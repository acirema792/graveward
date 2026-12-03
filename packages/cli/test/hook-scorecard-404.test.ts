import { describe, it, expect, vi, afterEach } from 'vitest';
import { LiveHttpDataSource } from 'graveward-core';
import { decideHook } from '../src/hook.js';

const REPOS: Record<string, string> = {
  '@vitejs/release-scripts': 'vitejs/release-scripts',
  '@e18e/eslint-plugin': 'e18e/eslint-plugin',
  '@t3-oss/env-nextjs': 't3-oss/t3-env',
};

/** Registry knows the packages (published now), OSV is clean, deps.dev does not know the repos. */
function stubFetch() {
  const now = new Date().toISOString();
  return vi.fn(async (input: unknown) => {
    const url = String(input);
    const ok = (body: unknown) => ({ status: 200, json: async () => body });
    const name = url.startsWith('https://registry.npmjs.org/')
      ? decodeURIComponent(url.slice('https://registry.npmjs.org/'.length))
      : '';
    if (REPOS[name]) {
      return ok({
        name,
        'dist-tags': { latest: '1.0.0' },
        time: { created: now, '1.0.0': now },
        versions: { '1.0.0': { version: '1.0.0' } },
        repository: { url: `git+https://github.com/${REPOS[name]}.git` },
      });
    }
    if (url === 'https://api.osv.dev/v1/querybatch') return ok({ results: [{}] });
    return { status: 404, json: async () => ({}) };
  });
}

const realFetch = global.fetch;
afterEach(() => {
  global.fetch = realFetch;
});

const payload = JSON.stringify({
  hook_event_name: 'PreToolUse',
  tool_name: 'execute_bash',
  tool_input: { command: `npm i ${Object.keys(REPOS).join(' ')}` },
});
const noManifest = async () => undefined;

describe('R3-3: packages whose repo deps.dev does not know', () => {
  it('the hook prints nothing and allows the install', async () => {
    global.fetch = stubFetch() as never;
    const d = await decideHook(payload, () => new LiveHttpDataSource(), {
      readManifest: noManifest,
      env: {},
    });
    expect(d).toMatchObject({ exitCode: 0, stdout: '', stderr: '' });
  });

  it('GRAVEWARD_FAIL_CLOSED=1 does not block them', async () => {
    global.fetch = stubFetch() as never;
    const d = await decideHook(payload, () => new LiveHttpDataSource(), {
      readManifest: noManifest,
      env: { GRAVEWARD_FAIL_CLOSED: '1' },
    });
    expect(d).toMatchObject({ exitCode: 0, stdout: '', stderr: '' });
  });
});
