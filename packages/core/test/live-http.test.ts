import { describe, it, expect, vi } from 'vitest';
import { LiveHttpDataSource } from '../src/sources/live-http.js';

describe('LiveHttpDataSource', () => {
  describe('basic functionality with mocked fetch', () => {
    it('handles successful 200 response', async () => {
      const mockFetch = vi.fn();
      const responseBody = { name: 'react', versions: [] };

      mockFetch.mockResolvedValueOnce({
        status: 200,
        json: async () => responseBody,
      });

      const originalFetch = global.fetch;
      global.fetch = mockFetch as never;

      try {
        const ds = new LiveHttpDataSource();
        const result = await ds.depsDevPackageVersions('react');
        expect(result).toEqual(responseBody);
      } finally {
        global.fetch = originalFetch;
      }
    });

    it('caches successful responses', async () => {
      const mockFetch = vi.fn();
      const responseBody = { name: 'react', versions: [] };

      mockFetch.mockResolvedValue({
        status: 200,
        json: async () => responseBody,
      });

      const originalFetch = global.fetch;
      global.fetch = mockFetch as never;

      try {
        const ds = new LiveHttpDataSource();

        // First call should fetch
        const result1 = await ds.depsDevPackageVersions('react');
        expect(result1).toEqual(responseBody);
        const callCount1 = mockFetch.mock.calls.length;

        // Second call should use cache
        const result2 = await ds.depsDevPackageVersions('react');
        expect(result2).toEqual(responseBody);
        expect(mockFetch.mock.calls.length).toBe(callCount1); // No additional calls
      } finally {
        global.fetch = originalFetch;
      }
    });

    it('handles 404 for npm registry', async () => {
      const mockFetch = vi.fn();
      mockFetch.mockResolvedValueOnce({
        status: 404,
        json: async () => ({}),
      });

      const originalFetch = global.fetch;
      global.fetch = mockFetch as never;

      try {
        const ds = new LiveHttpDataSource();
        const result = await ds.npmRegistryMetadata('nonexistent-pkg');
        expect(result).toBe('NOT_FOUND');
      } finally {
        global.fetch = originalFetch;
      }
    });

    it('handles 4xx client errors', async () => {
      const mockFetch = vi.fn();
      mockFetch.mockResolvedValueOnce({
        status: 403,
        json: async () => ({}),
      });

      const originalFetch = global.fetch;
      global.fetch = mockFetch as never;

      try {
        const ds = new LiveHttpDataSource();
        const result = await ds.depsDevPackageVersions('react');

        expect(result).toHaveProperty('kind', 'source-error');
        expect((result as any).error).toContain('403');
      } finally {
        global.fetch = originalFetch;
      }
    });

    it('handles scoped package names', async () => {
      const mockFetch = vi.fn();
      const responseBody = { name: '@babel/core', versions: [] };

      mockFetch.mockResolvedValueOnce({
        status: 200,
        json: async () => responseBody,
      });

      const originalFetch = global.fetch;
      global.fetch = mockFetch as never;

      try {
        const ds = new LiveHttpDataSource();
        await ds.depsDevPackageVersions('@babel/core');

        // Check that the URL was encoded correctly
        const callUrl = mockFetch.mock.calls[0][0];
        expect(callUrl).toContain('%2F');
      } finally {
        global.fetch = originalFetch;
      }
    });

    it('POSTs to OSV batch endpoint', async () => {
      const mockFetch = vi.fn();
      const responseBody = [{ vulns: [] }];

      mockFetch.mockResolvedValueOnce({
        status: 200,
        json: async () => responseBody,
      });

      const originalFetch = global.fetch;
      global.fetch = mockFetch as never;

      try {
        const ds = new LiveHttpDataSource();
        const result = await ds.osvQueryBatch([{ name: 'lodash', version: '4.17.0' }]);

        expect(result).toEqual(responseBody);

        // Check that POST was used
        const [url, options] = mockFetch.mock.calls[0];
        expect(url).toContain('osv.dev');
        expect(options?.method).toBe('POST');
      } finally {
        global.fetch = originalFetch;
      }
    });

    it('constructs correct deps.dev version detail URL', async () => {
      const mockFetch = vi.fn();
      mockFetch.mockResolvedValueOnce({
        status: 200,
        json: async () => ({ versionKey: { version: '1.0.0' } }),
      });

      const originalFetch = global.fetch;
      global.fetch = mockFetch as never;

      try {
        const ds = new LiveHttpDataSource();
        await ds.depsDevVersionDetail('lodash', '4.17.21');

        const callUrl = mockFetch.mock.calls[0][0];
        expect(callUrl).toBe(
          'https://api.deps.dev/v3/systems/npm/packages/lodash/versions/4.17.21'
        );
      } finally {
        global.fetch = originalFetch;
      }
    });

    it('constructs correct npm downloads URL', async () => {
      const mockFetch = vi.fn();
      mockFetch.mockResolvedValueOnce({
        status: 200,
        json: async () => ({ downloads: 1000000 }),
      });

      const originalFetch = global.fetch;
      global.fetch = mockFetch as never;

      try {
        const ds = new LiveHttpDataSource();
        await ds.npmWeeklyDownloads('react');

        const callUrl = mockFetch.mock.calls[0][0];
        expect(callUrl).toBe('https://api.npmjs.org/downloads/point/last-week/react');
      } finally {
        global.fetch = originalFetch;
      }
    });
  });

  describe('Retry-After on the downloads call', () => {
    const tooMany = () => ({
      status: 429,
      headers: new Headers({ 'retry-after': '2' }),
      json: async () => ({}),
    });
    const ok = { status: 200, json: async () => ({ downloads: 7 }) };

    it('waits the advertised time once, then falls back to the default backoff', async () => {
      vi.useFakeTimers();
      const mockFetch = vi.fn();
      mockFetch.mockResolvedValueOnce(tooMany()).mockResolvedValueOnce(tooMany());
      mockFetch.mockResolvedValueOnce(ok);
      const originalFetch = global.fetch;
      global.fetch = mockFetch as never;

      try {
        const pending = new LiveHttpDataSource().npmWeeklyDownloads('expres');
        await vi.advanceTimersByTimeAsync(1999); // default first backoff is 250 ms
        expect(mockFetch).toHaveBeenCalledTimes(1);
        await vi.advanceTimersByTimeAsync(1); // Retry-After: 2 elapsed
        expect(mockFetch).toHaveBeenCalledTimes(2);
        await vi.advanceTimersByTimeAsync(999); // second 429 uses the 1000 ms default
        expect(mockFetch).toHaveBeenCalledTimes(2);
        await vi.advanceTimersByTimeAsync(1);
        expect(await pending).toEqual({ downloads: 7 });
      } finally {
        global.fetch = originalFetch;
        vi.useRealTimers();
      }
    });

    it('ignores Retry-After for other endpoints', async () => {
      vi.useFakeTimers();
      const mockFetch = vi.fn();
      mockFetch.mockResolvedValueOnce(tooMany()).mockResolvedValueOnce(ok);
      const originalFetch = global.fetch;
      global.fetch = mockFetch as never;

      try {
        const pending = new LiveHttpDataSource().depsDevPackageVersions('expres');
        await vi.advanceTimersByTimeAsync(250);
        expect(mockFetch).toHaveBeenCalledTimes(2);
        await pending;
      } finally {
        global.fetch = originalFetch;
        vi.useRealTimers();
      }
    });
  });

  describe('URL encoding', () => {
    it('encodes scoped packages in URLs', async () => {
      const mockFetch = vi.fn();
      mockFetch.mockResolvedValue({
        status: 200,
        json: async () => ({}),
      });

      const originalFetch = global.fetch;
      global.fetch = mockFetch as never;

      try {
        const ds = new LiveHttpDataSource();
        await ds.npmRegistryMetadata('@scope/name');

        const callUrl = mockFetch.mock.calls[0][0];
        expect(callUrl).toBe('https://registry.npmjs.org/@scope%2Fname');
      } finally {
        global.fetch = originalFetch;
      }
    });
  });
});
