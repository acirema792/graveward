import { describe, it, expect } from 'vitest';
import { readDataFile, loadSuccessors, loadPopularPackages } from '../src/data/loader.js';

describe('data loader', () => {
  it('reads curated data from src/data when no bundled copy is injected', () => {
    const text = readDataFile('successors.json');
    expect(JSON.parse(text)).toHaveProperty('request');
  });

  it('throws for a file that does not exist', () => {
    expect(() => readDataFile('does-not-exist.json')).toThrow();
  });

  it('loads the successor map and popular list', async () => {
    const successors = await loadSuccessors();
    expect(successors.get('request')?.value).toBe('node-fetch');

    const popular = await loadPopularPackages();
    expect(popular.length).toBeGreaterThan(0);
  });
});
