/**
 * Resolve a GitHub repository to the text of its package-lock.json, or failing that its
 * package.json, from the default branch (raw.githubusercontent.com serves CORS headers).
 * The returned text goes back through detect(); nothing is parsed here.
 */
export interface GithubManifest {
  ok: true;
  file: 'package-lock.json' | 'package.json';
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

export function rawUrl(owner: string, repo: string, file: string): string {
  return `https://raw.githubusercontent.com/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/HEAD/${file}`;
}

export async function fetchGithubManifest(
  owner: string,
  repo: string,
  fetchImpl: FetchLike,
  signal?: AbortSignal
): Promise<GithubManifest | GithubMissing> {
  for (const file of ['package-lock.json', 'package.json'] as const) {
    const url = rawUrl(owner, repo, file);
    try {
      const res = await fetchImpl(url, { signal });
      if (res.ok) return { ok: true, file, text: await res.text(), url };
    } catch (error) {
      // Cancelling is not a missing file: let the caller see the abort.
      if (signal?.aborted) throw error;
    }
  }
  return {
    ok: false,
    message: `Neither package-lock.json nor package.json exists on the default branch of ${owner}/${repo} (or GitHub could not be reached). Check the URL, or paste the file contents instead.`,
  };
}
