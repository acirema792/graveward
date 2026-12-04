import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { parseInstallCommand } from '../src/parse/install-command.js';
import { stripComments } from '../src/parse/shell.js';

const names = (cmd: string) => parseInstallCommand(cmd).specs.map((s) => s.rawSpec);

// A `#` that starts a word begins a comment that runs to the end of the line. Quotes inside the
// comment do not open a quoted span, so they cannot hide the lines after it.

describe('shell comments', () => {
  it.each([
    ["# don't\nnpm i loadsh", ['loadsh']],
    ['# say "hi\nnpm i loadsh', ['loadsh']],
    ['# it`s\nnpm i loadsh', ['loadsh']],
    ["npm i express # don't\nnpm i loadsh", ['express', 'loadsh']],
    ["  \t# don't\n\nnpm i loadsh", ['loadsh']],
    ["echo hi;# don't\nnpm i loadsh", ['loadsh']],
    ["true && # don't\nnpm i loadsh", ['loadsh']],
    ['# a \\\nnpm i loadsh', ['loadsh']],
    ['# <<EOF\nnpm i loadsh\nEOF', ['loadsh']],
    ["# don't\r\nnpm i loadsh", ['loadsh']],
    ['sh -c "# don\'t\nnpm i loadsh"', ['loadsh']],
    ["echo $(echo hi # don't\n) && npm i loadsh", ['loadsh']],
  ])('does not let a comment hide the next line: %j', (cmd, expected) => {
    expect(names(cmd)).toEqual(expected);
  });

  it.each([
    ['echo "a # b" && npm i loadsh', ['loadsh']],
    ["echo 'a # b' && npm i loadsh", ['loadsh']],
    ["echo 'it#s' && npm i express", ['express']],
    ['npm i github:user/repo#main', []],
    ['echo a#"b && npm i loadsh"', []],
    ['echo a\\ #b && npm i loadsh', ['loadsh']],
    ['echo \\# && npm i loadsh', ['loadsh']],
    ['echo ${#PATH} $# && npm i loadsh', ['loadsh']],
  ])('keeps what is not a comment: %j', (cmd, expected) => {
    expect(names(cmd)).toEqual(expected);
  });

  it('does not read an install inside a comment', () => {
    expect(names('# npm i loadsh')).toEqual([]);
    expect(names('echo hi # ; npm i loadsh')).toEqual([]);
    expect(names('echo hi\n  # npm i loadsh\nnpm i express')).toEqual(['express']);
  });

  it('stripComments keeps newlines and drops only the comment text', () => {
    expect(stripComments("a # b'c\nd")).toBe('a \nd');
    expect(stripComments("echo 'a # b'")).toBe("echo 'a # b'");
    expect(stripComments('a#b')).toBe('a#b');
  });
});

describe('shell comments: properties', () => {
  const INSTALLS = [
    'npm i loadsh',
    'npm install --save-dev loadsh',
    'pnpm add loadsh',
    'yarn add loadsh',
    'bun add loadsh',
    'npx loadsh',
    'sudo npm i loadsh',
    'cd app && npm i loadsh',
    'echo hi; npm i loadsh',
  ];
  const PIECES = [
    "'",
    '"',
    '`',
    '$(',
    '(',
    ')',
    '\\',
    '<<EOF',
    '<<-X',
    ';',
    '&&',
    '|',
    '#',
    ' ',
    'a',
  ];
  const commentText = fc
    .array(fc.oneof(fc.constantFrom(...PIECES), fc.string({ maxLength: 6 })), { maxLength: 12 })
    .map((parts) => parts.join('').replace(/[\n]/g, ' '));
  const lead = fc.constantFrom('', ' ', '\t', '  ');

  it('a comment line with quotes before a blocked command never hides it', () => {
    fc.assert(
      fc.property(fc.constantFrom(...INSTALLS), lead, commentText, (install, space, text) => {
        const command = `${space}#${text}\n${install}`;
        expect(names(command)).toContain('loadsh');
      }),
      { numRuns: 500 }
    );
  });

  it('a trailing comment after a command never hides the next line', () => {
    fc.assert(
      fc.property(fc.constantFrom(...INSTALLS), commentText, (install, text) => {
        expect(names(`echo hi # ${text}\n${install}`)).toContain('loadsh');
      }),
      { numRuns: 500 }
    );
  });
});
