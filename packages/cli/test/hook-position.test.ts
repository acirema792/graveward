import { describe, it, expect } from 'vitest';
import { FixtureDataSource } from 'graveward-core';
import { decideHook } from '../src/hook.js';

function payload(command: string): string {
  return JSON.stringify({
    hook_event_name: 'PreToolUse',
    tool_name: 'execute_bash',
    tool_input: { command },
  });
}

function phantomSource(): FixtureDataSource {
  const ds = new FixtureDataSource();
  ds.registerFixture('https://registry.npmjs.org/loadsh', 'NOT_FOUND');
  return ds;
}

const manifestWithDeps = async () => JSON.stringify({ dependencies: { loadsh: '1.0.0' } });

async function exitCode(command: string, readManifest = async () => undefined) {
  const d = await decideHook(payload(command), phantomSource, { readManifest });
  return d.exitCode;
}

describe('hook: command position', () => {
  it('lets a heredoc through when its body mentions an install', async () => {
    expect(await exitCode('cat > README.md <<EOF\nRun npm install loadsh to start\nEOF')).toBe(0);
  });

  it('does not run a bare install found inside a heredoc body', async () => {
    const command = 'cat > setup.sh <<EOF\nnpm install\nEOF';
    expect(await exitCode(command, manifestWithDeps)).toBe(0);
  });

  it('lets an echoed install through', async () => {
    expect(await exitCode('echo "npm install loadsh"')).toBe(0);
  });

  it('blocks an install behind an env assignment', async () => {
    expect(await exitCode('FOO=1 npm install loadsh')).toBe(2);
  });

  it('blocks an install behind sudo', async () => {
    expect(await exitCode('sudo npm i -g loadsh')).toBe(2);
  });

  it('blocks an install after a heredoc', async () => {
    expect(await exitCode('cat > a <<EOF\nhello\nEOF\nnpm i loadsh')).toBe(2);
  });

  it.each([
    'timeout 60 npm i loadsh',
    'nice -n 10 npm i loadsh',
    'nice npm i loadsh',
    '/usr/bin/env npm i loadsh',
    'nohup npm i loadsh',
    'time npm i loadsh',
    'command npm i loadsh',
    '/usr/local/bin/npm i loadsh',
    './node_modules/.bin/pnpm add loadsh',
    'sudo -u deploy env -i FOO=1 timeout -k 5 60 nice -n 5 npm i loadsh',
    'echo loadsh | xargs -n1 npm i loadsh',
    'cd app && nohup npm i loadsh > out.log 2>&1',
  ])('blocks a wrapped install: %s', async (command) => {
    expect(await exitCode(command)).toBe(2);
  });

  it.each([
    'git commit -m "npm i loadsh"',
    'echo npm i loadsh',
    'printf "npm i loadsh\\n"',
    'timeout 60 echo "npm i loadsh"',
    'command -v npm i loadsh',
    'nice -n 10 git commit -m "npm i loadsh"',
  ])('lets a mention through: %s', async (command) => {
    expect(await exitCode(command)).toBe(0);
  });
});
