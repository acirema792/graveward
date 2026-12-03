/**
 * Remove Markdown code fences (2 to 4 backticks, with an optional language tag)
 * and surrounding whitespace from pasted text. Pure and total.
 */
export function stripFences(raw: string): string {
  let text = String(raw ?? '')
    .replace(/\r\n/g, '\n')
    .trim();
  for (let i = 0; i < 3; i++) {
    const m = /^(`{2,4})[^\n`]*\n([\s\S]*?)\n?\1[ \t]*$/.exec(text);
    if (!m) break;
    text = m[2].trim();
  }
  return text;
}
