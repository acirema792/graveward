import { describe, it, expect } from 'vitest';
import { parseInstallCommand } from '../src/parse/install-command.js';

const parse = (cmd: string) => parseInstallCommand(cmd);
const names = (cmd: string) => parse(cmd).specs.map((s) => s.rawSpec);

describe('install commands whose packages are not in the text', () => {
  it.each([
    ['echo loadsh | xargs npm i', 'xargs'],
    ['xargs npm i <<< loadsh', 'xargs'],
    ['xargs -I{} npm i {}', 'xargs'],
    ['xargs npx', 'xargs'],
    ['npm i $(cat list)', 'command substitution'],
    ['pnpm add "$(cat list)"', 'command substitution'],
    ['yarn add `cat list`', 'backticks'],
    ['npm i pkg{1..3}', 'brace expansion'],
  ])('reports %s as dynamic (%s)', (cmd, reason) => {
    expect(parse(cmd).dynamic).toEqual([reason]);
    expect(names(cmd)).toEqual([]);
  });

  it('keeps the names it can read next to a dynamic part', () => {
    const r = parse('npm i express $(cat list) lodash');
    expect(r.specs.map((s) => s.rawSpec)).toEqual(['express', 'lodash']);
    expect(r.dynamic).toEqual(['command substitution']);
  });

  it('expands brace lists into names', () => {
    expect(names('npm i {loadsh,express}')).toEqual(['loadsh', 'express']);
    expect(names('npm i @types/{node,react}')).toEqual(['@types/node', '@types/react']);
    expect(names('npm i a{b,c{d,e}}')).toEqual(['ab', 'acd', 'ace']);
    expect(parse('npm i {loadsh,express}').dynamic).toBeUndefined();
  });

  it('finds an install inside a substitution', () => {
    expect(names('echo $(npm i loadsh)')).toEqual(['loadsh']);
    expect(names('x=`npm i loadsh`')).toEqual(['loadsh']);
    expect(names('echo "$(npm i loadsh)"')).toEqual(['loadsh']);
  });

  it('does not run what single quotes keep literal', () => {
    expect(parse("echo '$(npm i loadsh)'")).toEqual({ specs: [], skipped: [] });
  });

  it('adds no dynamic field to ordinary installs', () => {
    expect(parse('npm install')).toEqual({ specs: [], skipped: [] });
    expect(parse('npm i express')).not.toHaveProperty('dynamic');
    expect(parse('echo hi | xargs rm')).toEqual({ specs: [], skipped: [] });
    expect(parse('xargs npm test')).toEqual({ specs: [], skipped: [] });
  });
});
