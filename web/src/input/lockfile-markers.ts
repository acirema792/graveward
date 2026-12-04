/** How to tell pasted pnpm-lock.yaml and yarn.lock text from anything else. */

/** A pnpm lockfile declares its version and has a `packages:` section. */
export function looksLikePnpmLock(text: string): boolean {
  return /^lockfileVersion\s*:/m.test(text) && /^packages\s*:\s*$/m.test(text);
}

/** yarn classic starts with `# yarn lockfile v1`; berry has a `__metadata:` block. */
export function looksLikeYarnLock(text: string): boolean {
  return /^(?:# yarn lockfile v1|__metadata:)\s*$/m.test(text);
}
