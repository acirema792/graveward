import { describe, it, expect } from 'vitest';
import { parseInstallCommand } from '../src/parse/install-command.js';

const names = (cmd: string) => parseInstallCommand(cmd).specs.map((s) => s.rawSpec);

// Bash reads $'...' as one word with C-style escapes decoded: `$'expresss'` is `expresss`.
describe('ANSI-C quoted words', () => {
  it.each([
    ['express'],
    ['expresss'],
    ['@types/node'],
    ['left-pad@1.3.0'],
    ['lodash express @scope/pkg'],
  ])("reads $'%s' as the same package list as '%s' and the bare name", (list) => {
    const words = list.split(' ');
    const bare = names(`npm i ${list}`);
    expect(bare.length).toBe(words.length);
    expect(names(`npm i ${words.map((n) => `$'${n}'`).join(' ')}`)).toEqual(bare);
    expect(names(`npm i ${words.map((n) => `'${n}'`).join(' ')}`)).toEqual(bare);
  });

  it.each([
    [`npm i $'expresss'`, ['expresss']],
    [`npm i $'express'$'s'`, ['expresss']],
    [`npm i expr$'ess's`, ['expresss']],
    [`npm i $'\\x65xpresss'`, ['expresss']],
    [`npm i $'\\145xpresss'`, ['expresss']],
    [`npm i $'\\u0065xpresss'`, ['expresss']],
    [`npm i $'expre\\x73ss'`, ['expresss']],
    [`npm i $'express' lodash`, ['express', 'lodash']],
    [`npm i $'a\\'b;c' expresss`, ['expresss']],
    [`npm i $'lodash;x' expresss`, ['expresss']],
    [`npm i $'a\\\\' expresss`, ['expresss']],
    [`npm i $'a\\tb' expresss`, ['expresss']],
    [`npm i "$'express'" lodash`, ['lodash']],
  ])('decodes %s', (cmd, expected) => {
    expect(names(cmd)).toEqual(expected);
  });
});
