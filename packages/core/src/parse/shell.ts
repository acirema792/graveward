/**
 * Just enough shell parsing to tell where a package manager is actually run.
 * `stripHeredocs` drops heredoc bodies; `findManagerCalls` returns the text of every command that
 * starts with a package manager or runner, at a command position only. Words inside the arguments
 * of echo, printf, git commit and so on are not command positions.
 * Pure string functions: no Node built-ins, runs in the browser.
 */

import { ansiCEnd, decodeAnsiC, opensAnsiC } from './ansi-c.js';
import { ScanBudget, XARGS_MARK, maskSubstitutions, scanBudget } from './dynamic.js';
import { Assignments } from './variables.js';

const MAX_DEPTH = 4;

/**
 * Reads shell text one character at a time and keeps track of quotes and comments. A `#` that
 * starts a word (at the start, or after whitespace or one of `;&|()<>`) outside quotes begins a
 * comment that runs to the end of the line; quotes inside a comment open nothing.
 */
class ShellScan {
  quote = '';
  comment = false;
  pos = 0;
  private boundary = true;
  private ansi = false; // inside $'...', where a backslash escapes the next character
  private dollar = false; // the character just read was an unescaped `$`
  constructor(readonly text: string) {}

  /** Read one character (two for a backslash escape). */
  step(): void {
    const ch = this.text[this.pos++];
    const afterDollar = this.dollar;
    this.dollar = ch === '$' && !this.quote && !this.comment;
    if (this.comment) {
      if (ch === '\n') {
        this.comment = false;
        this.boundary = true;
      }
    } else if (this.quote) {
      if (ch === '\\' && (this.quote === '"' || this.ansi)) this.pos++;
      else if (ch === this.quote) this.quote = '';
      this.boundary = false;
    } else if (ch === '\\') {
      this.pos++;
      this.boundary = false;
    } else if (ch === '"' || ch === "'") {
      this.quote = ch;
      this.ansi = ch === "'" && afterDollar;
      this.boundary = false;
    } else if (ch === '#' && this.boundary) {
      this.comment = true;
    } else {
      this.boundary = /[\s;&|()<>]/.test(ch);
    }
  }

  /** True when index `idx`, asked in increasing order, is outside quotes and comments. */
  outsideAt(idx: number): boolean {
    while (this.pos < idx) this.step();
    return !this.quote && !this.comment;
  }
}

/** `text` without its comments. The newline that ends a comment stays. */
export function stripComments(text: string): string {
  if (!text.includes('#')) return text;
  const scan = new ShellScan(text);
  const out: string[] = [];
  while (scan.pos < text.length) {
    const start = scan.pos;
    scan.step();
    if (!scan.comment) out.push(text.slice(start, scan.pos));
  }
  return out.join('');
}

/**
 * Remove heredoc bodies and their terminator lines (<<EOF, <<'EOF', <<"EOF", <<-EOF). The line
 * that starts the heredoc stays. A heredoc without a terminator is left alone, so a stray `<<`
 * can never hide the commands after it.
 */
export function stripHeredocs(command: string): string {
  const lines = command.split('\n');
  const out: string[] = [];
  // Delimiters with no terminator line after some point have none after any later point either.
  const unterminated = new Set<string>();
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    out.push(line);
    let next = i + 1;
    const marker = /(?<!<)<<(?!<)(-?)\s*(?:'([^']+)'|"([^"]+)"|\\?([A-Za-z_][\w.-]*))/g;
    const quotes = new ShellScan(line);
    let m: RegExpExecArray | null;
    while ((m = marker.exec(line)) !== null) {
      if (!quotes.outsideAt(m.index)) continue;
      const dash = m[1] === '-';
      const delimiter = m[2] ?? m[3] ?? m[4];
      const key = (dash ? '-' : '') + delimiter;
      if (unterminated.has(key)) continue;
      let end = -1;
      for (let k = next; k < lines.length; k++) {
        const text = lines[k].replace(/\r$/, '');
        if ((dash ? text.replace(/^\t+/, '') : text) === delimiter) {
          end = k;
          break;
        }
      }
      if (end !== -1) next = end + 1;
      else unterminated.add(key);
    }
    i = next;
  }
  return out.join('\n');
}

