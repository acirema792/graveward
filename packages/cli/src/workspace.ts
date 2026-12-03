/**
 * What the project around a directory says about its dependencies:
 *  - workspace packages: names of the packages listed by the nearest ancestor package.json
 *    "workspaces" (npm, yarn) or pnpm-workspace.yaml "packages" (pnpm). They are local, not on npm.
 *  - private scopes: scopes that a .npmrc (this directory or an ancestor) maps to another registry,
 *    as in `@corp:registry=https://npm.corp.example/`.
 * Graveward never checks either against the public registry. Reads files; the engine stays pure.
 */

import { readFile, readdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import type { Spec } from 'graveward-core';

export interface ProjectContext {
  workspaceNames: string[];
  privateScopes: string[];
}

const MAX_DIRECTORIES = 5000;

async function readText(path: string): Promise<string | undefined> {
  try {
    return await readFile(path, 'utf8');
  } catch {
    return undefined;
  }
}

/** `dir` and every ancestor, nearest first. */
function ancestors(dir: string): string[] {
  const out: string[] = [];
  for (let d = dir; ; d = dirname(d)) {
    out.push(d);
    if (dirname(d) === d) return out;
  }
}

/** The `packages:` list of a pnpm-workspace.yaml (block sequence of plain or quoted strings). */
function pnpmPatterns(yaml: string): string[] {
  const out: string[] = [];
  let inPackages = false;
  for (const raw of yaml.split(/\r?\n/)) {
    const line = raw.replace(/\s+#.*$/, '').trimEnd();
    if (!line.trim()) continue;
    if (/^\S/.test(line)) {
      inPackages = /^packages\s*:\s*$/.test(line);
      continue;
    }
    const item = inPackages ? /^\s*-\s*(.+)$/.exec(line) : null;
    if (item) out.push(item[1].trim().replace(/^(["'])(.*)\1$/, '$2'));
  }
  return out;
}

/** The "workspaces" globs of a package.json: an array, or `{ packages: [...] }` (yarn). */
function manifestPatterns(text: string): string[] {
  try {
    const pkg = JSON.parse(text) as { workspaces?: unknown };
    const ws = pkg.workspaces;
    const list = Array.isArray(ws) ? ws : (ws as { packages?: unknown } | undefined)?.packages;
    return Array.isArray(list) ? list.filter((p): p is string => typeof p === 'string') : [];
  } catch {
    return [];
  }
}

async function subdirectories(dir: string): Promise<string[]> {
  try {
    const entries = await readdir(dir, { withFileTypes: true });
    return entries
      .filter((e) => e.isDirectory() && e.name !== 'node_modules' && !e.name.startsWith('.'))
      .map((e) => e.name);
  } catch {
    return [];
  }
}

/** Directories under `root` that match one workspace glob (`*`, `**`, literal segments). */
async function expandGlob(root: string, pattern: string, budget: { left: number }) {
  const segments = pattern.replace(/^\.\//, '').replace(/\/+$/, '').split('/').filter(Boolean);
  const found: string[] = [];
  const walk = async (base: string, i: number): Promise<void> => {
    if (budget.left-- <= 0) return;
    if (i === segments.length) {
      found.push(base);
      return;
    }
    const segment = segments[i];
    if (segment === '**') {
      await walk(base, i + 1);
      for (const name of await subdirectories(base)) await walk(join(base, name), i);
    } else if (segment.includes('*')) {
      const escaped = segment.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '[^/]*');
      const re = new RegExp(`^${escaped}$`);
      for (const name of await subdirectories(base)) {
        if (re.test(name)) await walk(join(base, name), i + 1);
      }
    } else {
      await walk(join(base, segment), i + 1);
    }
  };
  await walk(root, 0);
  return found;
}

async function workspaceNames(dir: string): Promise<string[]> {
  for (const d of ancestors(dir)) {
    const manifest = await readText(join(d, 'package.json'));
    const yaml = await readText(join(d, 'pnpm-workspace.yaml'));
    const patterns = [
      ...(manifest ? manifestPatterns(manifest) : []),
      ...(yaml ? pnpmPatterns(yaml) : []),
    ];
    if (patterns.length === 0) continue;

    const budget = { left: MAX_DIRECTORIES };
    const members = new Set<string>();
    for (const pattern of patterns.filter((p) => !p.startsWith('!'))) {
      for (const m of await expandGlob(d, pattern, budget)) members.add(m);
    }
    for (const pattern of patterns.filter((p) => p.startsWith('!'))) {
      for (const m of await expandGlob(d, pattern.slice(1), budget)) members.delete(m);
    }
    const names: string[] = [];
    for (const member of members) {
      const text = await readText(join(member, 'package.json'));
      try {
        const name = (JSON.parse(text ?? '') as { name?: unknown }).name;
        if (typeof name === 'string') names.push(name);
      } catch {
        // a directory without a readable package.json is not a package
      }
    }
    return names;
  }
  return [];
}

/** Scopes mapped by `@scope:registry=<url>` to a registry other than registry.npmjs.org. */
async function privateScopes(dir: string): Promise<string[]> {
  const seen = new Map<string, boolean>(); // scope -> private; the nearest .npmrc wins
  for (const d of ancestors(dir)) {
    const text = await readText(join(d, '.npmrc'));
    if (!text) continue;
    for (const line of text.split(/\r?\n/)) {
      const m = /^\s*(@[^:\s=]+):registry\s*=\s*(.*?)\s*$/.exec(line);
      if (!m || seen.has(m[1])) continue;
      const url = m[2].replace(/^(["'])(.*)\1$/, '$2');
      seen.set(m[1], !/^https?:\/\/registry\.npmjs\.org(?:[/:]|$)/i.test(url));
    }
  }
  return [...seen].filter(([, isPrivate]) => isPrivate).map(([scope]) => scope);
}

export async function readProjectContext(dir: string): Promise<ProjectContext> {
  return { workspaceNames: await workspaceNames(dir), privateScopes: await privateScopes(dir) };
}

/** Drop the specs that are workspace packages or live in a private scope. */
export function withoutLocalPackages(specs: Spec[], context: ProjectContext): Spec[] {
  const names = new Set(context.workspaceNames);
  const scopes = new Set(context.privateScopes);
  return specs.filter((s) => !names.has(s.name) && !scopes.has(s.name.split('/')[0]));
}
