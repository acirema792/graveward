/**
 * The ONLY module in /web that imports from the engine (packages/core).
 * Everything else in the web app goes through here, so there is one decision path:
 * parse and classify with the real engine, never re-implement it in the browser.
 */
import {
  checkSpecs,
  parseInstallCommand,
  parsePackageJson,
  parsePackageLock,
  parsePnpmLock,
  parseYarnLock,
  parseSpec,
  buildDepTree,
  classify,
  LiveHttpDataSource,
  thresholds,
  type CheckResult,
  type Spec,
  type ParseResult,
  type Verdict,
  type Action,
  type Evidence,
  type Facts,
  type DepTree,
  type DepInfo,
} from 'graveward-core';

export type { CheckResult, Spec, ParseResult, Verdict, Action, Evidence, Facts, DepTree, DepInfo };
export type Successor = NonNullable<CheckResult['successor']>;

export {
  parseInstallCommand,
  parsePackageJson,
  parsePackageLock,
  parsePnpmLock,
  parseYarnLock,
  parseSpec,
  buildDepTree,
  classify,
  thresholds,
};

export interface DigRun {
  /** Specs to examine (already deduplicated). */
  specs: Spec[];
  /** Aborts every in-flight request and stops the run. */
  signal: AbortSignal;
  /** Called after each package is examined: real completions, no timers. */
  onProgress: (done: number, total: number) => void;
}

/** Same signature as {@link runEngine}; tests inject a fake with this shape. */
export type EngineRunner = (run: DigRun) => Promise<CheckResult[]>;

/** Specs examined in parallel in the browser (the data source also caps requests at 8). */
const BROWSER_CONCURRENCY = 8;

/** Run the real engine in the browser against the public APIs (global fetch). */
export const runEngine: EngineRunner = ({ specs, signal, onProgress }) =>
  checkSpecs(specs, new LiveHttpDataSource({ signal }), {
    signal,
    onProgress,
    concurrency: BROWSER_CONCURRENCY,
  });
