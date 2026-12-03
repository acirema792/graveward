/**
 * Which subcommand a package manager call runs, past the options that may come before it
 * (`npm --prefix web install`, `pnpm --filter app add`, `yarn workspace app add`) and the aliases
 * npm accepts (`npm isntall`). Pure string functions: no Node built-ins, runs in the browser.
 */

export type Manager = 'npm' | 'pnpm' | 'yarn' | 'bun';

/** Every spelling npm accepts for its install command, misspelled aliases included. */
export const NPM_INSTALL_ALIASES: readonly string[] = [
  'i',
  'in',
  'ins',
  'inst',
  'insta',
  'instal',
  'install',
  'isnt',
  'isnta',
  'isntal',
  'isntall',
  'add',
  'it',
  'install-test',
  'install-ci-test',
];

const INSTALL: Record<Manager, readonly string[]> = {
  npm: NPM_INSTALL_ALIASES,
  pnpm: ['add', 'install', 'i'],
  yarn: ['add'],
  bun: ['add', 'a', 'install', 'i'],
};

/** Subcommands that run `create-<name>`. */
const CREATE: Record<Manager, readonly string[]> = {
  npm: ['init', 'create', 'innit'],
  pnpm: ['create'],
  yarn: ['create'],
  bun: ['create'],
};

/**
 * Options that take a value in a separate word (`--prefix web`). `-w` is here for npm only: for
 * pnpm and yarn it is a switch (`pnpm add -w lodash` adds lodash to the workspace root).
 */
const COMMON_VALUE_FLAGS = ['--registry', '--tag', '--loglevel', '--cache', '--userconfig'];
const VALUE_FLAGS: Record<Manager, readonly string[]> = {
  npm: [
    ...COMMON_VALUE_FLAGS,
    '--prefix',
    '-C',
    '--workspace',
    '-w',
    '--omit',
    '--include',
    '--scope',
    '--otp',
    '--before',
    '--install-strategy',
    '--save-prefix',
  ],
  pnpm: [...COMMON_VALUE_FLAGS, '--dir', '-C', '--filter', '-F', '--reporter', '--store-dir'],
  yarn: [...COMMON_VALUE_FLAGS, '--cwd', '--modules-folder', '--network-timeout', '--mutex'],
  bun: [...COMMON_VALUE_FLAGS, '--cwd', '--cache-dir', '--config', '--backend'],
};

/** Is `flag` (without a `=value`) an option of `manager` that takes the next word as its value? */
export function takesValue(manager: Manager, flag: string): boolean {
  return VALUE_FLAGS[manager].includes(flag);
}

export function isManager(word: string | undefined): word is Manager {
  return word === 'npm' || word === 'pnpm' || word === 'yarn' || word === 'bun';
}

/** Index of the first word at or after `i` that is not an option or an option's value. */
function skipOptions(tokens: string[], i: number, manager: Manager): number {
  while (i < tokens.length) {
    const t = tokens[i];
    if (t === '--' || !t.startsWith('-') || t === '-') return i;
    i += !t.includes('=') && takesValue(manager, t) ? 2 : 1;
  }
  return i;
}

/**
 * `tokens` of one manager call with the options before the subcommand removed, so that the
 * subcommand is `tokens[1]`. `yarn workspace <name>` and `yarn global` are removed too.
 */
export function stripGlobalOptions(tokens: string[]): string[] {
  const manager = tokens[0];
  if (!isManager(manager)) return tokens;
  let i = skipOptions(tokens, 1, manager);
  if (manager === 'yarn' && tokens[i] === 'workspace') i = skipOptions(tokens, i + 2, manager);
  else if (manager === 'yarn' && tokens[i] === 'global') i = skipOptions(tokens, i + 1, manager);
  return [manager, ...tokens.slice(i)];
}

export interface Subcommand {
  kind: 'install' | 'create';
  /** Install: every package word. Create: the initializer (first word) only. */
  args: string[];
}

/** Classify a call whose global options are already removed (see `stripGlobalOptions`). */
export function parseSubcommand(tokens: string[]): Subcommand | null {
  const manager = tokens[0];
  if (!isManager(manager) || tokens.length < 2) return null;
  const sub = tokens[1];
  const kind = INSTALL[manager].includes(sub)
    ? 'install'
    : CREATE[manager].includes(sub)
      ? 'create'
      : null;
  if (!kind) return null;

  const args: string[] = [];
  let i = 2;
  while (i < tokens.length) {
    i = skipOptions(tokens, i, manager);
    if (i >= tokens.length) break;
    if (tokens[i] === '--') {
      if (kind === 'create') break; // the rest are arguments of the initializer
      i++;
      continue;
    }
    args.push(tokens[i++]);
    if (kind === 'create') break;
  }
  return { kind, args };
}

/**
 * The package `npm init <initializer>` and friends run: `vite@latest` runs `create-vite@latest`,
 * `@scope` runs `@scope/create`, `@scope/app` runs `@scope/create-app`. Undefined for a path or a
 * `owner/repo` template, which is not a registry package.
 */
export function createPackage(initializer: string): string | undefined {
  const scoped = /^(@[^/@]+)(?:\/([^@/]*))?(@.*)?$/.exec(initializer);
  if (scoped) {
    const [, scope, name, version = ''] = scoped;
    return name ? `${scope}/create-${name}${version}` : `${scope}/create${version}`;
  }
  const plain = /^([^@/.][^@/]*)(@.*)?$/.exec(initializer);
  return plain ? `create-${plain[1]}${plain[2] ?? ''}` : undefined;
}
