/**
 * Parse install commands from package manager CLIs.
 * Detects: npm i/install/add, pnpm add/install, yarn add, bun add, and the one-shot runners that
 * download a package to run it: npx, npm exec/x, pnpm dlx, yarn dlx, bunx, bun x.
 * Handles flags, chained commands, and reports skipped entries.
 */

import { ParseResult, Spec } from '../types.js';
import { ansiCEnd, decodeAnsiC, opensAnsiC } from './ansi-c.js';
import {
  MAX_COMMAND_LENGTH,
  ParseLimitError,
  VARIABLE_MARK,
  dynamicReason,
  expandBraces,
} from './dynamic.js';
import { findManagerCalls } from './shell.js';
import { formatSpec, parseSpec, resolveAlias } from './npm-spec.js';
import { createPackage, parseSubcommand, stripGlobalOptions } from './subcommand.js';

/** What was parsed, and why some package names could not be read (xargs, `$(...)`, backticks, brace ranges). */
export type InstallParse = ParseResult & { dynamic?: string[] };

/** The reason given when a command is too large or too deeply nested to parse. */
const TOO_LARGE = 'command too large or too deeply nested to read';

export function parseInstallCommand(command: string): InstallParse {
  if (!command || typeof command !== 'string') {
    return { specs: [], skipped: [] };
  }
  // Too big to read in bounded time: do not parse it, and say the packages cannot be seen.
  if (command.length > MAX_COMMAND_LENGTH) {
    return { specs: [], skipped: [], dynamic: [TOO_LARGE] };
  }

  try {
    // Find install commands in the input (handles chained commands like "cd app && npm i x")
    const installCommands = extractInstallCommands(command);

    if (installCommands.length === 0) {
      return { specs: [], skipped: [] };
    }

    const specs: Spec[] = [];
    const dynamic = new Set<string>();
    const skipped: Array<{ raw: string; reason: 'local-path' | 'git-url' | 'tarball' | 'file:' }> =
      [];

    // Process each install command
    for (const installCmd of installCommands) {
      const { manager, tokens, runner } = parseCommand(installCmd);

      if (!manager) {
        // Not a recognized manager, skip this command silently
        continue;
      }

      // A list in braces is read as the names it expands to; names from a substitution or xargs
      // are not in the text.
      const words: string[] = [];
      for (const word of tokens) {
        const reason = dynamicReason(word);
        const expanded = reason ? undefined : expandBraces(word);
        if (expanded) words.push(...expanded);
        else dynamic.add(reason ?? 'brace expansion');
      }

      // Parse each token
      for (const token of words) {
        const classified = classifyToken(token);

        if (classified.type === 'package') {
          if (classified.value) {
            const aliased = resolveAlias(classified.value);
            if (aliased) {
              specs.push({
                rawSpec: formatSpec(aliased),
                name: aliased.name,
                range: aliased.range,
                alias: aliased.alias,
                source: 'command',
              });
              continue;
            }
            const parsed = parseSpec(classified.value);
            if (parsed) {
              specs.push({
                rawSpec: classified.value,
                name: parsed.name,
                range: parsed.range,
                source: 'command',
                ...(runner ? { runner: true as const } : {}),
              });
            }
          }
        } else if (classified.type === 'skipped') {
          if (classified.reason) {
            skipped.push({
              raw: token,
              reason: classified.reason,
            });
          }
        }
        // noise is ignored
      }
    }

    return dynamic.size > 0 ? { specs, skipped, dynamic: [...dynamic] } : { specs, skipped };
  } catch (error) {
    // Never throw. A command too deeply nested to scan is reported, not allowed silently.
    if (error instanceof ParseLimitError) return { specs: [], skipped: [], dynamic: [TOO_LARGE] };
    return { specs: [], skipped: [] };
  }
}

/**
 * Extract the package manager calls from input: only commands in command position, so words in
 * a heredoc body or in the arguments of echo are ignored.
 */
function extractInstallCommands(input: string): string[] {
  return findManagerCalls(input);
}

interface CommandParse {
  manager: string | null;
  tokens: string[];
  runner?: boolean;
}

/** Number of leading tokens that make up a one-shot runner call, or 0 when it is not one. */
function runnerPrefixLength(tokens: string[]): number {
  const [a, b] = tokens;
  if (a === 'npx' || a === 'bunx') return 1;
  if (a === 'npm' && (b === 'exec' || b === 'x')) return 2;
  if ((a === 'pnpm' || a === 'yarn') && b === 'dlx') return 2;
  if (a === 'bun' && b === 'x') return 2;
  return 0;
}

const RUNNER_VALUE_FLAGS = ['--registry', '--cache', '--userconfig', '-c', '--call'];

/**
 * `npx foo`, `npm exec foo`, `pnpm dlx foo`, `yarn dlx foo`, `bunx foo`, `bun x foo` download and
 * run a package. The package is the first non-flag token (the rest are arguments of the tool), or
 * the values of `-p` / `--package` when given.
 */
function parseRunner(tokens: string[]): CommandParse | null {
  const prefix = runnerPrefixLength(tokens);
  if (prefix === 0) return null;
  const explicit: string[] = [];
  let first: string | undefined;
  for (let i = prefix; i < tokens.length; i++) {
    const t = tokens[i];
    if (t === '--') {
      first = tokens[i + 1]; // `--` ends the options: the next word is the package
      break;
    }
    if (t === '-p' || t === '--package') {
      if (i + 1 < tokens.length) explicit.push(tokens[++i]);
    } else if (t.startsWith('--package=')) {
      explicit.push(t.slice('--package='.length));
    } else if (RUNNER_VALUE_FLAGS.includes(t)) {
      i++;
    } else if (!t.startsWith('-')) {
      first = t;
      break;
    }
  }
  const packages = explicit.length > 0 ? explicit : first ? [first] : [];
  return { manager: tokens.slice(0, prefix).join(' '), tokens: packages, runner: true };
}

