import type { Spec } from '../engine';

export type InputKind =
  | 'package-json'
  | 'package-lock'
  | 'pnpm-lock'
  | 'yarn-lock'
  | 'install-command'
  | 'spec-list'
  | 'github-url';

export const ACCEPTED_KINDS: InputKind[] = [
  'package-json',
  'package-lock',
  'install-command',
  'spec-list',
  'github-url',
];

/**
 * Lockfile variants that sit next to package-lock in the "Graveward accepts" list.
 * DetectError.acceptedKinds keeps naming the five input families above.
 */
export const LOCKFILE_VARIANT_KINDS: InputKind[] = ['pnpm-lock', 'yarn-lock'];

export const KIND_LABEL: Record<InputKind, string> = {
  'package-json': 'a package.json',
  'package-lock': 'a package-lock.json (v1, v2 or v3)',
  'pnpm-lock': 'a pnpm-lock.yaml (v5, v6 or v9)',
  'yarn-lock': 'a yarn.lock (classic or berry)',
  'install-command': 'an install command (npm, pnpm, yarn or bun)',
  'spec-list': 'a list of package names, one per line (name or name@version)',
  'github-url': 'a GitHub repository URL (github.com/owner/repo)',
};

export interface DetectedInput {
  kind: InputKind;
  /** Parsed by the engine's parsers. Empty for github-url until the file is fetched. */
  specs: Spec[];
  /** One line shown under the input, e.g. "Detected: package-lock.json v3, 212 packages". */
  message: string;
  lockfileVersion?: 1 | 2 | 3;
  /** github-url only. */
  repo?: { owner: string; repo: string };
}

export interface DetectError {
  acceptedKinds: InputKind[];
  message: string;
}

export function isDetectError(r: DetectedInput | DetectError): r is DetectError {
  return 'acceptedKinds' in r;
}
