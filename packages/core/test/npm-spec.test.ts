import { describe, it, expect } from 'vitest';
import { parseSpec, formatSpec } from '../src/parse/npm-spec.js';

describe('npm-spec parser', () => {
  describe('parseSpec', () => {
    it('should parse bare names', () => {
      expect(parseSpec('lodash')).toEqual({ name: 'lodash', range: undefined });
      expect(parseSpec('react')).toEqual({ name: 'react', range: undefined });
    });

    it('should parse name@version', () => {
      expect(parseSpec('lodash@4.17.21')).toEqual({
        name: 'lodash',
        range: '4.17.21',
      });
    });

    it('should parse name@range', () => {
      expect(parseSpec('lodash@^4.0.0')).toEqual({
        name: 'lodash',
        range: '^4.0.0',
      });
      expect(parseSpec('react@>=16.0.0')).toEqual({
        name: 'react',
        range: '>=16.0.0',
      });
    });

    it('should parse scoped names', () => {
      expect(parseSpec('@babel/core')).toEqual({
        name: '@babel/core',
        range: undefined,
      });
    });

    it('should parse scoped names with version', () => {
      expect(parseSpec('@babel/core@7.20.0')).toEqual({
        name: '@babel/core',
        range: '7.20.0',
      });
      expect(parseSpec('@babel/core@^7.0.0')).toEqual({
        name: '@babel/core',
        range: '^7.0.0',
      });
    });

    it('should parse tags', () => {
      expect(parseSpec('lodash@latest')).toEqual({
        name: 'lodash',
        range: 'latest',
      });
      expect(parseSpec('@babel/core@latest')).toEqual({
        name: '@babel/core',
        range: 'latest',
      });
    });

    it('should handle whitespace', () => {
      expect(parseSpec('  lodash  ')).toEqual({
        name: 'lodash',
        range: undefined,
      });
    });

    it('should reject invalid names', () => {
      expect(parseSpec('-invalid')).toBeNull();
      expect(parseSpec('.invalid')).toBeNull();
      expect(parseSpec('invalid.')).toBeNull();
    });

    it('should reject invalid scopes', () => {
      expect(parseSpec('@/core')).toBeNull();
    });

    it('should reject empty strings and null-like inputs', () => {
      expect(parseSpec('')).toBeNull();
      expect(parseSpec('  ')).toBeNull();
      expect(parseSpec('@')).toBeNull();
    });

    it('should reject spec with no version after @', () => {
      expect(parseSpec('lodash@')).toBeNull();
      expect(parseSpec('@babel/core@')).toBeNull();
    });
  });

  describe('formatSpec', () => {
    it('should format bare names', () => {
      expect(formatSpec({ name: 'lodash' })).toBe('lodash');
    });

    it('should format name with version', () => {
      expect(formatSpec({ name: 'lodash', range: '4.17.21' })).toBe('lodash@4.17.21');
    });

    it('should format scoped names', () => {
      expect(formatSpec({ name: '@babel/core' })).toBe('@babel/core');
      expect(formatSpec({ name: '@babel/core', range: '^7.0.0' })).toBe('@babel/core@^7.0.0');
    });
  });

  describe('round-trip', () => {
    const specs = [
      'lodash',
      'lodash@4.17.21',
      'lodash@^4.0.0',
      '@babel/core',
      '@babel/core@7.20.0',
      '@babel/core@^7.0.0',
      'react@latest',
    ];

    specs.forEach((spec) => {
      it(`should round-trip ${spec}`, () => {
        const parsed = parseSpec(spec);
        expect(parsed).not.toBeNull();
        if (parsed) {
          const formatted = formatSpec(parsed);
          const reparsed = parseSpec(formatted);
          expect(reparsed).toEqual(parsed);
        }
      });
    });
  });
});
