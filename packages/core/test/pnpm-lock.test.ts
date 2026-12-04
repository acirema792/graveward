import { describe, it, expect } from 'vitest';
import { parsePnpmLock } from '../src/parse/pnpm-lock.js';

const names = (text: string) =>
  parsePnpmLock(text)
    .specs.map((s) => s.rawSpec)
    .sort();

describe('parsePnpmLock', () => {
  it('reads lockfileVersion 5.x keys (/name/version, scoped, _peer suffix)', () => {
    const text = [
      'lockfileVersion: 5.4',
      '',
      'specifiers:',
      '  lodash: ^4.17.0',
      '',
      'dependencies:',
      '  lodash: 4.17.21',
      '',
      'packages:',
      '',
      '  /lodash/4.17.21:',
      '    resolution: {integrity: sha512-abc}',
      '    dev: false',
      '',
      '  /@babel/core/7.24.0:',
      '    resolution: {integrity: sha512-def}',
      '    dev: false',
      '',
      '  /react-dom/18.2.0_react@18.2.0:',
      '    resolution: {integrity: sha512-ghi}',
      '    peerDependencies:',
      '      react: ^18.2.0',
      '',
      '  /@mui/material/5.0.0_@types+react@18.2.0:',
      '    resolution: {integrity: sha512-jkl}',
      '',
    ].join('\n');
    const result = parsePnpmLock(text);
    expect(result.error).toBeUndefined();
    expect(names(text)).toEqual([
      '@babel/core@7.24.0',
      '@mui/material@5.0.0',
      'lodash@4.17.21',
      'react-dom@18.2.0',
    ]);
    expect(result.specs.every((s) => s.source === 'lockfile')).toBe(true);
  });

  it('reads lockfileVersion 6.x keys (/name@version, peer suffix in parentheses)', () => {
    const text = [
      "lockfileVersion: '6.0'",
      '',
      'packages:',
      '',
      '  /lodash@4.17.21:',
      '    resolution: {integrity: sha512-abc}',
      '',
      '  /@babel/core@7.24.0:',
      '    resolution: {integrity: sha512-def}',
      '',
      '  /react-dom@18.2.0(react@18.2.0):',
      '    resolution: {integrity: sha512-ghi}',
      '',
    ].join('\n');
    expect(names(text)).toEqual(['@babel/core@7.24.0', 'lodash@4.17.21', 'react-dom@18.2.0']);
  });

  it('reads lockfileVersion 9.x keys and ignores the snapshots section', () => {
    const text = [
      "lockfileVersion: '9.0'",
      '',
      'importers:',
      '  .:',
      '    dependencies:',
      '      lodash:',
      '        specifier: ^4.17.21',
      '        version: 4.17.21',
      '',
      'packages:',
      '',
      '  lodash@4.17.21:',
      '    resolution: {integrity: sha512-abc}',
      '',
      "  '@babel/core@7.24.0':",
      '    resolution: {integrity: sha512-def}',
      '',
      '  react-dom@18.2.0:',
      '    resolution: {integrity: sha512-ghi}',
      '',
      'snapshots:',
      '',
      '  lodash@4.17.21: {}',
      '',
      '  react-dom@18.2.0(react@18.2.0):',
      '    dependencies:',
      '      react: 18.2.0',
      '',
      '  left-pad@1.3.0: {}',
      '',
    ].join('\n');
    expect(names(text)).toEqual(['@babel/core@7.24.0', 'lodash@4.17.21', 'react-dom@18.2.0']);
  });

  it('lists one spec per unique name@version even when peer variants repeat', () => {
    const text = [
      "lockfileVersion: '6.0'",
      'packages:',
      '  /react-dom@18.2.0(react@18.2.0):',
      '    dev: false',
      '  /react-dom@18.2.0(react@18.2.0)(foo@1.0.0):',
      '    dev: false',
      '  /react-dom@17.0.0:',
      '    dev: false',
    ].join('\n');
    expect(names(text)).toEqual(['react-dom@17.0.0', 'react-dom@18.2.0']);
  });

  it('skips link:, file:, workspace:, git and tarball entries with a reason', () => {
    const text = [
      "lockfileVersion: '6.0'",
      'packages:',
      '  /lodash@4.17.21:',
      '    dev: false',
      '  file:../local-pkg:',
      '    resolution: {directory: ../local-pkg, type: directory}',
      '  /local@file:../local:',
      '    dev: false',
      '  /linked@link:../linked:',
      '    dev: false',
      '  /ws@workspace:packages/ws:',
      '    dev: false',
      '  github.com/user/repo/0123456789abcdef:',
      '    resolution: {tarball: https://codeload.github.com/user/repo/tar.gz/0123456789abcdef}',
      '  /gitty@github.com/user/gitty/0123456789abcdef:',
      '    dev: false',
      '  /tarry@https://example.com/tarry-1.0.0.tgz:',
      '    dev: false',
    ].join('\n');
    const result = parsePnpmLock(text);
    expect(result.specs.map((s) => s.rawSpec)).toEqual(['lodash@4.17.21']);
    const reasons = Object.fromEntries(result.skipped.map((s) => [s.raw, s.reason]));
    expect(reasons['file:../local-pkg']).toBe('file:');
    expect(reasons['local@file:../local']).toBe('file:');
    expect(reasons['linked@link:../linked']).toBe('local-path');
    expect(reasons['ws@workspace:packages/ws']).toBe('workspace');
    expect(reasons['github.com/user/repo/0123456789abcdef']).toBe('git-url');
    expect(reasons['gitty@github.com/user/gitty/0123456789abcdef']).toBe('git-url');
    expect(reasons['tarry@https://example.com/tarry-1.0.0.tgz']).toBe('tarball');
    expect(result.skipped).toHaveLength(7);
  });

  it('handles CRLF line endings and quoted keys', () => {
    const text =
      "lockfileVersion: '9.0'\r\npackages:\r\n  '@babel/core@7.24.0':\r\n    dev: false\r\n";
    expect(names(text)).toEqual(['@babel/core@7.24.0']);
  });

  it('returns no specs and no error for empty input or a lockfile without packages', () => {
    expect(parsePnpmLock('')).toEqual({ specs: [], skipped: [] });
    expect(parsePnpmLock("lockfileVersion: '9.0'\n")).toEqual({ specs: [], skipped: [] });
  });

  it('reports an error for text that is not a pnpm lockfile', () => {
    expect(parsePnpmLock('hello: world\n').error).toMatch(/lockfileVersion/);
    expect(parsePnpmLock('lockfileVersion: banana\n').error).toMatch(/lockfileVersion/);
    expect(parsePnpmLock('lockfileVersion: 99.0\n').error).toMatch(/Unsupported/);
  });

  it('does not mistake a registry package whose name contains "git" or "github" for a git dependency', () => {
    const text = [
      "lockfileVersion: '9.0'",
      'packages:',
      '  github-markdown-css@5.1.0:',
      '    dev: false',
      '  /gitlab-ci-lint/1.0.0:',
      '    dev: false',
    ].join('\n');
    expect(parsePnpmLock(text).skipped).toEqual([]);
    expect(names(text)).toEqual(['github-markdown-css@5.1.0', 'gitlab-ci-lint@1.0.0']);
  });
});
