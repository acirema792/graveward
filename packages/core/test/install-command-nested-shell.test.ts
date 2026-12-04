import { describe, it, expect } from 'vitest';
import { parseInstallCommand } from '../src/parse/install-command.js';

const parse = (cmd: string) => parseInstallCommand(cmd);
const names = (cmd: string) => parse(cmd).specs.map((s) => s.rawSpec);

describe('install commands inside sh -c, bash -c and eval', () => {
  it.each([
    ['npm i $(echo expresss)', 'command substitution'],
    ['bash -c "npm i \\$(echo expresss)"', 'command substitution'],
    ["sh -c 'npm i $(cat list.txt)'", 'command substitution'],
    ['sh -c "npm i \\`cat list.txt\\`"', 'backticks'],
    ["sh -c 'npm i `cat list.txt`'", 'backticks'],
    ['bash -c "npm i \\$PKGS"', 'variable'],
    ["bash -c 'npm i $PKGS'", 'variable'],
    ['eval "npm i \\$(cat list.txt)"', 'command substitution'],
    ['bash -lc "cd app && npm i \\$(cat list.txt)"', 'command substitution'],
    ['sudo bash -c "npm i \\$(cat list.txt)"', 'command substitution'],
  ])('reports %s as unreadable (%s)', (cmd, reason) => {
    expect(parse(cmd).dynamic).toEqual([reason]);
    expect(names(cmd)).toEqual([]);
  });

  it.each([
    ['bash -c "npm i expresss"', ['expresss']],
    ['bash -c "npm i \\"expresss\\""', ['expresss']],
    ["sh -c 'npm i expresss'", ['expresss']],
    ['bash -c "npm i express \\\\ lodash"', ['express', 'lodash']],
  ])('still reads the names in %s', (cmd, expected) => {
    expect(names(cmd)).toEqual(expected);
  });

  it('does not report a nested command without an install', () => {
    expect(parse('bash -c "echo \\$(date) && npm test"').dynamic).toBeUndefined();
  });
});
