import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../../../', import.meta.url));

interface HookFile {
  version: string;
  hooks: Array<{
    name: string;
    trigger: string;
    matcher?: string;
    action: { type: string; command?: string };
    timeout?: number;
  }>;
}

function load(path: string): HookFile {
  return JSON.parse(readFileSync(`${ROOT}${path}`, 'utf8')) as HookFile;
}

describe('package.json scan hook (PostFileSave)', () => {
  it.each([
    ['.kiro/hooks/package-json-scan.json', 'node bin/graveward.mjs scan package.json'],
    [
      'examples/haunted-app/.kiro/hooks/package-json-scan.json',
      'node ../../bin/graveward.mjs scan package.json',
    ],
  ])('%s is valid and runs the scan', (path, command) => {
    const file = load(path);
    expect(file.version).toBe('v1');
    const [hook] = file.hooks;
    expect(hook.trigger).toBe('PostFileSave');
    expect(hook.action).toEqual({ type: 'command', command });
    expect(hook.timeout).toBe(60);

    const matcher = new RegExp(hook.matcher ?? '');
    expect(matcher.test('package.json')).toBe(true);
    expect(matcher.test('web/package.json')).toBe(true);
    expect(matcher.test('/repo/app/package.json')).toBe(true);
    expect(matcher.test('package-lock.json')).toBe(false);
    expect(matcher.test('src/mypackage.json')).toBe(false);
  });
});
