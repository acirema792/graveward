import { describe, it, expect } from 'vitest';
import { detectChangeling } from '../src/rules/changeling.js';

describe('changeling detection', () => {
  const popular = [
    { name: 'react', weeklyDownloads: 25000000 },
    { name: 'lodash', weeklyDownloads: 30000000 },
    { name: 'express', weeklyDownloads: 20000000 },
  ];

  it('detects off-by-one typos in short names with low downloads', () => {
    // 'reaact' vs 'react' - low downloads = changeling
    const result = detectChangeling('reaact', 100000, popular);
    expect(result).toBe('react');
  });

  it('ignores high-download packages (not changelings)', () => {
    // 'reaact' with many downloads is not a changeling (>1% of react)
    const result = detectChangeling('reaact', 300000, popular);
    expect(result).toBeNull();
  });

  it('ignores exact name matches', () => {
    const result = detectChangeling('react', 1000000, popular);
    expect(result).toBeNull();
  });

  it('ignores packages with no download data', () => {
    const result = detectChangeling('reaact', undefined, popular);
    expect(result).toBeNull();
  });

  it('ignores scoped packages', () => {
    const result = detectChangeling('@babel/core', 100000, popular);
    expect(result).toBeNull();
  });

  it('detects folded similarity (normalized separators)', () => {
    // Create a popular package with separators
    const popWithSep = [{ name: 'some-pkg', weeklyDownloads: 1000000 }];

    // 'some_pkg' should match 'some-pkg' after normalization, if downloads are low
    const result = detectChangeling('some_pkg', 5000, popWithSep);
    expect(result).toBe('some-pkg');
  });

  it('requires low download ratio to be a changeling', () => {
    // Use a longer name so max distance is 2
    const popSmall = [{ name: 'microlib', weeklyDownloads: 1000000 }];

    // 'micorlib' has 1 char difference from 'microlib' (8 chars, so max distance 2)
    // With <1% downloads (< 10000), should be detected
    const result1 = detectChangeling('micorlib', 5000, popSmall);
    expect(result1).toBe('microlib');

    // With >1% downloads (> 10000), should not be detected
    const result2 = detectChangeling('micorlib', 15000, popSmall);
    expect(result2).toBeNull();
  });

  it('never matches if zero downloads provided', () => {
    const result = detectChangeling('reaact', 0, popular);
    expect(result).toBeNull();
  });

  it('handles empty popular list', () => {
    const result = detectChangeling('reaact', 100000, []);
    expect(result).toBeNull();
  });

  it('scanned packages in order of popularity', () => {
    const list = [
      { name: 'react', weeklyDownloads: 25000000 },
      { name: 'reactjs', weeklyDownloads: 1000000 },
    ];

    // Both are similar to 'reaact', but react is more popular
    const result = detectChangeling('reaact', 100000, list);
    expect(result).toBe('react');
  });

  it('names the closest popular package, not the first one within the threshold', () => {
    // 'espree' is listed first (more downloads) and is 2 edits from 'expres'; 'express' is 1 edit away
    const list = [
      { name: 'espree', weeklyDownloads: 200000000 },
      { name: 'express', weeklyDownloads: 199000000 },
    ];
    expect(detectChangeling('expres', 1000, list)).toBe('express');
  });

  it('on equal distance names the more popular package (first in the list)', () => {
    const list = [
      { name: 'abcde', weeklyDownloads: 9000000 },
      { name: 'abcdf', weeklyDownloads: 8000000 },
    ];
    expect(detectChangeling('abcdx', 100, list)).toBe('abcde');
  });
});
