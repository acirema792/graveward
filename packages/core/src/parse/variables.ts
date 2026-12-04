/**
 * Variables assigned earlier on the same command line: `PKGS=expresss; npm i $PKGS`. Only plain
 * literal values are remembered, and only where the assignment surely ran in the same shell as
 * the use (no pipes, subshells or background jobs). Anything else leaves `$PKGS` in place, and
 * the install parser reports it as unreadable. Pure string functions: no Node built-ins.
 */

// One assignment: NAME=value, the value bare or in quotes.
const ASSIGNMENT = /([A-Za-z_]\w*)(\+?)=("[^"]*"|'[^']*'|[^\s"'\\]*)\s*/y;
// Words that can change a variable without an assignment (`source` and `.` run a file that may).
const SETTERS =
  /^(?:read|unset|declare|typeset|local|mapfile|readarray|for|select|getopts|eval|source|\.)(?=\s|$)/;
// Characters that make a value more than a plain string once it is pasted into a command.
const NOT_LITERAL = /[$`\\'"\uE000-\uF8FF;&|<>(){}\n\t#*?~!]/;
// A pipe, a subshell or a background job runs its assignments in another shell.
const OTHER_SHELL = /[|()]|(?<![&>])&(?![&>])/;

export class Assignments {
  private readonly vars = new Map<string, string>();
  private readonly usable: boolean;

  /** `masked` is the whole command text: with a pipe or subshell in it, nothing is remembered. */
  constructor(masked: string) {
    this.usable = !OTHER_SHELL.test(masked);
  }

  /** Learn from one command of the line. Returns the command with known variables filled in. */
  apply(part: string): string {
    const filled = this.fill(part);
    const m = /^(?:export\s+)?(?=[A-Za-z_]\w*\+?=)/.exec(filled);
    if (!m) {
      if (SETTERS.test(filled)) this.vars.clear();
      return filled;
    }
    let at = m[0].length;
    const found: Array<[string, string, string]> = [];
    for (;;) {
      ASSIGNMENT.lastIndex = at;
      const a = ASSIGNMENT.exec(filled);
      if (!a) break;
      found.push([a[1], a[2], a[3].replace(/^(["'])(.*)\1$/s, '$2')]);
      at = ASSIGNMENT.lastIndex;
    }
    // Only a command that is nothing but assignments sets variables in this shell.
    const pure = at >= filled.length;
    for (const [name, plus, value] of found) {
      if (pure && this.usable && !plus && !NOT_LITERAL.test(value)) this.vars.set(name, value);
      else this.vars.delete(name);
    }
    return filled;
  }

  /** `text` with `$NAME` and `${NAME}` replaced by their known values, outside single quotes. */
  private fill(text: string): string {
    if (this.vars.size === 0) return text;
    let out = '';
    let single = false;
    let double = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (single) {
        single = ch !== "'";
      } else if (ch === '\\') {
        out += ch + (text[++i] ?? '');
        continue;
      } else if (ch === "'" && !double) {
        single = true;
      } else if (ch === '"') {
        double = !double;
      } else if (ch === '$') {
        const ref = /^\$(?:([A-Za-z_]\w*)|\{([A-Za-z_]\w*)\})/.exec(text.slice(i));
        const value = ref ? this.vars.get(ref[1] ?? ref[2]) : undefined;
        if (ref && value !== undefined) {
          out += value;
          i += ref[0].length - 1;
          continue;
        }
      }
      out += ch;
    }
    return out;
  }
}
