import { describe, it, expect, beforeAll } from 'vitest';
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';

// These tests run the committed bundle, the same file a Kiro hook runs. Rebuild it with
// `npm run bundle` after changing packages/cli or packages/core.
const ROOT = fileURLToPath(new URL('../../../', import.meta.url));
const BIN = `${ROOT}bin/graveward.mjs`;
const FIXTURES = fileURLToPath(new URL('./fixtures/', import.meta.url));
const SAMPLE_MAP = `${FIXTURES}sample-nodemailer-pro.json`;
const KIRO_PAYLOAD = `${FIXTURES}kiro-payload-npm-install-nodemailer-pro.json`;
const NO_NETWORK = pathToFileURL(fileURLToPath(new URL('./no-network.mjs', import.meta.url)));

function runHook(input: string, env: NodeJS.ProcessEnv, extraArgs: string[] = []) {
  return spawnSync(process.execPath, [...extraArgs, BIN, 'hook'], {
    input,
    env,
    encoding: 'utf8',
    timeout: 30_000,
  });
}

describe('graveward hook (bundled CLI, as Kiro runs it)', () => {
  beforeAll(() => {
    expect(existsSync(BIN), 'bin/graveward.mjs is missing; run `npm run bundle`').toBe(true);
  });

  it('blocks `npm install nodemailer-pro` from a captured Kiro payload (fixture)', () => {
    const result = runHook(readFileSync(KIRO_PAYLOAD, 'utf8'), {
      ...process.env,
      GRAVEWARD_FIXTURE_MAP: SAMPLE_MAP,
    });

    expect(result.status).toBe(2);
    expect(result.stderr).toContain('PHANTOM');
    expect(result.stderr).toContain('nodemailer-pro');
  });

  it('lets a non-install command through with exit 0, no stderr, and no network', () => {
    const env: NodeJS.ProcessEnv = { ...process.env };
    delete env.GRAVEWARD_FIXTURE_MAP;

    const result = runHook(
      JSON.stringify({
        hook_event_name: 'PreToolUse',
        tool_name: 'execute_bash',
        tool_input: { command: 'npm run build && npx vitest --run' },
      }),
      env,
      ['--import', NO_NETWORK.href]
    );

    expect(result.status).toBe(0);
    expect(result.stderr).toBe('');
    expect(result.stdout).toBe('');
  });
});