/**
 * Parse a single manager call into manager and package tokens. Options before the subcommand are
 * skipped, `create`/`init` map to the `create-<name>` package they run, and the values of options
 * such as `-w web` or `--tag next` are not packages.
 */
function parseCommand(input: string): CommandParse {
  const tokens = stripGlobalOptions(tokenize(input));

  const runner = parseRunner(tokens);
  if (runner) {
    return runner;
  }

  const sub = parseSubcommand(tokens);
  if (!sub) {
    return { manager: null, tokens: [] };
  }
  if (sub.kind === 'create') {
    if (sub.args[0] && dynamicReason(sub.args[0])) {
      return { manager: tokens[0], tokens: [sub.args[0]], runner: true };
    }
    const created = sub.args[0] ? createPackage(sub.args[0]) : undefined;
    return { manager: tokens[0], tokens: created ? [created] : [], runner: true };
  }
  return { manager: tokens[0], tokens: sub.args };
}

/**
 * Tokenize a command string, respecting quotes.
 */
function tokenize(input: string): string[] {
  const tokens: string[] = [];
  let current = '';
  let inQuote = false;
  let quoteChar = '';
  let dropNext = false; // the next word is the target of a redirection

  const flush = (): void => {
    if (current && !dropNext) tokens.push(current);
    if (current) dropNext = false;
    current = '';
  };

  for (let i = 0; i < input.length; i++) {
    const char = input[i];

    // $'...' is one word with its backslash escapes decoded: `$'expresss'` is `expresss`
    if (!inQuote && opensAnsiC(input, i) && input[i - 1] !== '\\') {
      const end = ansiCEnd(input, i + 1);
      current += decodeAnsiC(input.slice(i + 2, end === -1 ? input.length : end));
      i = end === -1 ? input.length : end;
      continue;
    }

    // A backslash escapes the next character. Outside quotes the shell removes it before any
    // character; inside double quotes only before $ ` " \ and a newline.
    if (char === '\\' && (!inQuote || quoteChar === '"')) {
      const next = input[i + 1];
      if (next === '\n') {
        i++; // line continuation
        continue;
      }
      if (next !== undefined && (!inQuote || '$`"\\'.includes(next))) {
        current += next;
        i++;
        continue;
      }
      current += char; // a lone backslash, or one before an ordinary character in "..."
      continue;
    }

    // $"..." is a locale-translated string: the same word as "..."
    if (!inQuote && char === '$' && input[i + 1] === '"') continue;

    // A variable or positional parameter that is still in the text is expanded by the shell: its
    // value is not known here
    if ((!inQuote || quoteChar === '"') && char === '$') {
      if (/[A-Za-z_{0-9@*]/.test(input[i + 1] ?? '')) {
        current += VARIABLE_MARK;
        continue;
      }
    }

    // Handle quotes
    if (char === '"' || char === "'" || char === '`') {
      if (!inQuote) {
        inQuote = true;
        quoteChar = char;
      } else if (char === quoteChar) {
        inQuote = false;
        quoteChar = '';
      } else {
        current += char;
      }
      continue;
    }

    // A redirection (`>log`, `>>out`, `2>&1`, `&>out`) is not an argument, even when glued to a word
    if (!inQuote) {
      const op = REDIRECTION.exec(input.slice(i));
      if (op) {
        if (/^\d+$/.test(current)) current = ''; // the file descriptor of `2>log`
        flush();
        i += op[0].length - 1;
        if (op[0].endsWith('&')) i += /^(?:\d+|-)-?/.exec(input.slice(i + 1))?.[0].length ?? 0;
        else dropNext = true;
        continue;
      }
    }

    // Handle whitespace outside quotes
    if (!inQuote && (char === ' ' || char === '\t' || char === '\n')) {
      flush();
      continue;
    }

    current += char;
  }

  flush();
  return tokens;
}

// `>`, `>>`, `<`, `<<<`, `>|`, `<>`, `&>`, `&>>`, and `>&` / `<&` (whose target is a descriptor).
const REDIRECTION = /^(?:&>>?|(?:<<<|<>|>>|>\||[<>])&?)/;

interface TokenClassification {
  type: 'package' | 'skipped' | 'noise';
  value?: string;
  reason?: 'local-path' | 'git-url' | 'tarball' | 'file:';
}

/**
 * Classify a token: package spec, skipped form, or noise.
 */
function classifyToken(word: string): TokenClassification {
  // An escaped space can leave whitespace at the edge of a word; the name is read without it.
  const token = word.trim();
  if (!token) {
    return { type: 'noise' };
  }

  // Local paths: start with . / or ..
  if (token.startsWith('./') || token.startsWith('../') || token === '.') {
    return { type: 'skipped', reason: 'local-path' };
  }

  // file: protocol
  if (token.startsWith('file:')) {
    return { type: 'skipped', reason: 'file:' };
  }

  // Git URLs
  if (token.startsWith('git+') || token.startsWith('git://')) {
    return { type: 'skipped', reason: 'git-url' };
  }

  // HTTP(S) URLs to tarballs
  if ((token.startsWith('http://') || token.startsWith('https://')) && token.endsWith('.tgz')) {
    return { type: 'skipped', reason: 'tarball' };
  }

  // Else treat as package spec
  return { type: 'package', value: token };
}
