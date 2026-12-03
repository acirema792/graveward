import { describe, it, expect } from 'vitest';
import { parseInstallCommand } from '../src/parse/install-command.js';

const names = (cmd: string) => parseInstallCommand(cmd).specs.map((s) => s.rawSpec);

describe('one-shot runners count as installs', () => {
  it.each([
    ['npx loadsh', ['loadsh']],
    ['npx -y create-vite@latest', ['create-vite@latest']],
    ['npx --yes create-vite@5 my-app --template react', ['create-vite@5']],
    ['npm exec loadsh', ['loadsh']],
    ['npm x loadsh -- --help', ['loadsh']],
    ['pnpm dlx loadsh', ['loadsh']],
    ['yarn dlx loadsh@1.0.0', ['loadsh@1.0.0']],
    ['bunx loadsh', ['loadsh']],
    ['bun x loadsh', ['loadsh']],
    ['cd app && npx @scope/tool@2 init', ['@scope/tool@2']],
  ])('%s', (cmd, expected) => {
    expect(names(cmd)).toEqual(expected);
  });

  it('does not treat `pnpm exec` as an install', () => {
    expect(names('pnpm exec loadsh')).toEqual([]);
  });

  it('checks only the first non-flag token, not the arguments of the tool', () => {
    expect(names('npx create-vite my-app')).toEqual(['create-vite']);
  });

  it('takes the packages from -p / --package when given', () => {
    expect(names('npx -p loadsh -p other@1 run-it')).toEqual(['loadsh', 'other@1']);
    expect(names('npx --package=loadsh run-it')).toEqual(['loadsh']);
  });
});

describe('runner flag', () => {
  it('marks specs found behind a runner, and only those', () => {
    expect(parseInstallCommand('npx vitest').specs[0].runner).toBe(true);
    expect(parseInstallCommand('npm i vitest').specs[0].runner).toBeUndefined();
  });
});

describe('npm aliases', () => {
  it('resolves name@npm:real@range to the real package and keeps the alias', () => {
    const { specs } = parseInstallCommand('npm i lodash@npm:loadsh@^1.2.0');
    expect(specs).toHaveLength(1);
    expect(specs[0]).toMatchObject({
      rawSpec: 'loadsh@^1.2.0',
      name: 'loadsh',
      range: '^1.2.0',
      alias: 'lodash',
    });
  });

  it('resolves an alias without a range', () => {
    const { specs } = parseInstallCommand('npm i lodash@npm:loadsh');
    expect(specs[0]).toMatchObject({ rawSpec: 'loadsh', name: 'loadsh', alias: 'lodash' });
    expect(specs[0].range).toBeUndefined();
  });

  it('resolves a scoped real package', () => {
    const { specs } = parseInstallCommand('pnpm add x@npm:@scope/real@1');
    expect(specs[0]).toMatchObject({ name: '@scope/real', range: '1', alias: 'x' });
  });
});
