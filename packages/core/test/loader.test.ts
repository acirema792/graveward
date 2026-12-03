import { describe, it, expect } from 'vitest';
import { loadSuccessors, loadPopularPackages } from '../src/data/loader.js';

describe('data loader', () => {
  it('loads the curated successors, each with a source URL', async () => {
    const successors = await loadSuccessors();
    expect(successors.size).toBeGreaterThan(0);
    for (const [name, s] of successors) {
      expect(s.value, name).toBeTruthy();
      expect(s.sourceUrl, name).toMatch(/^https:\/\//);
    }
  });

  it('prefers built-in fetch and undici over node-fetch for request, citing the Node docs', async () => {
    const request = (await loadSuccessors()).get('request');
    expect(request?.value).toContain('fetch');
    expect(request?.value).toContain('undici');
    expect(request?.value).not.toContain('node-fetch');
    expect(request?.sourceUrl).toBe('https://nodejs.org/docs/latest/api/globals.html#fetch');
  });

  it('returns the same cached successor map on every call', async () => {
    expect(await loadSuccessors()).toBe(await loadSuccessors());
  });

  it('loads the popular-package list with names and weekly downloads', async () => {
    const popular = await loadPopularPackages();
    expect(popular.length).toBeGreaterThan(0);
    expect(popular.every((p) => typeof p.name === 'string' && p.weeklyDownloads >= 0)).toBe(true);
    expect(popular.some((p) => p.name === 'lodash')).toBe(true);
  });
});
