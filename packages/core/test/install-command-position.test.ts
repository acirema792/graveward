import { describe, it, expect } from 'vitest';
import { parseInstallCommand } from '../src/parse/install-command.js';
import { stripHeredocs } from '../src/parse/shell.js';

const names = (cmd: string) => parseInstallCommand(cmd).specs.map((s) => s.rawSpec);

describe('heredoc bodies are not commands', () => {
  it('ignores install words in a plain heredoc body', () => {
    expect(names('cat > README.md <<EOF\nRun npm install loadsh to start\nEOF')).toEqual([]);
  });

  it('ignores a whole install command line inside a heredoc body', () => {
    expect(names('cat > run.sh <<EOF\nnpm install loadsh\nEOF')).toEqual([]);
  });

  it.each([
    ["cat > a <<'EOF'\nnpm i loadsh\nEOF", []],
    ['cat > a <<"EOF"\nnpm i loadsh\nEOF', []],
    ['cat > a <<-EOF\n\tnpm i loadsh\n\tEOF', []],
  ])('handles quoted and dash delimiters: %j', (cmd, expected) => {
    expect(names(cmd)).toEqual(expected);
  });

  it('still finds an install command after the heredoc', () => {
    expect(names('cat > a <<EOF\nnpm i fake-one\nEOF\nnpm i lodash')).toEqual(['lodash']);
  });

  it('still finds an install command on the heredoc line itself', () => {
    expect(names('cat <<EOF | npm i lodash\nnpm i fake-one\nEOF')).toEqual(['lodash']);
  });

  it('does not drop anything when the terminator is missing', () => {
    expect(names('echo "<<EOF"\nnpm i lodash')).toEqual(['lodash']);
    expect(names('cat <<EOF\nnpm i lodash')).toEqual(['lodash']);
  });

  it('treats <<< as a here-string, not a heredoc', () => {
    expect(names('cat <<< foo\nnpm i lodash')).toEqual(['lodash']);
  });

  it('stripHeredocs removes only the body and terminator', () => {
    expect(stripHeredocs('cat <<EOF\nbody\nEOF\nls')).toBe('cat <<EOF\nls');
  });
});

describe('only a command position counts', () => {
  it('ignores arguments of echo and printf', () => {
    expect(names('echo "npm install loadsh"')).toEqual([]);
    expect(names("echo 'npm i loadsh' && ls")).toEqual([]);
    expect(names('printf "run npm install loadsh\\n"')).toEqual([]);
  });

  it('ignores other commands that mention an install', () => {
    expect(names('git commit -m "npm install loadsh"')).toEqual([]);
    expect(names('grep -r "npm i loadsh" docs')).toEqual([]);
  });

  it.each([
    ['FOO=1 npm install loadsh', ['loadsh']],
    ['FOO=1 BAR="a b" npm install loadsh', ['loadsh']],
    ['sudo npm i -g loadsh', ['loadsh']],
    ['sudo -E npm i loadsh', ['loadsh']],
    ['sudo -u deploy npm i loadsh', ['loadsh']],
    ['env NODE_ENV=production npm i loadsh', ['loadsh']],
    ['cd app && npm i loadsh', ['loadsh']],
    ['cd app; npm i loadsh', ['loadsh']],
    ['false || npm i loadsh', ['loadsh']],
    ['cat x | npm i loadsh', ['loadsh']],
    ['ls\nnpm i loadsh', ['loadsh']],
    ['(cd app && npm i loadsh)', ['loadsh']],
    ['echo $(npm i loadsh)', ['loadsh']],
    ['echo "$(npm i loadsh)"', ['loadsh']],
    ['if true; then npm i loadsh; fi', ['loadsh']],
    ['bash -c "npm i loadsh"', ['loadsh']],
    ["sh -c 'cd app && npx loadsh'", ['loadsh']],
    ['eval "npm i loadsh"', ['loadsh']],
    ['/usr/local/bin/npm i loadsh', ['loadsh']],
    ['./node_modules/.bin/pnpm add loadsh', ['loadsh']],
    ['timeout 60 npm i loadsh', ['loadsh']],
    ['timeout -s KILL --foreground 60s npm i loadsh', ['loadsh']],
    ['timeout --kill-after=5 60 npm i loadsh', ['loadsh']],
    ['nice npm i loadsh', ['loadsh']],
    ['nice -n 10 npm i loadsh', ['loadsh']],
    ['nice -10 npm i loadsh', ['loadsh']],
    ['/usr/bin/env npm i loadsh', ['loadsh']],
    ['env -i npm i loadsh', ['loadsh']],
    ['env -u HOME FOO=1 npm i loadsh', ['loadsh']],
    ['nohup npm i loadsh', ['loadsh']],
    ['time npm i loadsh', ['loadsh']],
    ['time -p npm i loadsh', ['loadsh']],
    ['command npm i loadsh', ['loadsh']],
    ['command -p npm i loadsh', ['loadsh']],
    ['exec npm i loadsh', ['loadsh']],
    ['xargs npm i loadsh', ['loadsh']],
    ['xargs -n 1 -I {} npm i loadsh', ['loadsh']],
    ['sudo -u deploy env -i FOO=1 timeout 60 nice -n 5 nohup npm i loadsh', ['loadsh']],
    ['sudo -- npm i loadsh', ['loadsh']],
  ])('%j', (cmd, expected) => {
    expect(names(cmd)).toEqual(expected);
  });

  it.each([
    'timeout 60 echo "npm i loadsh"',
    'nice -n 10 echo npm i loadsh',
    'command -v npm i loadsh',
    'time git commit -m "npm i loadsh"',
    'xargs echo npm i loadsh',
  ])('does not install through a wrapper around another command: %s', (cmd) => {
    expect(names(cmd)).toEqual([]);
  });

  it('does not read pnpm or npx as npm', () => {
    expect(names('pnpm install lodash')).toEqual(['lodash']);
    expect(names('pnpm exec loadsh')).toEqual([]);
  });

  it('does not split on the & of a redirection such as 2>&1', () => {
    const found = names('npm i lodash 2>&1 | tail -3');
    expect(found[0]).toBe('lodash');
    expect(found).not.toContain('tail');
  });
});
