import { describe, it, expect } from 'vitest';
import { parseInstallCommand } from '../src/parse/install-command.js';

const parse = (cmd: string) => parseInstallCommand(cmd);
const names = (cmd: string) => parse(cmd).specs.map((s) => s.rawSpec);

describe('variables in an install command', () => {
  it.each([
    'npm i $PKGS',
    'npm i "$PKG"',
    'npm i ${PKG}',
    'npm i "${PKG}"',
    'npm i pkg-$SUFFIX',
    'npm i @scope/${NAME}',
    'npm i ${PKG:-express}',
    'pnpm add $PKGS',
    'npx $TOOL',
    'PKGS=$(cat list); npm i $PKGS',
    'PKGS=$OTHER; npm i $PKGS',
    'PKGS=a; PKGS=$(cat list); npm i $PKGS',
    'PKGS=a; read PKGS; npm i $PKGS',
    'PKGS=a | npm i $PKGS',
    '(PKGS=a); npm i $PKGS',
    'PKGS=a & npm i $PKGS',
    "PKGS=a; sh -c 'npm i $PKGS'",
    'PKGS=a npm i $PKGS',
    'npm i $PKGS; PKGS=a',
  ])('reports %s as unreadable (variable)', (cmd) => {
    expect(parse(cmd).dynamic).toEqual(['variable']);
    expect(names(cmd)).toEqual([]);
  });

  it('keeps the names it can read next to a variable', () => {
    const r = parse('npm i express $PKGS lodash');
    expect(r.specs.map((s) => s.rawSpec)).toEqual(['express', 'lodash']);
    expect(r.dynamic).toEqual(['variable']);
  });

  it.each([
    'npm i',
    'npm i express',
    'npm test',
    'echo $HOME && npm test',
    'echo $PKGS',
    "npm i '$PKG'",
    'npm i $((1+1))',
    'npm run build $TARGET',
    'npm i -D express --registry=$REG',
    'npm i --prefix $DIR express',
    'npm i -w $WS express',
    'npm i --tag $TAG express',
    'FOO=$BAR npm i express',
  ])('does not report %s', (cmd) => {
    expect(parse(cmd).dynamic).toBeUndefined();
  });

  it.each([
    ['PKGS=expresss; npm i $PKGS', ['expresss']],
    ['PKGS=expresss && npm i "$PKGS"', ['expresss']],
    ['PKGS=expresss\nnpm i ${PKGS}', ['expresss']],
    ['PKGS="a b" && npm i $PKGS', ['a', 'b']],
    ['PKGS="a b"; npm i "$PKGS"', []],
    ['export PKGS=expresss; npm i $PKGS', ['expresss']],
    ["PKGS='a b'; npm i $PKGS express", ['a', 'b', 'express']],
    ['A=expresss; B=$A; npm i $B', ['expresss']],
    ['PKGS=a; PKGS=expresss; npm i $PKGS', ['expresss']],
    ['PKGS=expresss; sh -c "npm i $PKGS"', ['expresss']],
    ['PKGS=; npm i $PKGS express', ['express']],
    ['PKGS=express; npm i pre-${PKGS}', ['pre-express']],
  ])('reads the value assigned earlier: %s', (cmd, expected) => {
    expect(names(cmd)).toEqual(expected);
    expect(parse(cmd).dynamic).toBeUndefined();
  });
});
