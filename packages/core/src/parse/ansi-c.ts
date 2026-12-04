/**
 * Bash ANSI-C quoting: `$'...'` is one word whose backslash escapes are decoded (`$'a\x62'` is
 * `ab`). Pure string functions: no Node built-ins, runs in the browser.
 */

const SIMPLE: Record<string, string> = {
  a: '\x07',
  b: '\b',
  e: '\x1b',
  E: '\x1b',
  f: '\f',
  n: '\n',
  r: '\r',
  t: '\t',
  v: '\v',
  '\\': '\\',
  "'": "'",
  '"': '"',
  '?': '?',
};

/** True when `text[at]` opens an ANSI-C string: a `$` directly followed by a single quote. */
export function opensAnsiC(text: string, at: number): boolean {
  return text[at] === '$' && text[at + 1] === "'";
}

/** Index of the `'` that closes the ANSI-C string whose opening quote is at `quoteAt`, or -1. */
export function ansiCEnd(text: string, quoteAt: number): number {
  for (let i = quoteAt + 1; i < text.length; i++) {
    if (text[i] === '\\') i++;
    else if (text[i] === "'") return i;
  }
  return -1;
}

/** The text of an ANSI-C string body (between the quotes) with its escapes decoded. */
export function decodeAnsiC(body: string): string {
  return body.replace(
    /\\(?:([0-7]{1,3})|x([0-9a-fA-F]{1,2})|u([0-9a-fA-F]{1,4})|U([0-9a-fA-F]{1,8})|(.))/gs,
    (whole, oct, hex, u4, u8, ch) => {
      if (oct !== undefined) return String.fromCharCode(parseInt(oct, 8) & 0xff);
      if (hex !== undefined) return String.fromCharCode(parseInt(hex, 16));
      const code = parseInt(u4 ?? u8 ?? '', 16);
      if (u4 !== undefined || u8 !== undefined) {
        return code <= 0x10ffff ? String.fromCodePoint(code) : whole;
      }
      return Object.hasOwn(SIMPLE, ch) ? SIMPLE[ch] : whole;
    }
  );
}
