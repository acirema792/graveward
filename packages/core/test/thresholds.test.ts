import { describe, it, expect } from 'vitest';
import { thresholds } from '../src/rules/thresholds.js';

describe('thresholds', () => {
  it('exports all required threshold values', () => {
    expect(thresholds).toBeDefined();
    expect(thresholds.changelingMaxDistanceShort).toBe(1);
    expect(thresholds.changelingMaxDistanceLong).toBe(2);
    expect(thresholds.changelingShortNameMax).toBe(5);
    expect(thresholds.changelingDownloadRatio).toBe(0.01);
    expect(thresholds.dormancyMonths).toBe(24);
    expect(thresholds.abandonedMonths).toBe(36);
    expect(thresholds.securityHoldingPattern).toBeInstanceOf(RegExp);
    expect(thresholds.typosquatKeyword).toBe('typosquat');
  });

  it('security holding pattern matches 0.0.X-security', () => {
    expect(thresholds.securityHoldingPattern.test('0.0.1-security')).toBe(true);
    expect(thresholds.securityHoldingPattern.test('0.0.123-security')).toBe(true);
    expect(thresholds.securityHoldingPattern.test('0.1.0-security')).toBe(false);
    expect(thresholds.securityHoldingPattern.test('0.0.0')).toBe(false);
  });

  it('allows overriding thresholds for tests', () => {
    const original = thresholds.dormancyMonths;
    expect(original).toBe(24);

    // Create a modified version for testing
    const testThresholds = { ...thresholds, dormancyMonths: 12 };
    expect(testThresholds.dormancyMonths).toBe(12);
    expect(thresholds.dormancyMonths).toBe(24); // Original unchanged
  });
});
