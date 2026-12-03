import type { CheckResult, DepTree, EngineRunner, Spec } from '../engine';
import { buildDepTree } from '../engine';
import { detect } from '../input/detect';
import { fetchGithubManifest, type FetchLike } from '../input/github-fetch';
import { stripFences } from '../input/strip-fences';
import { isDetectError, type DetectedInput } from '../input/types';

export interface DigDeps {
  engine: EngineRunner;
  fetch: FetchLike;
}

export interface DigCallbacks {
  onStart: (total: number) => void;
  onProgress: (done: number, total: number) => void;
}

export interface DigOutcome {
  results: CheckResult[];
  depTree?: DepTree;
}

/** The user-facing reason a Dig could not start (detection or GitHub failure). */
export class DigRefused extends Error {}

/** One spec per name@range, first occurrence wins (it keeps the shortest lockfile path). */
export function dedupeSpecs(specs: Spec[]): Spec[] {
  const seen = new Set<string>();
  return specs.filter((s) => (seen.has(s.rawSpec) ? false : (seen.add(s.rawSpec), true)));
}

function abortError(): Error {
  return new DOMException('The dig was cancelled', 'AbortError');
}

/** Rejects as soon as the signal aborts, so Cancel returns at once even if a request is mid-flight. */
function raceAbort<T>(work: Promise<T>, signal: AbortSignal): Promise<T> {
  if (signal.aborted) return Promise.reject(abortError());
  return new Promise<T>((resolve, reject) => {
    const onAbort = () => reject(abortError());
    signal.addEventListener('abort', onAbort, { once: true });
    work.then(
      (v) => {
        signal.removeEventListener('abort', onAbort);
        resolve(v);
      },
      (e) => {
        signal.removeEventListener('abort', onAbort);
        reject(e);
      }
    );
  });
}

/** Resolve a detected input into specs, fetching from GitHub when it is a repository URL. */
async function resolveInput(
  detected: DetectedInput,
  deps: DigDeps,
  signal: AbortSignal
): Promise<{ detected: DetectedInput; text?: string }> {
  if (detected.kind !== 'github-url' || !detected.repo) return { detected };
  const { owner, repo } = detected.repo;
  const manifest = await fetchGithubManifest(owner, repo, deps.fetch, signal);
  if (!manifest.ok) throw new DigRefused(manifest.message);
  const inner = detect(manifest.text);
  if (isDetectError(inner)) {
    throw new DigRefused(`${owner}/${repo}: ${manifest.file} could not be used. ${inner.message}`);
  }
  return { detected: inner, text: manifest.text };
}

/**
 * detect → (GitHub fetch) → parse → dedupe → engine with progress and cancellation.
 * Rejects with DigRefused for user-fixable problems and an AbortError on cancel.
 */
export async function runDig(
  input: string,
  deps: DigDeps,
  callbacks: DigCallbacks,
  signal: AbortSignal
): Promise<DigOutcome> {
  const first = detect(input);
  if (isDetectError(first)) throw new DigRefused(first.message);

  const { detected, text } = await raceAbort(resolveInput(first, deps, signal), signal);
  const specs = dedupeSpecs(detected.specs);
  if (specs.length === 0) throw new DigRefused('No packages to check.');

  const lockText = detected.kind === 'package-lock' ? (text ?? stripFences(input)) : undefined;
  const depTree = lockText ? buildDepTree(lockText) : undefined;

  callbacks.onStart(specs.length);
  const results = await raceAbort(
    deps.engine({ specs, signal, onProgress: callbacks.onProgress }),
    signal
  );
  return { results, depTree };
}