/** Split on newline, `;`, `|`, `&`, `(`, `)` and backtick outside quotes. Keeps `2>&1` and `&>` whole. */
function splitCommands(input: string): string[] {
  const parts: string[] = [];
  let current = '';
  let quote = '';
  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (quote) {
      if (ch === '\\' && quote === '"') {
        current += ch + (input[++i] ?? '');
        continue;
      }
      if (ch === quote) quote = '';
      current += ch;
      continue;
    }
    if (ch === '\\') {
      current += ch + (input[++i] ?? '');
      continue;
    }
    if (opensAnsiC(input, i)) {
      const end = ansiCEnd(input, i + 1);
      const stop = end === -1 ? input.length : end + 1;
      current += input.slice(i, stop);
      i = stop - 1;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      current += ch;
      continue;
    }
    if (ch === '&' && (input[i - 1] === '>' || input[i - 1] === '<' || input[i + 1] === '>')) {
      current += ch;
      continue;
    }
    if (';\n|&()`'.includes(ch)) {
      parts.push(current);
      current = '';
      continue;
    }
    current += ch;
  }
  parts.push(current);
  return parts.map((p) => p.trim()).filter(Boolean);
}

/** Words of a string with quotes removed (and, inside double quotes, `\$` and `\"` unescaped). */
function unquotedWords(text: string): string[] {
  const out: string[] = [];
  const re = /\$'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)"|'([^']*)'|(\S+)/gs;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    out.push(
      m[1] !== undefined
        ? decodeAnsiC(m[1])
        : m[2] !== undefined
          ? m[2].replace(/\\([$`"\\])/g, '$1') // the shell drops these backslashes inside "..."
          : (m[3] ?? m[4])
    );
  }
  return out;
}

// Shell keywords that can come before the command without changing what runs.
const KEYWORD = /^(?:then|do|else|elif|if|while|until|!|\{)(?=\s)\s*/;
const ASSIGNMENT = /^[A-Za-z_]\w*=(?:"[^"]*"|'[^']*'|\S*)\s*/;
// One shell word (quotes and escapes kept) and the whitespace after it.
const WORD = /^(?:"(?:[^"\\]|\\.)*"|'[^']*'|\\.|[^\s"'\\])+\s*/;

interface Wrapper {
  /** Short flags that take a value as the next word (`-u root`). */
  short: string;
  /** Long flags that take a value as the next word (`--user root`; `--user=root` is one word). */
  long: string[];
  /** Words after the options that belong to the wrapper (the DURATION of `timeout`). */
  positional?: number;
}

// Commands that run the next command: what they take before it.
const WRAPPERS: Record<string, Wrapper> = {
  sudo: {
    short: 'ugUCDhprtTR',
    long: ['user', 'group', 'other-user', 'close-from', 'chdir', 'host', 'prompt', 'role', 'type'],
  },
  env: { short: 'uCS', long: ['unset', 'chdir', 'split-string'] },
  command: { short: '', long: [] },
  corepack: { short: '', long: [] },
  exec: { short: 'a', long: [] },
  nohup: { short: '', long: [] },
  nice: { short: 'n', long: ['adjustment'] },
  time: { short: 'fo', long: ['format', 'output'] },
  timeout: { short: 'sk', long: ['signal', 'kill-after'], positional: 1 },
  xargs: {
    short: 'nIPLdEsa',
    long: ['max-args', 'max-procs', 'max-lines', 'delimiter', 'eof', 'max-chars', 'arg-file'],
  },
};

/** A shell word as the shell reads it: quotes and escaping backslashes removed (`n"p"m` is `npm`). */
function unquoteWord(word: string): string {
  return word.replace(/"((?:[^"\\]|\\.)*)"|'([^']*)'|\\(.)/g, (_m, d, s, e) => d ?? s ?? e);
}

/** The command name of a word: quotes removed, directory dropped. */
function baseName(word: string): string {
  const bare = unquoteWord(word.trim());
  return bare.slice(bare.lastIndexOf('/') + 1);
}

/** Split off the first word of `text`: [word, rest after it and its whitespace]. */
function takeWord(text: string): [string, string] | undefined {
  const m = WORD.exec(text);
  return m ? [m[0].trim(), text.slice(m[0].length)] : undefined;
}

/**
 * Skip the options (and values, and positionals) of a wrapper. Returns the text of the command it
 * runs, or '' when the wrapper does not run one (`command -v npm` only looks the name up).
 */
function skipWrapperArguments(name: string, wrapper: Wrapper, text: string): string {
  let rest = text;
  for (;;) {
    const taken = takeWord(rest);
    if (!taken || !taken[0].startsWith('-') || taken[0] === '-') break;
    const [word, after] = taken;
    rest = after;
    if (word === '--') break;
    if (name === 'command' && /^-[a-zA-Z]*[vV]/.test(word)) return '';
    const long = /^--([\w-]+)$/.exec(word);
    const cluster = /^-([A-Za-z]+)$/.exec(word);
    const takesValue = long
      ? wrapper.long.includes(long[1])
      : cluster !== null && wrapper.short.includes(cluster[1].slice(-1));
    if (takesValue) rest = takeWord(rest)?.[1] ?? '';
  }
  for (let i = 0; i < (wrapper.positional ?? 0); i++) rest = takeWord(rest)?.[1] ?? '';
  return rest;
}

/**
 * Remove what comes before the command: shell keywords, VAR=value assignments, and wrapper
 * commands (sudo, env, nice, timeout, xargs, ...) with their options. A wrapper may be given by
 * path (`/usr/bin/env`). `xargs` is true when one of the wrappers was xargs, which adds names.
 */
function stripLeading(command: string): { command: string; xargs: boolean } {
  let rest = command;
  let xargs = false;
  for (;;) {
    const m = KEYWORD.exec(rest) ?? ASSIGNMENT.exec(rest);
    if (m) {
      rest = rest.slice(m[0].length);
      continue;
    }
    const taken = takeWord(rest);
    const name = taken ? baseName(taken[0]) : '';
    if (!taken || !Object.hasOwn(WRAPPERS, name)) return { command: rest, xargs };
    if (name === 'xargs') xargs = true;
    rest = skipWrapperArguments(name, WRAPPERS[name], taken[1]);
  }
}

/** `text` with its first word unquoted; the rest is kept as written. */
function unquoteCommandWord(text: string): string {
  const taken = takeWord(text);
  if (!taken || !/["'\\]/.test(taken[0])) return text;
  const word = unquoteWord(taken[0]);
  // A quoted string with spaces is one command name, not a command line.
  return /\s/.test(word) ? text : word + text.slice(taken[0].length);
}

// `pnpm@9` is how corepack takes a version: `corepack pnpm@9 add x`.
const RUNNER = /^(?:\S*\/)?(npm|pnpm|yarn|bun|bunx|npx)(?:@\S*)?(?=\s|$)/;
const SHELL = /^(?:\S*\/)?(?:sh|bash|zsh|dash)(?=\s)/;

/**
 * The text of each command that starts with a package manager or runner, with a leading path,
 * wrapper commands and assignments removed. Commands run through `sh -c`, `eval` or `$(...)` are
 * searched too.
 */
export function findManagerCalls(input: string, depth = 0): string[] {
  return findCalls(input, depth, scanBudget(input.length));
}

function findCalls(input: string, depth: number, budget: ScanBudget): string[] {
  if (depth > MAX_DEPTH) return [];
  const found: string[] = [];
  // The commands inside `$(...)` and backticks are searched in the same pass, after the outer one.
  const texts = [input];
  for (let t = 0; t < texts.length; t++) {
    const { masked, inners } = maskSubstitutions(stripComments(stripHeredocs(texts[t])), budget);
    texts.push(...inners);
    const assigned = new Assignments(masked);
    for (const written of splitCommands(masked)) {
      const part = assigned.apply(written);
      // The shell removes quotes and backslashes from the command word: `\npm`, `'npm'` and
      // `n"pm"` all run npm.
      const leading = stripLeading(part);
      const command = unquoteCommandWord(leading.command);
      const runner = RUNNER.exec(command);
      if (runner) {
        // xargs appends the names it reads from its input: mark the place where they go.
        const tail = leading.xargs ? ` ${XARGS_MARK}` : '';
        found.push(runner[1] + command.slice(runner[0].length) + tail);
      } else if (SHELL.test(command)) {
        const words = unquotedWords(command);
        const flag = words.findIndex((w) => /^-[A-Za-z]*c[A-Za-z]*$/.test(w));
        if (flag !== -1 && words[flag + 1] !== undefined) {
          found.push(...findCalls(words[flag + 1], depth + 1, budget));
        }
      } else if (/^eval(?=\s)/.test(command)) {
        found.push(...findCalls(unquotedWords(command).slice(1).join(' '), depth + 1, budget));
      }
    }
  }
  return found;
}
