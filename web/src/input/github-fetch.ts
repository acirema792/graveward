/**
 * Resolve a GitHub repository to the text of its package-lock.json, or failing that its
 * pnpm-lock.yaml, yarn.lock or package.json (in that order), from the default branch
 * (raw.githubusercontent.com serves CORS headers).
 * The returned text goes back through detect(); nothing is parsed here.
 */
import { looksLikePnpmLock, looksLikeYarnLock } from './lockfile-markers';

/** Files tried in order. package-lock.json stays first so recorded demos do not change. */
export const MANIFEST_FILES = [
  'package-lock.json',
  'pnpm-lock.yaml',
  'yarn.lock',
  'package.json',
] as const;
export type ManifestFile = (typeof MANIFEST_FILES)[number];

export interface GithubManifest {
  ok: true;
  file: ManifestFile;
  text: string;
  url: string;
}

export interface GithubMissing {
  ok: false;
  message: string;
}

export type FetchLike = (
  url: string,
  init?: { signal?: AbortSignal }
) => Promise<{
  ok: boolean;
  status: number;
  text(): Promise<string>;
}>;

function isGenuine(file: ManifestFile, text: string): boolean {
  if (file === 'pnpm-lock.yaml') return looksLikePnpmLock(text);
  if (file === 'yarn.lock') return looksLikeYarnLock(text);
  return true;
}

export function rawUrl(owner: string, repo: string, file: string): string {
  return `https://raw.githubusercontent.com/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/HEAD/${file}`;
}

export async function fetchGithubManifest(
  owner: string,
  repo: string,
  fetchImpl: FetchLike,
  signal?: AbortSignal
): Promise<GithubManifest | GithubMissing> {
  for (const file of MANIFEST_FILES) {
    const url = rawUrl(owner, repo, file);
    try {
      const res = await fetchImpl(url, { signal });
      if (res.ok) {
        const text = await res.text();
        // A 200 that is not the lockfile it claims to be (an HTML page, an empty file) is not it.
        if (isGenuine(file, text)) return { ok: true, file, text, url };
      }
    } catch (error) {
      // Cancelling is not a missing file: let the caller see the abort.
      if (signal?.aborted) throw error;
    }
  }
  return {
    ok: false,
    message: `Neither package-lock.json nor package.json exists on the default branch of ${owner}/${repo}, and neither does pnpm-lock.yaml or yarn.lock (or GitHub could not be reached). Check the URL, or paste the file contents instead.`,
  };
}
