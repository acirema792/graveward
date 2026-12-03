import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SAMPLES } from '../src/samples';
import { HOOK_JSON, CURL_LINE, MCP_JSON, POWER_COMMAND } from '../src/ward/snippets';

const here = dirname(fileURLToPath(import.meta.url));
const web = join(here, '..');
const repo = join(web, '..');

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

const NODE_BUILTIN =
  /(?:from\s+|import\s*\(\s*|require\s*\(\s*)['"](?:node:[^'"]+|fs|path|url|crypto|os|child_process|stream|buffer|http|https|util|zlib)['"]/;

describe('engine integration constraints (Req 12)', () => {
  it('imports no Node built-ins anywhere under web/src', () => {
    for (const f of walk(join(web, 'src')).filter((p) => /\.(ts|tsx)$/.test(p))) {
      expect(NODE_BUILTIN.test(readFileSync(f, 'utf8')), f).toBe(false);
    }
  });
  it('keeps packages/core browser-safe: no Node built-ins in its source', () => {
    for (const f of walk(join(repo, 'packages/core/src')).filter((p) => p.endsWith('.ts'))) {
      expect(NODE_BUILTIN.test(readFileSync(f, 'utf8')), f).toBe(false);
    }
  });
  it('only src/engine.ts imports the engine package', () => {
    const importers = walk(join(web, 'src'))
      .filter((p) => /\.(ts|tsx)$/.test(p))
      .filter((p) => /from\s+['"]graveward-core['"]/.test(readFileSync(p, 'utf8')))
      .map((p) => p.slice(web.length + 1));
    expect(importers).toEqual(['src/engine.ts']);
  });
  it('duplicates no classification: the web never reads facts or thresholds directly', () => {
    for (const f of walk(join(web, 'src')).filter(
      (p) => /\.(ts|tsx)$/.test(p) && !p.endsWith('engine.ts')
    )) {
      expect(
        /gatherFacts|detectChangeling|LiveHttpDataSource/.test(readFileSync(f, 'utf8')),
        f
      ).toBe(false);
    }
  });
  it('no source file is over about 300 lines', () => {
    for (const f of walk(join(web, 'src')))
      expect(readFileSync(f, 'utf8').split('\n').length, f).toBeLessThanOrEqual(310);
  });
});

describe('static build config (Req 10.4)', () => {
  it('uses the /graveward/ base path and no UI kit', () => {
    expect(readFileSync(join(web, 'vite.config.ts'), 'utf8')).toContain("base: '/graveward/'");
    const pkg = JSON.parse(readFileSync(join(web, 'package.json'), 'utf8'));
    const deps = Object.keys({ ...pkg.dependencies, ...pkg.devDependencies });
    expect(
      deps.filter((d) =>
        /tailwind|bootstrap|mui|material|chakra|antd|styled|emotion|radix|shadcn|react-router/.test(
          d
        )
      )
    ).toEqual([]);
  });
  it('is a workspace and the deploy workflow publishes web/dist with deploy-pages', () => {
    const root = JSON.parse(readFileSync(join(repo, 'package.json'), 'utf8'));
    expect(root.workspaces).toContain('web');
    const wf = readFileSync(join(repo, '.github/workflows/pages.yml'), 'utf8');
    expect(wf).toContain('actions/deploy-pages');
    expect(wf).toContain('web/dist');
  });
  it('loads IM Fell English from Google Fonts with a serif fallback', () => {
    expect(readFileSync(join(web, 'index.html'), 'utf8')).toContain('family=IM+Fell+English');
    expect(readFileSync(join(web, 'src/styles/tokens.css'), 'utf8')).toMatch(
      /'IM Fell English'[^;]*serif;/
    );
  });
});

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

describe('design tokens (steering)', () => {
  const css = readFileSync(join(web, 'src/styles/tokens.css'), 'utf8');
  const token = (name: string) =>
    new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`).exec(css)?.[1] as string;
  const expected: Record<string, string> = {
    night: '#0b0d12',
    moon: '#e8e4d8',
    alive: '#7bc47f',
    dormant: '#9aa3b2',
    zombie: '#b5c94a',
    deceased: '#c9b78a',
    abandoned: '#b08d6a',
    changeling: '#c58be0',
    phantom: '#8fc7ff',
    cursed: '#ff5a5a',
    unknown: '#6b7280',
  };
  it.each(Object.entries(expected))('--%s is %s exactly', (name, hex) => {
    expect(token(name).toLowerCase()).toBe(hex);
  });
  it('--fog is the steering value', () => {
    expect(css).toContain('--fog: rgba(190, 200, 220, 0.08)');
  });
  it('every text colour reaches WCAG AA (4.5:1) on --night and on the panel', () => {
    const night = token('night');
    const panel = token('panel');
    for (const name of [
      'alive',
      'dormant',
      'zombie',
      'deceased',
      'abandoned',
      'changeling',
      'phantom',
      'cursed',
      'unknown-ink',
      'ink-dim',
      'moon',
      'lantern',
    ]) {
      const c = token(name);
      expect(contrast(c, night), `${name} on night`).toBeGreaterThanOrEqual(4.5);
      expect(contrast(c, panel), `${name} on panel`).toBeGreaterThanOrEqual(4.5);
    }
  });
});

describe('samples and recordings (Req 7, 8)', () => {
  it('has the four samples with the spec’s titles', () => {
    expect(SAMPLES.map((s) => s.title)).toEqual([
      "An agent's hallucinated installs",
      'Hijack week, Sept 2025',
      'A 2019 Express app',
      'Your own repo',
    ]);
    expect(SAMPLES[3].text).toBeNull();
  });
  it('hijack week names the three hijacked versions; the Express app has the listed packages', () => {
    const hijack = SAMPLES[1].text as string;
    for (const s of ['"chalk": "5.6.1"', '"debug": "4.4.2"', '"@ctrl/tinycolor": "4.1.1"'])
      expect(hijack).toContain(s);
    const express = SAMPLES[2].text as string;
    for (const s of [
      'request',
      'moment',
      'node-uuid',
      'left-pad',
      '"lodash": "4.17.15"',
      'bluebird',
      '"express": "4.16.0"',
    ])
      expect(express).toContain(s);
  });
  it.each(['hallucinated-installs', 'hijack-week', 'express-2019'])(
    'recorded/%s.json is dated and complete',
    (id) => {
      const file = join(web, 'public/recorded', `${id}.json`);
      expect(existsSync(file)).toBe(true);
      const rec = JSON.parse(readFileSync(file, 'utf8'));
      expect(rec.recordedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(rec.results.length).toBeGreaterThan(0);
      for (const r of rec.results) expect(r.evidence.length).toBeGreaterThan(0);
      expect(SAMPLES.find((s) => s.id === id)?.text).toBe(rec.input);
    }
  );
});

describe('Ward your agent snippets (Req 10.1)', () => {
  it('hook runs the fetched CLI on PreToolUse shell', () => {
    const hook = JSON.parse(HOOK_JSON);
    expect(hook.hooks[0]).toMatchObject({
      trigger: 'PreToolUse',
      matcher: 'shell',
      action: { type: 'command', command: 'node .kiro/graveward.mjs hook' },
    });
  });
  it('curl, MCP and Power lines point at the repository', () => {
    expect(CURL_LINE).toContain(
      'https://raw.githubusercontent.com/acirema792/graveward/main/bin/graveward.mjs'
    );
    expect(CURL_LINE).toContain('-o .kiro/graveward.mjs');
    expect(JSON.parse(MCP_JSON).mcpServers.graveward.command).toBe('node');
    expect(POWER_COMMAND).toBe(
      'kiro-cli powers install https://github.com/acirema792/graveward/tree/main/power/graveward'
    );
  });
});
