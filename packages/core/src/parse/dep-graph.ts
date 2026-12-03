/**
 * Dependency tree from a package-lock.json (v1, v2, v3).
 * For each name@version it reports how deep it sits (0 = direct dependency), how many
 * packages depend on it, directly or transitively (blast radius), and the shortest path
 * from the project root ("who invited the ghost").
 * Pure and browser-safe. Never throws; unparseable input yields an empty tree.
 */

export interface DepInfo {
  name: string;
  version: string;
  /** 0 = direct dependency of the root project. */
  depth: number;
  /** Packages that depend on this one, directly or transitively. */
  dependents: number;
  /** Shortest chain of package names from the root's direct dependency down to this package. */
  path: string[];
}

/** Keyed by `name@version`, the same string as `Spec.rawSpec` for lockfile specs. */
export type DepTree = Record<string, DepInfo>;

interface RawNode {
  key: string; // lockfile path, e.g. node_modules/a/node_modules/b
  name: string;
  version: string;
  deps: string[]; // names this package depends on
}

const ROOT_DEP_FIELDS = [
  'dependencies',
  'devDependencies',
  'optionalDependencies',
  'peerDependencies',
];
const NODE_DEP_FIELDS = ['dependencies', 'optionalDependencies', 'peerDependencies', 'requires'];

export function buildDepTree(text: string): DepTree {
  try {
    const lock = JSON.parse(text) as Record<string, unknown>;
    if (!lock || typeof lock !== 'object') return {};
    const version = Number(lock.lockfileVersion);
    let packages: Record<string, Record<string, unknown>> | undefined;
    if ((version === 2 || version === 3) && isRecord(lock.packages)) {
      packages = lock.packages as Record<string, Record<string, unknown>>;
    } else if (isRecord(lock.dependencies) && version >= 1 && version <= 3) {
      packages = flattenV1(lock.dependencies as Record<string, unknown>);
    }
    return packages ? analyse(packages) : {};
  } catch {
    return {};
  }
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

/** v1 nests `dependencies` and lists `requires`; express it as a v2-style flat path map. */
function flattenV1(
  deps: Record<string, unknown>,
  prefix = '',
  out: Record<string, Record<string, unknown>> = {}
): Record<string, Record<string, unknown>> {
  for (const [name, raw] of Object.entries(deps)) {
    if (!isRecord(raw)) continue;
    const key = `${prefix}node_modules/${name}`;
    out[key] = { name, version: raw.version, dependencies: raw.requires };
    if (isRecord(raw.dependencies)) flattenV1(raw.dependencies, `${key}/`, out);
  }
  return out;
}

function nameFromPath(key: string): string {
  const idx = key.lastIndexOf('node_modules/');
  return idx === -1 ? key : key.slice(idx + 'node_modules/'.length);
}

/** Node resolution: look in the package's own node_modules, then each ancestor's. */
function resolveDep(packages: Record<string, unknown>, from: string, dep: string): string | null {
  let base = from;
  for (;;) {
    const candidate = `${base ? base + '/' : ''}node_modules/${dep}`;
    if (candidate in packages) return candidate;
    if (!base) return null;
    const idx = base.lastIndexOf('/node_modules/');
    base = idx === -1 ? '' : base.slice(0, idx);
  }
}

function depNames(entry: Record<string, unknown>, fields: string[]): string[] {
  const names = new Set<string>();
  for (const f of fields) {
    if (isRecord(entry[f])) for (const n of Object.keys(entry[f] as object)) names.add(n);
  }
  return [...names];
}

function analyse(packages: Record<string, Record<string, unknown>>): DepTree {
  const nodes: RawNode[] = [];
  const index = new Map<string, number>();
  for (const [key, entry] of Object.entries(packages)) {
    if (key === '' || !isRecord(entry)) continue;
    const name = typeof entry.name === 'string' ? entry.name : nameFromPath(key);
    if (typeof entry.version !== 'string' || !name) continue;
    index.set(key, nodes.length);
    nodes.push({ key, name, version: entry.version, deps: depNames(entry, NODE_DEP_FIELDS) });
  }
  if (nodes.length === 0) return {};

  const out: number[][] = nodes.map((n) => {
    const targets = new Set<number>();
    for (const d of n.deps) {
      const hit = resolveDep(packages, n.key, d);
      const i = hit === null ? undefined : index.get(hit);
      if (i !== undefined) targets.add(i);
    }
    return [...targets];
  });
  const incoming: number[][] = nodes.map(() => []);
  out.forEach((targets, from) => targets.forEach((to) => incoming[to].push(from)));

  // Roots: the project's declared dependencies; without them, packages nobody depends on.
  let roots: number[] = [];
  const rootEntry = packages[''];
  if (isRecord(rootEntry)) {
    for (const d of depNames(rootEntry, ROOT_DEP_FIELDS)) {
      const hit = resolveDep(packages, '', d);
      const i = hit === null ? undefined : index.get(hit);
      if (i !== undefined) roots.push(i);
    }
  }
  if (roots.length === 0) roots = nodes.map((_, i) => i).filter((i) => incoming[i].length === 0);

  // Breadth-first from the roots: shortest depth and the parent chain.
  const depth = new Array<number>(nodes.length).fill(-1);
  const parent = new Array<number>(nodes.length).fill(-1);
  const queue: number[] = [];
  for (const r of roots) {
    if (depth[r] === -1) {
      depth[r] = 0;
      queue.push(r);
    }
  }
  for (let q = 0; q < queue.length; q++) {
    const cur = queue[q];
    for (const next of out[cur]) {
      if (depth[next] === -1) {
        depth[next] = depth[cur] + 1;
        parent[next] = cur;
        queue.push(next);
      }
    }
  }

  const tree: DepTree = {};
  nodes.forEach((n, i) => {
    const chain: string[] = [];
    if (depth[i] === -1) {
      // Not reachable from the root (extraneous or cyclic island): report it standing alone.
      chain.push(n.name);
    } else {
      for (let c = i; c !== -1; c = parent[c]) chain.unshift(nodes[c].name);
    }
    const info: DepInfo = {
      name: n.name,
      version: n.version,
      depth: depth[i] === -1 ? 1 : depth[i],
      dependents: countAncestors(i, incoming),
      path: chain,
    };
    const key = `${n.name}@${n.version}`;
    const existing = tree[key];
    if (!existing) {
      tree[key] = info;
    } else {
      // The same name@version installed in several places: keep the shallowest route.
      tree[key] = {
        ...(info.depth < existing.depth ? info : existing),
        dependents: Math.max(info.dependents, existing.dependents),
      };
    }
  });
  return tree;
}

/** Number of distinct packages that reach `start` by following dependency edges backwards. */
function countAncestors(start: number, incoming: number[][]): number {
  const seen = new Set<number>([start]);
  const stack = [start];
  while (stack.length > 0) {
    const cur = stack.pop() as number;
    for (const from of incoming[cur]) {
      if (!seen.has(from)) {
        seen.add(from);
        stack.push(from);
      }
    }
  }
  return seen.size - 1;
}
