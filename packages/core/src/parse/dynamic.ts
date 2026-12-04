/**
 * Parts of a command line whose text the hook cannot read: `$(...)`, backticks, an `xargs` call
 * that appends names from its input. They are replaced by one marker character each, so the
 * words around them stay in place and the install parser can report them. Brace lists (`{a,b}`)
 * are expanded here too. Pure string functions: no Node built-ins, runs in the browser.
 */

export const SUBSTITUTION_MARK = '\uE000';
export const BACKTICK_MARK = '\uE001';
export const XARGS_MARK = '\uE002';
export const VARIABLE_MARK = '\uE003';

const REASONS: Record<string, string> = {
  [SUBSTITUTION_MARK]: 'command substitution',
  [BACKTICK_MARK]: 'backticks',
  [XARGS_MARK]: 'xargs',
  [VARIABLE_MARK]: 'variable',
};

/** Why the names in `word` are unknown, or undefined when the word has no marker. */
export function dynamicReason(word: string): string | undefined {
  for (const ch of word) if (Object.hasOwn(REASONS, ch)) return REASONS[ch];
  return undefined;
}

/** Longest command the hook reads. Past this it does not parse and reports a blind install. */
export const MAX_COMMAND_LENGTH = 64 * 1024;

/**
 * How many characters the substitution scans may read in total, as a multiple of the command
 * length. Each `$(...)` is scanned to its closing paren, so nesting n levels deep costs about n
 * times the length: the budget allows 32 levels. It also stops runs of unclosed `$(` and
 * backticks, whose scans each run to the end of the text.
 */
const SCAN_BUDGET_FACTOR = 32;

/** Raised when a command is too deeply nested or too tangled to scan in bounded time. */
export class ParseLimitError extends Error {}

/** Characters the substitution scans may still read; shared by every scan of one command. */
export interface ScanBudget {
  left: number;
}

export function scanBudget(commandLength: number): ScanBudget {
  return { left: SCAN_BUDGET_FACTOR * commandLength + 1024 };
}

/** Pay for a scan that read `text` from `start` up to `end` (-1: to the end); throws when spent. */
function spend(budget: ScanBudget, text: string, start: number, end: number): void {
  budget.left -= (end === -1 ? text.length : end) - start;
  if (budget.left < 0) throw new ParseLimitError('command too deeply nested');
}

/** Index of the `)` that closes a `$(` whose contents start at `start`, or -1. */
function closingParen(text: string, start: number): number {
  let depth = 1;
  for (let i = start; i < text.length; i++) {
    const ch = text[i];
    if (ch === '\\') {
      i++;
    } else if (ch === "'" || ch === '"') {
      for (i++; i < text.length && text[i] !== ch; i++) if (ch === '"' && text[i] === '\\') i++;
    } else if (ch === '(') {
      depth++;
    } else if (ch === ')' && --depth === 0) {
      return i;
    }
  }
  return -1;
}

/** Index of the backtick that closes one whose contents start at `start`, or -1. */
function closingBacktick(text: string, start: number): number {
  for (let i = start; i < text.length; i++) {
    if (text[i] === '\\') i++;
    else if (text[i] === '`') return i;
  }
  return -1;
}

/**
 * Replace every `$(...)` and backtick substitution outside single quotes with a marker. `inners`
 * are the commands inside them, which the shell runs. `$((...))` is arithmetic and stays.
 */
export function maskSubstitutions(
  text: string,
  budget: ScanBudget = scanBudget(text.length)
): { masked: string; inners: string[] } {
  const inners: string[] = [];
  let masked = '';
  let single = false;
  let double = false;
  let ansi = false; // inside $'...', where a backslash escapes the next character
  let dollarAt = -2; // index of the last `$` that was not escaped
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '$') dollarAt = i;
    if (single) {
      if (ansi && ch === '\\') {
        masked += ch + (text[++i] ?? '');
        continue;
      }
      single = ch !== "'";
    } else if (ch === '\\') {
      masked += ch + (text[++i] ?? '');
      continue;
    } else if (ch === "'" && !double) {
      single = true;
      ansi = dollarAt === i - 1;
    } else if (ch === '"') {
      double = !double;
    } else if (ch === '$' && text[i + 1] === '(' && text[i + 2] !== '(') {
      const end = closingParen(text, i + 2);
      spend(budget, text, i + 2, end);
      if (end !== -1) {
        inners.push(text.slice(i + 2, end));
        masked += SUBSTITUTION_MARK;
        i = end;
        continue;
      }
    } else if (ch === '`') {
      const end = closingBacktick(text, i + 1);
      spend(budget, text, i + 1, end);
      if (end !== -1) {
        inners.push(text.slice(i + 1, end).replace(/\\`/g, '`'));
        masked += BACKTICK_MARK;
        i = end;
        continue;
      }
    }
    masked += ch;
  }
  return { masked, inners };
}

const MAX_WORDS = 64;
const SEQUENCE = /^(?:-?\d+|[A-Za-z])\.\.(?:-?\d+|[A-Za-z])(?:\.\.-?\d+)?$/;

/** The index of the `}` that closes the `{` at `start`, and the top-level commas between them. */
function braceGroup(word: string, start: number): { end: number; commas: number[] } | undefined {
  const commas: number[] = [];
  let depth = 0;
  for (let i = start; i < word.length; i++) {
    const ch = word[i];
    if (ch === '\\') i++;
    else if (ch === '{') depth++;
    else if (ch === '}' && --depth === 0) return { end: i, commas };
    else if (ch === ',' && depth === 1) commas.push(i);
  }
  return undefined;
}

/**
 * The words `word` expands to (`[word]` when it has no brace list), or undefined when the
 * expansion is a sequence (`{1..3}`) or has more than 64 words and is not worth listing.
 */
export function expandBraces(word: string): string[] | undefined {
  for (let start = word.indexOf('{'); start !== -1; start = word.indexOf('{', start + 1)) {
    if (word[start - 1] === '$') continue; // ${VAR} is a parameter, not a list
    const group = braceGroup(word, start);
    if (!group) continue;
    const body = word.slice(start + 1, group.end);
    if (group.commas.length === 0) {
      if (SEQUENCE.test(body)) return undefined;
      continue;
    }
    const bounds = [start, ...group.commas, group.end];
    const tails = expandBraces(word.slice(group.end + 1));
    if (!tails) return undefined;
    const out: string[] = [];
    for (let k = 0; k + 1 < bounds.length; k++) {
      const alternatives = expandBraces(word.slice(bounds[k] + 1, bounds[k + 1]));
      if (!alternatives) return undefined;
      for (const a of alternatives) for (const t of tails) out.push(word.slice(0, start) + a + t);
      if (out.length > MAX_WORDS) return undefined;
    }
    return out;
  }
  return [word];
}
