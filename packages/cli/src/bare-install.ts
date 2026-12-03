/**
 * Bare installs: `npm install`, `npm i`, `npm ci`, `pnpm install`, `pnpm i`, `yarn`, `yarn install`,
 * `bun install` with no package names. They install whatever package.json lists, so the hook has to
 * read that file. This module finds such commands and the directory each one runs in. It does not
 * touch the file system: the caller reads package.json.
 */

import { homedir } from 'node:os';
import { isAbsolute, resolve } from 'node:path';

type Manager = 'npm' | 'pnpm' | 'yarn' | 'bun';

const BARE_SUBCOMMANDS: Record<Manager, string[]> = {
  npm: ['install', 'i', 'ci'],
  pnpm: ['install', 'i'],
  yarn: ['install'],
  bun: ['install', 'i'],
};

/** Flags that take a value, as a separate token or as `--flag=value`. */
const VALUE_FLAGS = ['--registry', '--tag', '--cache', '--loglevel'];
/** Flags that move the install to another directory. */
const DIR_FLAGS = ['--prefix', '--cwd', '--dir', '-C'];

/** Split a command line on `&&`, `||`, `;`, `|` and newlines, outside quotes. */
export function splitSegments(command: string): string[] {
  const segments: string[] = [];
  let current = '';
  let quote = '';
  for (let i = 0; i < command.length; i++) {
    const ch = command[i];
    if (quote) {
      if (ch === quote && command[i - 1] !== '\\') quote = '';
      current += ch;
      continue;
    }
    if ((ch === '"' || ch === "'" || ch === '`') && command[i - 1] !== '\\') {
      quote = ch;
      current += ch;
      continue;
    }
    if (ch === ';' || ch === '\n' || ch === '|' || ch === '&') {
      if (ch === '&' && (command[i - 1] === '>' || command[i - 1] === '<')) {
        current += ch; // part of a redirection such as 2>&1
        continue;
      }
      if ((ch === '|' || ch === '&') && command[i + 1] === ch) i++;
      segments.push(current);
      current = '';
      continue;
    }
    current += ch;
  }
  segments.push(current);
  return segments.map((s) => s.trim()).filter(Boolean);
}

/** Split a segment into words, removing quotes. */
export function words(segment: string): string[] {
  const out: string[] = [];
  const re = /"([^"]*)"|'([^']*)'|(\S+)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(segment)) !== null) {
    out.push(m[1] ?? m[2] ?? m[3]);
  }
  return out;
}

function expandHome(dir: string): string {
  return dir === '~' || dir.startsWith('~/') ? homedir() + dir.slice(1) : dir;
}

/** The new directory after `cd <dir>`, or undefined when the segment is not a plain cd. */
function cdTarget(tokens: string[], current: string): string | undefined {
  if (tokens[0] !== 'cd') return undefined;
  const args = tokens.slice(1).filter((t) => t !== '--');
  if (args.length !== 1 || args[0].startsWith('-') || /[$`]/.test(args[0])) return undefined;
  const dir = expandHome(args[0]);
  return isAbsolute(dir) ? resolve(dir) : resolve(current, dir);
}

/**
 * The directory of a bare install in this segment, or undefined when the segment is not a bare
 * install (it adds named packages, runs another subcommand, or is not a package manager call).
 */
function bareInstallDir(tokens: string[], current: string): string | undefined {
  const manager = tokens[0] as Manager;
  if (!(manager in BARE_SUBCOMMANDS)) return undefined;
  if (tokens.some((t) => ['--help', '-h', '--version', '-v'].includes(t))) return undefined;
  let dir = current;
  const positionals: string[] = [];
  for (let i = 1; i < tokens.length; i++) {
    const t = tokens[i];
    if (/^\d*[<>]/.test(t)) {
      if (/^\d*>>?$|^\d*<$/.test(t)) i++; // `> file`: skip the target too
      continue;
    }
    const [flag, inline] = t.split(/=(.*)/s, 2);
    if (DIR_FLAGS.includes(flag)) {
      const value = inline ?? tokens[++i];
      if (value === undefined) return undefined;
      dir = isAbsolute(value) ? resolve(value) : resolve(dir, value);
    } else if (VALUE_FLAGS.includes(flag)) {
      if (inline === undefined) i++;
    } else if (!t.startsWith('-')) {
      positionals.push(t);
    }
  }
  if (positionals.length === 0) {
    return manager === 'yarn' ? dir : undefined; // `yarn` alone installs; `npm` alone prints help
  }
  return positionals.length === 1 && BARE_SUBCOMMANDS[manager].includes(positionals[0])
    ? dir
    : undefined;
}

/**
 * Directories where this command runs a bare install, in order, without duplicates.
 * `startDir` is the directory the command starts in; `cd <dir> &&` prefixes move it.
 */
export function findBareInstallDirs(command: string, startDir: string): string[] {
  const dirs: string[] = [];
  let current = resolve(startDir);
  for (const segment of splitSegments(command)) {
    const tokens = words(segment);
    if (tokens.length === 0) continue;
    const moved = cdTarget(tokens, current);
    if (moved) {
      current = moved;
      continue;
    }
    const dir = bareInstallDir(tokens, current);
    if (dir && !dirs.includes(dir)) dirs.push(dir);
  }
  return dirs;
}
