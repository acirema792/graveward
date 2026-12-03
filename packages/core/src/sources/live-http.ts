/**
 * Live HTTP DataSource implementation with resilience.
 * Features: 8s timeout, 2 retries with backoff on 429/5xx, concurrency limit 8, URL-keyed cache.
 * Uses global fetch (Node 20+), no Node built-ins.
 */

import { DataSource, SourceError } from './datasource.js';
import {
  DepsDevVersions,
  DepsDevVersionDetail,
  Scorecard,
  NpmRegistryDoc,
  OsvBatchResult,
  OsvVuln,
} from '../types.js';

const TIMEOUT_MS = 8000;
const MAX_RETRIES = 2;
const RETRY_BACKOFF_MS = [250, 1000];
const CONCURRENCY_LIMIT = 8;
/** Longest Retry-After we will wait for; a hook must answer promptly. */
const MAX_RETRY_AFTER_MS = 5000;

/** Parse a Retry-After header (delta-seconds or HTTP date) into a capped delay, or undefined. */
function retryAfterMs(response: Response): number | undefined {
  const raw = response.headers?.get?.('retry-after')?.trim();
  if (!raw) return undefined;
  const seconds = /^\d+$/.test(raw) ? Number(raw) : (Date.parse(raw) - Date.now()) / 1000;
  if (!Number.isFinite(seconds) || seconds < 0) return undefined;
  return Math.min(seconds * 1000, MAX_RETRY_AFTER_MS);
}

/**
 * Simple promise-based concurrency queue.
 */
class ConcurrencyQueue {
  private activeCount = 0;
  private queue: Array<{
    fn: () => Promise<unknown>;
    resolve: (value: unknown) => void;
    reject: (error: unknown) => void;
  }> = [];

  constructor(private limit: number) {}

  async run<T>(fn: () => Promise<T>): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      this.queue.push({
        fn: fn as () => Promise<unknown>,
        resolve: resolve as (value: unknown) => void,
        reject,
      });
      this.process();
    });
  }

  private async process(): Promise<void> {
    if (this.activeCount >= this.limit || this.queue.length === 0) {
      return;
    }

    this.activeCount++;
    const task = this.queue.shift();
    if (!task) {
      this.activeCount--;
      return;
    }

    try {
      const result = await task.fn();
      task.resolve(result);
    } catch (error) {
      task.reject(error);
    } finally {
      this.activeCount--;
      this.process();
    }
  }
}

export interface LiveHttpOptions {
  /** Aborting cancels in-flight requests and skips retries (used by the web Dig's cancel). */
  signal?: AbortSignal;
}

export class LiveHttpDataSource implements DataSource {
  private cache = new Map<string, unknown>();
  private concurrencyQueue = new ConcurrencyQueue(CONCURRENCY_LIMIT);
  private signal?: AbortSignal;

  constructor(options: LiveHttpOptions = {}) {
    this.signal = options.signal;
  }

  /** Wait before a retry; resolves at once when the data source has been aborted. */
  private backoff(ms: number): Promise<void> {
    return new Promise<void>((resolve) => {
      const signal = this.signal;
      if (signal?.aborted) return resolve();
      const onAbort = () => {
        clearTimeout(handle);
        resolve();
      };
      const handle = setTimeout(() => {
        signal?.removeEventListener('abort', onAbort);
        resolve();
      }, ms);
      signal?.addEventListener('abort', onAbort, { once: true });
    });
  }

  async depsDevPackageVersions(name: string): Promise<DepsDevVersions | SourceError> {
    const url = `https://api.deps.dev/v3/systems/npm/packages/${encodePackageName(name)}`;
    return this.fetchJson<DepsDevVersions>(url);
  }

  async depsDevVersionDetail(
    name: string,
    version: string
  ): Promise<DepsDevVersionDetail | SourceError> {
    const url = `https://api.deps.dev/v3/systems/npm/packages/${encodePackageName(name)}/versions/${version}`;
    return this.fetchJson<DepsDevVersionDetail>(url);
  }

