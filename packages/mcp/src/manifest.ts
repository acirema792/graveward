/**
 * Reads a manifest from disk with a size cap, so an agent cannot make the server load a huge file.
 */

import { readFile, stat } from 'node:fs/promises';

export const MAX_MANIFEST_BYTES = 5 * 1024 * 1024;

export async function readManifest(absolutePath: string): Promise<string> {
  const info = await stat(absolutePath);
  if (!info.isFile()) {
    throw new Error('not a regular file');
  }
  if (info.size > MAX_MANIFEST_BYTES) {
    throw new Error(`file is larger than ${MAX_MANIFEST_BYTES / (1024 * 1024)} MB`);
  }
  return readFile(absolutePath, 'utf8');
}
