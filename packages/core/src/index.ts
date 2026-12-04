// Graveward Core Engine public API

export { check, checkSpecs, scanFile, scanCommand, type CheckOptions } from './engine.js';

export type {
  Verdict,
  Action,
  Evidence,
  Spec,
  ParseResult,
  Advisory,
  Facts,
  CheckResult,
} from './types.js';

export { Successor } from './data/loader.js';

export { parseInstallCommand } from './parse/install-command.js';
export { NPM_INSTALL_ALIASES, takesValue } from './parse/subcommand.js';
export { stripComments, stripHeredocs } from './parse/shell.js';
export { MAX_COMMAND_LENGTH } from './parse/dynamic.js';
export { parsePackageJson } from './parse/package-json.js';
export { parsePackageLock } from './parse/package-lock.js';
export { parsePnpmLock } from './parse/pnpm-lock.js';
export { parseYarnLock } from './parse/yarn-lock.js';
export { buildDepTree, type DepTree, type DepInfo } from './parse/dep-graph.js';
export { parseSpec, formatSpec } from './parse/npm-spec.js';

export { DataSource, SourceError } from './sources/datasource.js';
export { FixtureDataSource } from './sources/fixture.js';
export { LiveHttpDataSource, type LiveHttpOptions } from './sources/live-http.js';

export { classify } from './rules/classify.js';
export {
  detectChangeling,
  isChangelingCandidate,
  type PopularPackage,
} from './rules/changeling.js';
export { thresholds } from './rules/thresholds.js';

export { gatherFacts, resolveSpecVersion } from './facts.js';

export { loadSuccessors, loadPopularPackages } from './data/loader.js';

export const version = '1.0.0';