  async depsDevProjectScorecard(repoUrl: string): Promise<Scorecard | SourceError | 'NOT_FOUND'> {
    const projectKey = repoUrl
      .replace(/^https?:\/\//, '')
      .split('/')
      .join('%2F');
    const url = `https://api.deps.dev/v3/projects/${projectKey}`;
    return this.fetchJsonWithStatus<Scorecard>(url);
  }

  async npmRegistryMetadata(name: string): Promise<NpmRegistryDoc | SourceError | 'NOT_FOUND'> {
    const url = `https://registry.npmjs.org/${encodePackageName(name)}`;
    const result = await this.fetchJsonWithStatus<NpmRegistryDoc>(url);

    // Handle 404 specially
    if (result === 'NOT_FOUND') {
      return 'NOT_FOUND';
    }

    return result;
  }

  async npmWeeklyDownloads(name: string): Promise<{ downloads: number } | SourceError> {
    const url = `https://api.npmjs.org/downloads/point/last-week/${encodePackageName(name)}`;
    return this.fetchJson<{ downloads: number }>(url, true);
  }

  async osvQueryBatch(
    queries: { name: string; version: string }[]
  ): Promise<OsvBatchResult | SourceError> {
    const url = 'https://api.osv.dev/v1/querybatch';
    // OSV API expects: {"queries":[{"package":{"name":"...","ecosystem":"npm"},"version":"..."}]}
    const osvQueries = queries.map((q) => ({
      package: { name: q.name, ecosystem: 'npm' },
      version: q.version,
    }));
    const body = { queries: osvQueries };
    return this.postJson<OsvBatchResult>(url, body);
  }

  async osvPackageVulns(name: string): Promise<{ vulns: OsvVuln[] } | SourceError> {
    const url = 'https://api.osv.dev/v1/query';
    const vulns: OsvVuln[] = [];
    let pageToken: string | undefined;
    // OSV pages large result sets; 20 pages is far beyond any real package.
    for (let page = 0; page < 20; page++) {
      const body = {
        package: { name, ecosystem: 'npm' },
        ...(pageToken && { page_token: pageToken }),
      };
      const result = await this.postJson<{ vulns?: OsvVuln[]; next_page_token?: string }>(
        url,
        body
      );
      if ('kind' in result) return result;
      vulns.push(...(result.vulns ?? []));
      pageToken = result.next_page_token;
      if (!pageToken) break;
    }
    return { vulns };
  }

  async osvVulnDetail(id: string): Promise<OsvVuln | SourceError> {
    const url = `https://api.osv.dev/v1/vulns/${id}`;
    return this.fetchJson<OsvVuln>(url);
  }

  /**
   * Fetch JSON with retry logic and timeout.
   */
  private async fetchJson<T>(url: string, honourRetryAfter = false): Promise<T | SourceError> {
    return this.concurrencyQueue.run(async () => {
      return this.fetchWithRetry<T>(url, honourRetryAfter);
    });
  }

  /**
   * Fetch JSON with status code handling (404 -> 'NOT_FOUND').
   */
  private async fetchJsonWithStatus<T>(url: string): Promise<T | SourceError | 'NOT_FOUND'> {
    return this.concurrencyQueue.run(async () => {
      return this.fetchWithRetryAndStatus<T>(url);
    });
  }

  /**
   * POST JSON with retry logic.
   */
  private async postJson<T>(url: string, body: unknown): Promise<T | SourceError> {
    return this.concurrencyQueue.run(async () => {
      return this.postWithRetry<T>(url, body);
    });
  }

  /**
   * Fetch with retry on 429/5xx.
   */
  private async fetchWithRetry<T>(url: string, honourRetryAfter = false): Promise<T | SourceError> {
    const cached = this.cache.get(url);
    if (cached !== undefined) {
      return cached as T;
    }
    let retryAfterUsed = false;

    for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
      try {
        const response = await this.fetchWithTimeout(url);

        // Retry on 429/5xx
        if (response.status === 429 || (response.status >= 500 && response.status < 600)) {
          if (attempt < MAX_RETRIES) {
            // Once per call, a 429's Retry-After replaces the default backoff
            const hinted =
              honourRetryAfter && !retryAfterUsed && response.status === 429
                ? retryAfterMs(response)
                : undefined;
            if (hinted !== undefined) retryAfterUsed = true;
            await this.backoff(hinted ?? RETRY_BACKOFF_MS[attempt]);
            continue;
          }
        }

        // 4xx (except 429) is an error
        if (response.status >= 400 && response.status < 500) {
          return {
            kind: 'source-error',
            source: 'http',
            error: `HTTP ${response.status}`,
          };
        }

        // 2xx/3xx
        const data = await response.json();
        this.cache.set(url, data);
        return data as T;
      } catch (error) {
        const msg = error instanceof Error ? error.message : 'unknown error';
        if (attempt === MAX_RETRIES || this.signal?.aborted) {
          return {
            kind: 'source-error',
            source: 'http',
            error: msg,
          };
        }
        // Retry on timeout/network error
        const delayMs = RETRY_BACKOFF_MS[attempt];
        await this.backoff(delayMs);
      }
    }

    return {
      kind: 'source-error',
      source: 'http',
      error: 'max retries exceeded',
    };
  }

