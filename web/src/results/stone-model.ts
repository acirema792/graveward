import type { CheckResult, Action, DepTree, Verdict } from '../engine';
import { SHAPE_OF, epitaphOf, type StoneShape } from './verdicts';

export interface Stone {
  key: string;
  name: string;
  /** Version or range as requested, when known. */
  version?: string;
  verdict: Verdict;
  action: Action;
  shape: StoneShape;
  /** 1..5 from the number of packages that depend on this one (blast radius). */
  height: number;
  /** Packages depending on this one, directly or transitively. */
  dependents: number;
  /** 0 = front row (direct dependency); larger recedes into the fog (capped at MAX_ROW). */
  row: number;
  /** Deterministic jitter in [0, 1) derived from the name, used to place the stone. */
  jitter: number;
  epitaph: string;
  result: CheckResult;
}

export const MAX_ROW = 3;
export const MAX_HEIGHT = 5;

/** FNV-1a: stable across runs and platforms. */
export function hashName(name: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < name.length; i++) {
    h ^= name.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

/** 1 for a leaf nobody depends on, up to 5 for a package half the tree stands on. */
export function heightFor(dependents: number): number {
  const d = Math.max(0, Math.floor(Number.isFinite(dependents) ? dependents : 0));
  return Math.min(MAX_HEIGHT, 1 + Math.floor(Math.log2(d + 1)));
}

export function stoneKey(r: CheckResult, index: number): string {
  return `${index}:${r.spec.rawSpec}`;
}

/** Map each CheckResult (plus the lockfile's dependency tree, when there is one) to a Stone. */
export function toStones(results: CheckResult[], depTree?: DepTree): Stone[] {
  return results.map((r, index) => {
    const info = depTree?.[r.spec.rawSpec];
    const dependents = info?.dependents ?? 0;
    return {
      key: stoneKey(r, index),
      name: r.spec.name,
      version: r.spec.range,
      verdict: r.verdict,
      action: r.action,
      shape: SHAPE_OF[r.verdict],
      height: heightFor(dependents),
      dependents,
      row: info ? Math.min(MAX_ROW, info.depth) : 0,
      jitter: (hashName(r.spec.rawSpec) % 10000) / 10000,
      epitaph: epitaphOf(r),
      result: r,
    };
  });
}
