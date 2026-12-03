/**
 * Just enough shell parsing to tell where a package manager is actually run.
 * `stripHeredocs` drops heredoc bodies; `findManagerCalls` returns the text of every command that
 * starts with a package manager or runner, at a command position only. Words inside the arguments
 * of echo, printf, git commit and so on are not command positions.
 * Pure string functions: no Node built-ins, runs in the browser.
 */

const MAX_DEPTH = 4;

/** True when index `idx` of `line` is outside single and double quotes. */
function outsideQuotes(line: string, idx: number): boolean {
  let quote = '';
  for (let i = 0; i < idx; i++) {
    const ch = line[i];
    if (quote) {
      if (ch === '\\' && quote === '"') i++;
      else if (ch === quote) quote = '';
    } else if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (ch === '\\') {
      i++;
    }
  }
  return !quote;
}

/**
 * Remove heredoc bodies and their terminator lines (<<EOF, <<'EOF', <<"EOF", <<-EOF). The line
 * that starts the heredoc stays. A heredoc without a terminator is left alone, so a stray `<<`
 * can never hide the commands after it.
 */
export function stripHeredocs(command: string): string {
  const lines = command.split('\n');
  const out: string[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    out.push(line);
    let next = i + 1;
    const marker = /(?<!<)<<(?!<)(-?)\s*(?:'([^']+)'|"([^"]+)"|\\?([A-Za-z_][\w.-]*))/g;
    let m: RegExpExecArray | null;
    while ((m = marker.exec(line)) !== null) {
      if (!outsideQuotes(line, m.index)) continue;
      const dash = m[1] === '-';
      const delimiter = m[2] ?? m[3] ?? m[4];
      let end = -1;
      for (let k = next; k < lines.length; k++) {
        const text = lines[k].replace(/\r$/, '');
        if ((dash ? text.replace(/^\t+/, '') : text) === delimiter) {
          end = k;
          break;
        }
      }
      if (end !== -1) next = end + 1;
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

/** Words of a string with quotes removed. */
function unquotedWords(text: string): string[] {
  const out: string[] = [];
  const re = /"((?:[^"\\]|\\.)*)"|'([^']*)'|(\S+)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) out.push(m[1] ?? m[2] ?? m[3]);
  return out;
}

// Words that can come before the command without changing what runs.
const KEYWORD = /^(?:then|do|else|elif|if|while|until|time|nohup|command|exec|!|\{)(?=\s)\s*/;
const ASSIGNMENT = /^[A-Za-z_]\w*=(?:"[^"]*"|'[^']*'|\S*)\s*/;
const WRAPPER = /^(?:sudo|env)(?=\s)\s*/;
const WRAPPER_FLAG_VALUE = /^-[ugUCDhprtT]\s+\S+\s*/;
const WRAPPER_FLAG = /^--?[A-Za-z][\w-]*(?:=\S*)?\s*/;

/** Remove sudo, env, assignments and shell keywords from the front of a command. */
function stripLeading(command: string): string {
  let rest = command;
  let wrapped = false;
  for (;;) {
    let m = KEYWORD.exec(rest) ?? ASSIGNMENT.exec(rest);
    if (!m && (m = WRAPPER.exec(rest))) wrapped = true;
    if (!m && wrapped) m = WRAPPER_FLAG_VALUE.exec(rest) ?? WRAPPER_FLAG.exec(rest);
    if (!m) return rest;
    rest = rest.slice(m[0].length);
  }
}

const RUNNER = /^(?:\S*\/)?(npm|pnpm|yarn|bun|bunx|npx)(?=\s|$)/;
const SHELL = /^(?:\S*\/)?(?:sh|bash|zsh|dash)(?=\s)/;

/**
 * The text of each command that starts with a package manager or runner, with a leading path,
 * sudo, env and assignments removed. Commands run through `sh -c`, `eval` or `$(...)` are
 * searched too.
 */
export function findManagerCalls(input: string, depth = 0): string[] {
  if (depth > MAX_DEPTH) return [];
  const found: string[] = [];
  for (const part of splitCommands(stripHeredocs(input))) {
    const command = stripLeading(part);
    const runner = RUNNER.exec(command);
    if (runner) {
      found.push(runner[1] + command.slice(runner[0].length));
    } else if (SHELL.test(command)) {
      const words = unquotedWords(command);
      const flag = words.findIndex((w) => /^-[A-Za-z]*c[A-Za-z]*$/.test(w));
      if (flag !== -1 && words[flag + 1] !== undefined) {
        found.push(...findManagerCalls(words[flag + 1], depth + 1));
      }
    } else if (/^eval(?=\s)/.test(command)) {
      found.push(...findManagerCalls(unquotedWords(command).slice(1).join(' '), depth + 1));
    } else if (/^(?:echo|printf)(?=\s)/.test(command)) {
      // The text is not run, but $(...) and backticks inside double quotes are.
      for (const sub of command.matchAll(/\$\(([^()]*)\)|`([^`]*)`/g)) {
        found.push(...findManagerCalls(sub[1] ?? sub[2], depth + 1));
      }
    }
  }
  return found;
}
