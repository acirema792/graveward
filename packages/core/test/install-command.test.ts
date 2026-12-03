import { describe, it, expect } from 'vitest';
import { parseInstallCommand } from '../src/parse/install-command.js';

describe('install-command parser', () => {
  describe('npm', () => {
    it('should parse npm i command', () => {
      const result = parseInstallCommand('npm i lodash');
      expect(result.specs).toHaveLength(1);
      expect(result.specs[0]?.name).toBe('lodash');
      expect(result.skipped).toHaveLength(0);
    });

    it('should parse npm install command', () => {
      const result = parseInstallCommand('npm install react');
      expect(result.specs).toHaveLength(1);
      expect(result.specs[0]?.name).toBe('react');
    });

    it('should parse multiple packages', () => {
      const result = parseInstallCommand('npm i lodash react');
      expect(result.specs).toHaveLength(2);
      expect(result.specs.map((s) => s.name)).toContain('lodash');
      expect(result.specs.map((s) => s.name)).toContain('react');
    });

    it('should handle -D flag', () => {
      const result = parseInstallCommand('npm i -D jest');
      expect(result.specs).toHaveLength(1);
      expect(result.specs[0]?.name).toBe('jest');
    });

    it('should handle --save-dev flag', () => {
      const result = parseInstallCommand('npm install --save-dev typescript');
      expect(result.specs).toHaveLength(1);
      expect(result.specs[0]?.name).toBe('typescript');
    });

    it('should handle -E flag', () => {
      const result = parseInstallCommand('npm i -E lodash@4.17.21');
      expect(result.specs).toHaveLength(1);
      expect(result.specs[0]?.name).toBe('lodash');
      expect(result.specs[0]?.range).toBe('4.17.21');
    });

    it('should handle --registry flag with url', () => {
      const result = parseInstallCommand('npm i --registry https://registry.example.com lodash');
      expect(result.specs).toHaveLength(1);
      expect(result.specs[0]?.name).toBe('lodash');
    });
  });

  describe('pnpm', () => {
    it('should parse pnpm add command', () => {
      const result = parseInstallCommand('pnpm add react');
      expect(result.specs).toHaveLength(1);
      expect(result.specs[0]?.name).toBe('react');
    });

    it('should parse pnpm install command', () => {
      const result = parseInstallCommand('pnpm install lodash');
      expect(result.specs).toHaveLength(1);
      expect(result.specs[0]?.name).toBe('lodash');
    });
  });

  describe('yarn', () => {
    it('should parse yarn add command', () => {
      const result = parseInstallCommand('yarn add express');
      expect(result.specs).toHaveLength(1);
      expect(result.specs[0]?.name).toBe('express');
    });
  });

  describe('bun', () => {
    it('should parse bun add command', () => {
      const result = parseInstallCommand('bun add react');
      expect(result.specs).toHaveLength(1);
      expect(result.specs[0]?.name).toBe('react');
    });
  });

  describe('chained commands', () => {
    it('should parse install in chained commands', () => {
      const result = parseInstallCommand('cd app && npm i lodash');
      expect(result.specs).toHaveLength(1);
      expect(result.specs[0]?.name).toBe('lodash');
    });

    it('should parse multiple chained installs', () => {
      const result = parseInstallCommand('npm i lodash; pnpm add react');
      expect(result.specs.length).toBeGreaterThanOrEqual(2);
      const names = result.specs.map((s) => s.name);
      expect(names).toContain('lodash');
      expect(names).toContain('react');
    });
  });

  describe('skipped entries', () => {
    it('should skip local paths', () => {
      const result = parseInstallCommand('npm i ./local ../packages/pkg');
      expect(result.specs).toHaveLength(0);
      expect(result.skipped).toHaveLength(2);
      expect(result.skipped[0]?.reason).toBe('local-path');
      expect(result.skipped[1]?.reason).toBe('local-path');
    });

    it('should skip file: protocol', () => {
      const result = parseInstallCommand('npm i file:./packages/local');
      expect(result.specs).toHaveLength(0);
      expect(result.skipped).toHaveLength(1);
      expect(result.skipped[0]?.reason).toBe('file:');
    });

    it('should skip git URLs', () => {
      const result = parseInstallCommand('npm i git+https://github.com/owner/repo.git');
      expect(result.specs).toHaveLength(0);
      expect(result.skipped).toHaveLength(1);
      expect(result.skipped[0]?.reason).toBe('git-url');
    });

    it('should skip tarball URLs', () => {
      const result = parseInstallCommand('npm i https://example.com/pkg.tgz');
      expect(result.specs).toHaveLength(0);
      expect(result.skipped).toHaveLength(1);
      expect(result.skipped[0]?.reason).toBe('tarball');
    });

    it('should mix packages and skipped', () => {
      const result = parseInstallCommand(
        'npm i lodash ./local react git+https://github.com/owner/repo.git'
      );
      expect(result.specs).toHaveLength(2);
      expect(result.skipped).toHaveLength(2);
      const specNames = result.specs.map((s) => s.name);
      expect(specNames).toContain('lodash');
      expect(specNames).toContain('react');
    });
  });

  describe('edge cases', () => {
    it('should handle empty string', () => {
      const result = parseInstallCommand('');
      expect(result.specs).toHaveLength(0);
      expect(result.skipped).toHaveLength(0);
      expect(result.error).toBeUndefined();
    });

    it('should handle no install command', () => {
      const result = parseInstallCommand('echo hello world');
      expect(result.specs).toHaveLength(0);
      expect(result.skipped).toHaveLength(0);
    });

    it('should not throw on invalid input', () => {
      expect(() => parseInstallCommand(null as any)).not.toThrow();
      expect(() => parseInstallCommand(undefined as any)).not.toThrow();
    });

    it('should handle scoped packages', () => {
      const result = parseInstallCommand('npm i @babel/core @types/node');
      expect(result.specs).toHaveLength(2);
      expect(result.specs.map((s) => s.name)).toContain('@babel/core');
      expect(result.specs.map((s) => s.name)).toContain('@types/node');
    });

    it('should handle packages with versions', () => {
      const result = parseInstallCommand('npm i lodash@^4.0.0 react@16.13.1');
      expect(result.specs).toHaveLength(2);
      expect(result.specs[0]?.range).toBe('^4.0.0');
      expect(result.specs[1]?.range).toBe('16.13.1');
    });

    it('should handle -g flag', () => {
      const result = parseInstallCommand('npm i -g typescript');
      expect(result.specs).toHaveLength(1);
      expect(result.specs[0]?.name).toBe('typescript');
    });
  });
});
