import { describe, it, expect } from 'vitest';
import * as graveward from '../src/index.js';

describe('Graveward Core Integration', () => {
  it('exports version', () => {
    expect(graveward.version).toBe('1.0.0');
  });

  it('exports all parsers', () => {
    expect(typeof graveward.parseInstallCommand).toBe('function');
    expect(typeof graveward.parsePackageJson).toBe('function');
    expect(typeof graveward.parsePackageLock).toBe('function');
    expect(typeof graveward.parseSpec).toBe('function');
    expect(typeof graveward.formatSpec).toBe('function');
  });

  it('exports DataSource implementations', () => {
    expect(typeof graveward.FixtureDataSource).toBe('function');
    expect(typeof graveward.LiveHttpDataSource).toBe('function');
  });

  it('exports rules and thresholds', () => {
    expect(typeof graveward.classify).toBe('function');
    expect(typeof graveward.detectChangeling).toBe('function');
    expect(graveward.thresholds).toBeDefined();
    expect(graveward.thresholds.dormancyMonths).toBe(24);
  });

  it('exports engine functions', () => {
    expect(typeof graveward.check).toBe('function');
    expect(typeof graveward.scanFile).toBe('function');
    expect(typeof graveward.scanCommand).toBe('function');
  });

  it('can parse simple package.json', () => {
    const json = JSON.stringify({
      dependencies: { react: '18.0.0' },
    });
    const result = graveward.parsePackageJson(json);
    expect(result.specs).toHaveLength(1);
    expect(result.specs[0].name).toBe('react');
  });

  it('can parse simple install command', () => {
    const result = graveward.parseInstallCommand('npm install react');
    expect(result.specs).toHaveLength(1);
    expect(result.specs[0].name).toBe('react');
  });

  it('can format and parse spec round-trip', () => {
    const spec = { name: 'lodash', range: '^4.0.0' };
    const formatted = graveward.formatSpec(spec);
    const parsed = graveward.parseSpec(formatted);
    expect(parsed).toEqual(spec);
  });

  it('detects changelings with popular packages', () => {
    const popular = [{ name: 'react', weeklyDownloads: 25000000 }];
    const result = graveward.detectChangeling('reaact', 100000, popular);
    expect(result).toBe('react');
  });
});