  /**
   * Fetch with status code awareness (404 -> 'NOT_FOUND').
   */
  private async fetchWithRetryAndStatus<T>(url: string): Promise<T | SourceError | 'NOT_FOUND'> {
    const cached = this.cache.get(url);
    if (cached !== undefined) {
      if (cached === 'NOT_FOUND') {
        return 'NOT_FOUND';
      }
      return cached as T;
    }

    for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
      try {
        const response = await this.fetchWithTimeout(url);

        // Handle 404 specially
        if (response.status === 404) {
          this.cache.set(url, 'NOT_FOUND');
          return 'NOT_FOUND';
        }

        // Retry on 429/5xx
        if (response.status === 429 || (response.status >= 500 && response.status < 600)) {
          if (attempt < MAX_RETRIES) {
            const delayMs = RETRY_BACKOFF_MS[attempt];
            await this.backoff(delayMs);
            continue;
          }
        }

        // 4xx (except 404 and 429) is an error
        if (response.status >= 400 && response.status < 500) {
          return {
            kind: 'source-error',
            source: 'http',
            error: `HTTP ${response.status}`,
          };
        }

        // 2xx/3xx
        const data = await response.json();
        this.cache.set(url, data);
        return data as T;
      } catch (error) {
        const msg = error instanceof Error ? error.message : 'unknown error';
        if (attempt === MAX_RETRIES || this.signal?.aborted) {
          return {
            kind: 'source-error',
            source: 'http',
            error: msg,
          };
        }
        // Retry on timeout/network error
        const delayMs = RETRY_BACKOFF_MS[attempt];
        await this.backoff(delayMs);
      }
    }

    return {
      kind: 'source-error',
      source: 'http',
      error: 'max retries exceeded',
    };
  }

  /**
   * POST with retry on 429/5xx.
   */
  private async postWithRetry<T>(url: string, body: unknown): Promise<T | SourceError> {
    // For POST, we don't cache (body may differ)
    for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
      try {
        const response = await this.fetchWithTimeout(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        });

        // Retry on 429/5xx
        if (response.status === 429 || (response.status >= 500 && response.status < 600)) {
          if (attempt < MAX_RETRIES) {
            const delayMs = RETRY_BACKOFF_MS[attempt];
            await this.backoff(delayMs);
            continue;
          }
        }

        // 4xx (except 429) is an error
        if (response.status >= 400 && response.status < 500) {
          return {
            kind: 'source-error',
            source: 'http',
            error: `HTTP ${response.status}`,
          };
        }

        // 2xx/3xx
        const data = await response.json();
        return data as T;
      } catch (error) {
        const msg = error instanceof Error ? error.message : 'unknown error';
        if (attempt === MAX_RETRIES || this.signal?.aborted) {
          return {
            kind: 'source-error',
            source: 'http',
            error: msg,
          };
        }
        // Retry on timeout/network error
        const delayMs = RETRY_BACKOFF_MS[attempt];
        await this.backoff(delayMs);
      }
    }

    return {
      kind: 'source-error',
      source: 'http',
      error: 'max retries exceeded',
    };
  }

  /**
   * Fetch with 8s timeout via AbortController.
   */
  private async fetchWithTimeout(url: string, init?: RequestInit): Promise<Response> {
    const controller = new AbortController();
    const timeoutHandle = setTimeout(() => controller.abort(), TIMEOUT_MS);
    const onOuterAbort = () => controller.abort();
    if (this.signal?.aborted) {
      clearTimeout(timeoutHandle);
      throw new Error('aborted');
    }
    this.signal?.addEventListener('abort', onOuterAbort, { once: true });

    try {
      return await fetch(url, { ...init, signal: controller.signal });
    } finally {
      clearTimeout(timeoutHandle);
      this.signal?.removeEventListener('abort', onOuterAbort);
    }
  }
}

/**
 * Encode package name for URLs: @scope/name -> @scope%2Fname
 */
function encodePackageName(name: string): string {
  if (name.startsWith('@')) {
    const [scope, pkgName] = name.split('/');
    return `${scope}%2F${pkgName}`;
  }
  return name;
}
