/** Shareable URL: the input travels in the fragment as `#input=…`. Pure and total. */
export const MAX_SHARE_BYTES = 4096;
const PREFIX = '#input=';

export function byteLength(s: string): number {
  return new TextEncoder().encode(s).length;
}

export function tooLargeToShare(input: string): boolean {
  return byteLength(input) > MAX_SHARE_BYTES;
}

/** The hash for an input, or null when it is larger than 4 KB (or cannot be encoded). */
export function encodeHash(input: string): string | null {
  if (tooLargeToShare(input)) return null;
  try {
    return PREFIX + encodeURIComponent(input);
  } catch {
    return null;
  }
}

/** The input carried by a hash, or null when the hash holds none. Never throws. */
export function decodeHash(hash: string): string | null {
  if (!hash.startsWith(PREFIX)) return null;
  try {
    return decodeURIComponent(hash.slice(PREFIX.length));
  } catch {
    return null;
  }
}

export function isInputHash(hash: string): boolean {
  return hash.startsWith(PREFIX);
}
