import {
  parseInstallCommand,
  parsePackageJson,
  parsePackageLock,
  parsePnpmLock,
  parseYarnLock,
  parseSpec,
  type ParseResult,
  type Spec,
} from '../engine';
import { looksLikePnpmLock, looksLikeYarnLock } from './lockfile-markers';
import { stripFences } from './strip-fences';
import {
  ACCEPTED_KINDS,
  KIND_LABEL,
  LOCKFILE_VARIANT_KINDS,
  type DetectedInput,
  type DetectError,
  type InputKind,
} from './types';

const GITHUB_URL =
  /^(?:https?:\/\/)?(?:www\.)?github\.com\/([\w.-]+)\/([\w.-]+?)(?:\.git)?(?:\/(?:tree|blob)\/[^\s]*|\/)?$/i;
const GITHUB_SHORTHAND = /^([\w.-]+)\/([\w.-]+)$/;
const INSTALL_COMMAND = /(?:^|[\s;&|(])(?:npm|pnpm|yarn|bun)\s+(?:install|add|i)(?:\s|$)/;

function plural(n: number, one: string, many = `${one}s`): string {
  return `${n} ${n === 1 ? one : many}`;
}

function helpfulError(reason: string): DetectError {
  const kinds = ACCEPTED_KINDS.flatMap((k) =>
    k === 'package-lock' ? [k, ...LOCKFILE_VARIANT_KINDS] : [k]
  )
    .map((k) => KIND_LABEL[k])
    .join('; ');
  return { acceptedKinds: [...ACCEPTED_KINDS], message: `${reason} Graveward accepts: ${kinds}.` };
}

function tryJson(text: string): Record<string, unknown> | null {
  if (!text.startsWith('{')) return null;
  try {
    const value: unknown = JSON.parse(text);
    return value && typeof value === 'object' && !Array.isArray(value)
      ? (value as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

function skippedNote(parsed: ParseResult): string {
  const n = parsed.skipped.length;
  if (n === 0) return '';
  const reasons = [...new Set(parsed.skipped.map((s) => s.reason))].join(', ');
  return `, skipped ${n} (${reasons})`;
}

/**
 * Work out what the pasted text is. Pure and total: for any string it returns exactly one
 * DetectedInput or one DetectError, and never throws.
 * Order, most to least specific: github-url, package-lock, package-json, pnpm-lock, yarn-lock,
 * install-command, spec-list.
 */
export function detect(raw: string): DetectedInput | DetectError {
  try {
    return detectUnsafe(stripFences(raw));
  } catch {
    return helpfulError('That input could not be read.');
  }
}

function detectUnsafe(text: string): DetectedInput | DetectError {
  if (!text) return helpfulError('Nothing to check yet.');

  // 1. GitHub repository
  const gh =
    GITHUB_URL.exec(text) ?? (/^[\w.-]+\/[\w.-]+$/.test(text) ? GITHUB_SHORTHAND.exec(text) : null);
  if (gh && !text.includes(' ')) {
    const owner = gh[1];
    const repo = gh[2].replace(/\.git$/i, '');
    return {
      kind: 'github-url',
      specs: [],
      repo: { owner, repo },
      message: `Detected: GitHub repository ${owner}/${repo}. Graveward will read its package-lock.json, pnpm-lock.yaml, yarn.lock or package.json from the default branch.`,
    };
  }

  // 2 and 3. JSON documents
  const json = tryJson(text);
  if (json) {
    if ('lockfileVersion' in json) {
      const version = Number(json.lockfileVersion);
      if (![1, 2, 3].includes(version)) {
        return helpfulError(
          `That lockfile reports lockfileVersion ${String(json.lockfileVersion)}; only 1, 2 and 3 are supported.`
        );
      }
      const parsed = parsePackageLock(text);
      if (parsed.error) return helpfulError(parsed.error + '.');
      if (parsed.specs.length === 0)
        return helpfulError('That package-lock.json lists no packages.');
      return {
        kind: 'package-lock',
        specs: parsed.specs,
        lockfileVersion: version as 1 | 2 | 3,
        message: `Detected: package-lock.json v${version}, ${plural(parsed.specs.length, 'package')}`,
      };
    }
    const parsed = parsePackageJson(text);
    if (parsed.error) return helpfulError(parsed.error + '.');
    if (parsed.specs.length === 0) {
      return helpfulError(
        'That JSON has no dependencies, devDependencies, optionalDependencies or peerDependencies.'
      );
    }
    return {
      kind: 'package-json',
      specs: parsed.specs,
      message: `Detected: package.json, ${plural(parsed.specs.length, 'dependency', 'dependencies')}`,
    };
  }

  // 4. pnpm-lock.yaml and yarn.lock
  if (looksLikePnpmLock(text)) {
    const parsed = parsePnpmLock(text);
    if (parsed.error) return helpfulError(parsed.error + '.');
    if (parsed.specs.length === 0) return helpfulError('That pnpm-lock.yaml lists no packages.');
    return {
      kind: 'pnpm-lock',
      specs: parsed.specs,
      message: `Detected: pnpm-lock.yaml, ${plural(parsed.specs.length, 'package')}${skippedNote(parsed)}`,
    };
  }
  if (looksLikeYarnLock(text)) {
    const parsed = parseYarnLock(text);
    if (parsed.error) return helpfulError(parsed.error + '.');
    if (parsed.specs.length === 0) return helpfulError('That yarn.lock lists no packages.');
    return {
      kind: 'yarn-lock',
      specs: parsed.specs,
      message: `Detected: yarn.lock, ${plural(parsed.specs.length, 'package')}${skippedNote(parsed)}`,
    };
  }

  // 5. Install command
  if (INSTALL_COMMAND.test(text)) {
    const parsed = parseInstallCommand(text);
    if (parsed.specs.length > 0) {
      return {
        kind: 'install-command',
        specs: parsed.specs,
        message: `Detected: install command, parsed ${plural(parsed.specs.length, 'package')}${skippedNote(parsed)}`,
      };
    }
    return helpfulError('That install command names no registry packages.');
  }

  // 6. Plain list of specs (every token must be a valid spec; prose is not a package list)
  const tokens = text.split(/[\s,]+/).filter(Boolean);
  const specs: Spec[] = [];
  for (const token of tokens) {
    const parsed = parseSpec(token);
    if (!parsed) return helpfulError(`"${token.slice(0, 40)}" is not a package name or spec.`);
    specs.push({ rawSpec: token, name: parsed.name, range: parsed.range, source: 'command' });
  }
  if (specs.length === 0) return helpfulError('No package names found.');
  return {
    kind: 'spec-list',
    specs,
    message: `Detected: package list, ${plural(specs.length, 'package')}`,
  };
}

export type { InputKind };
