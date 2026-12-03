/**
 * Parse install commands from package manager CLIs.
 * Detects: npm i/install/add, pnpm add/install, yarn add, bun add, and the one-shot runners that
 * download a package to run it: npx, npm exec/x, pnpm dlx, yarn dlx, bunx, bun x.
 * Handles flags, chained commands, and reports skipped entries.
 */

import { ParseResult, Spec } from '../types.js';
import { formatSpec, parseSpec, resolveAlias } from './npm-spec.js';

export function parseInstallCommand(command: string): ParseResult {
  if (!command || typeof command !== 'string') {
    return { specs: [], skipped: [] };
  }

  try {
    // Find install commands in the input (handles chained commands like "cd app && npm i x")
    const installCommands = extractInstallCommands(command);

    if (installCommands.length === 0) {
      return { specs: [], skipped: [] };
    }

    const specs: Spec[] = [];
    const skipped: Array<{ raw: string; reason: 'local-path' | 'git-url' | 'tarball' | 'file:' }> =
      [];

    // Process each install command
    for (const installCmd of installCommands) {
      const { manager, tokens, runner } = parseCommand(installCmd);

      if (!manager) {
        // Not a recognized manager, skip this command silently
        continue;
      }

      // Parse each token
      for (const token of tokens) {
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

    return { specs, skipped };
  } catch {
    // Never throw; return empty result
    return { specs: [], skipped: [] };
  }
}

/**
 * Extract install commands from input (handles chained commands).
 */
function extractInstallCommands(input: string): string[] {
  const commands: string[] = [];
  const managerPatterns =
    /(?<![\w./-])(?:(?:npm\s+(?:i|install|add|exec|x)|pnpm\s+(?:add|install|dlx)|yarn\s+(?:add|dlx)|bun\s+(?:add|x))(?![\w-])|(?:npx|bunx)(?![\w-]))/gi;

  let match;
  while ((match = managerPatterns.exec(input)) !== null) {
    // Extract from the manager start to the next logical boundary (;, &&, ||)
    let endIdx = match.index + match[0].length;
    let depth = 0;
    let inQuote = false;
    let quoteChar = '';

    while (endIdx < input.length) {
      const char = input[endIdx];

      // Handle quotes
      if ((char === '"' || char === "'" || char === '`') && input[endIdx - 1] !== '\\') {
        if (!inQuote) {
          inQuote = true;
          quoteChar = char;
        } else if (char === quoteChar) {
          inQuote = false;
        }
      }

      // If not in quote, check for command terminators
      if (!inQuote) {
        if (
          char === ';' ||
          (char === '&' && input[endIdx + 1] === '&') ||
          (char === '|' && input[endIdx + 1] === '|')
        ) {
          break;
        }
      }

      endIdx++;
    }

    commands.push(input.substring(match.index, endIdx).trim());
  }

  return commands;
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
    if (t === '--') break;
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
 * Parse a single install command into manager and tokens.
 */
function parseCommand(input: string): CommandParse {
  const tokens = tokenize(input);

  if (tokens.length === 0) {
    return { manager: null, tokens: [] };
  }

  const runner = parseRunner(tokens);
  if (runner) {
    return runner;
  }

  // Find the manager and skip flags
  let manager: string | null = null;
  let packageTokensStart = 0;

  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];

    // Identify manager
    if (!manager) {
      if (token === 'npm') {
        // npm i, npm install, or npm add
        if (
          i + 1 < tokens.length &&
          (tokens[i + 1] === 'i' || tokens[i + 1] === 'install' || tokens[i + 1] === 'add')
        ) {
          manager = 'npm';
          packageTokensStart = i + 2;
          i++; // Skip the subcommand
          continue;
        }
      } else if (token === 'pnpm') {
        if (i + 1 < tokens.length && (tokens[i + 1] === 'add' || tokens[i + 1] === 'install')) {
          manager = 'pnpm';
          packageTokensStart = i + 2;
          i++;
          continue;
        }
      } else if (token === 'yarn') {
        if (i + 1 < tokens.length && tokens[i + 1] === 'add') {
          manager = 'yarn';
          packageTokensStart = i + 2;
          i++;
          continue;
        }
      } else if (token === 'bun') {
        if (i + 1 < tokens.length && tokens[i + 1] === 'add') {
          manager = 'bun';
          packageTokensStart = i + 2;
          i++;
          continue;
        }
      }
    }

    // If we have a manager, skip flags
    if (manager && i >= packageTokensStart) {
      if (token.startsWith('-')) {
        // Skip flag
        if (token === '-D' || token === '--save-dev' || token === '-E' || token === '-g') {
          continue;
        }
        // Skip flag with value
        if (token === '--registry' && i + 1 < tokens.length) {
          i++; // Skip the value
          continue;
        }
      }
    }
  }

  if (!manager) {
    return { manager: null, tokens: [] };
  }

  return {
    manager,
    tokens: tokens
      .slice(packageTokensStart)
      .filter((t) => !t.startsWith('-') && t !== '--registry'),
  };
}

/**
 * Tokenize a command string, respecting quotes.
 */
function tokenize(input: string): string[] {
  const tokens: string[] = [];
  let current = '';
  let inQuote = false;
  let quoteChar = '';

  for (let i = 0; i < input.length; i++) {
    const char = input[i];

    // Handle quotes
    if ((char === '"' || char === "'" || char === '`') && input[i - 1] !== '\\') {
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

    // Handle whitespace outside quotes
    if (!inQuote && (char === ' ' || char === '\t' || char === '\n')) {
      if (current) {
        tokens.push(current);
        current = '';
      }
      continue;
    }

    current += char;
  }

  if (current) {
    tokens.push(current);
  }

  return tokens;
}

interface TokenClassification {
  type: 'package' | 'skipped' | 'noise';
  value?: string;
  reason?: 'local-path' | 'git-url' | 'tarball' | 'file:';
}

/**
 * Classify a token: package spec, skipped form, or noise.
 */
function classifyToken(token: string): TokenClassification {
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
