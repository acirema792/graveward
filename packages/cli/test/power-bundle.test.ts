import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, resolve } from 'node:path';

// The Power must be self-contained: the bundles ship inside power/graveward/bin/ (copied by
// `npm run bundle:power`) and mcp.json starts the bundled server, not a file the user copies by hand.
const ROOT = fileURLToPath(new URL('../../../', import.meta.url));
const POWER = join(ROOT, 'power/graveward');
const BUNDLES = ['graveward.mjs', 'graveward-mcp.mjs'];

describe('power/graveward is self-contained', () => {
  it.each(BUNDLES)('ships bin/%s, identical to the repo bundle', (name) => {
    const inPower = join(POWER, 'bin', name);
    expect(
      existsSync(inPower),
      `${inPower} missing; run npm run bundle && npm run bundle:power`
    ).toBe(true);
    expect(readFileSync(inPower, 'utf8')).toBe(readFileSync(join(ROOT, 'bin', name), 'utf8'));
  });

  it('exposes the bundle:power script in package.json', () => {
    const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));
    expect(pkg.scripts['bundle:power']).toBeTypeOf('string');
    expect(existsSync(join(ROOT, 'scripts/bundle-power.mjs'))).toBe(true);
  });

  it('mcp.json points at the power-bundled server, resolved against the power directory', () => {
    const mcp = JSON.parse(readFileSync(join(POWER, 'mcp.json'), 'utf8'));
    const server = mcp.mcpServers.graveward;
    expect(server.command).toBe('node');
    const target = server.args[0] as string;
    expect(resolve(POWER, target)).toBe(join(POWER, 'bin/graveward-mcp.mjs'));
    expect(existsSync(resolve(POWER, target))).toBe(true);
  });

  it('INSTRUCTIONS.md explains the bundled install and the hook against the power CLI', () => {
    const text = readFileSync(join(POWER, 'dev.kiro/INSTRUCTIONS.md'), 'utf8');
    expect(text).toContain('bin/graveward.mjs');
    expect(text).toContain('npm run bundle:power');
    expect(text).toMatch(/absolute/i);
    expect(text).toContain('kiro-cli powers install');
    expect(text).not.toMatch(/copy `bin\/graveward-mcp\.mjs`/);
  });
});
