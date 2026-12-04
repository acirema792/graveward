/**
 * Kiro PreToolUse decision for shell calls.
 * Reads the hook JSON, finds install commands, and decides the exit code and the message.
 *
 * Output channel (Kiro contract, docs/kiro-hook-contract.md): on exit 0 Kiro puts the hook's STDOUT
 * into the agent's context; on a non-zero exit it sends STDERR instead.
 *   BLOCK  exit 2, message on stderr, the command does not run
 *   WARN   exit 0, warning on STDOUT, the command runs
 *   ALLOW  exit 0, no output
 *   malformed input and internal errors fail open: exit 0, reason on stderr (not shown to the agent)
 *
 * Named installs (`npm i foo`) are checked from the command. Bare installs (`npm install`, `yarn`,
 * ...) are checked from the package.json in the directory they run in.
 */

import { access, readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import {
  CheckResult,
  DataSource,
  MAX_COMMAND_LENGTH,
  Spec,
  checkSpecs,
  parseInstallCommand,
  parsePackageJson,
  stripComments,
  stripHeredocs,
} from 'graveward-core';
import { findBareInstallDirs } from './bare-install.js';
import { readProjectContext, withoutLocalPackages } from './workspace.js';

export interface HookDecision {
  exitCode: 0 | 2;
  stdout: string;
  stderr: string;
}

export interface HookOptions {
  /** Directory the hook runs in. Default: process.cwd(). */
  cwd?: string;
  /** Read `<dir>/package.json`; undefined when there is none. Default: the file system. */
  readManifest?: (dir: string) => Promise<string | undefined>;
  /** Is `<dir>/node_modules/.bin/<name>` there? Default: the file system. */
  hasLocalBin?: (dir: string, name: string) => Promise<boolean>;
  /** Environment to read GRAVEWARD_FAIL_CLOSED from. Default: process.env. */
  env?: NodeJS.ProcessEnv;
}

/** Set GRAVEWARD_FAIL_CLOSED=1 to block a package that could not be verified (UNKNOWN). */
export const FAIL_CLOSED_ENV = 'GRAVEWARD_FAIL_CLOSED';

const ALLOW: HookDecision = { exitCode: 0, stdout: '', stderr: '' };
const CONCURRENCY = 8;

async function readManifestFromDisk(dir: string): Promise<string | undefined> {
  try {
    return await readFile(join(dir, 'package.json'), 'utf8');
  } catch {
    return undefined;
  }
}

async function hasLocalBinOnDisk(dir: string, name: string): Promise<boolean> {
  try {
    await access(join(dir, 'node_modules', '.bin', name));
    return true;
  } catch {
    return false;
  }
}

/**
 * `npx <name>` with no version runs a binary already in node_modules/.bin and downloads nothing,
 * so there is nothing to check. Any version or alias, and every real install, is still checked.
 */
async function dropLocalRunners(
  specs: Spec[],
  dir: string,
  hasLocalBin: (dir: string, name: string) => Promise<boolean>
): Promise<Spec[]> {
  const kept: Spec[] = [];
  for (const spec of specs) {
    const local =
      spec.runner && !spec.range && !spec.alias && (await hasLocalBin(dir, binName(spec.name)));
    if (!local) kept.push(spec);
  }
  return kept;
}

/** The bin of `@scope/tool` is usually `tool`. */
function binName(name: string): string {
  return name.slice(name.lastIndexOf('/') + 1);
}

/**
 * Pull the shell command out of a Kiro hook payload.
 * tool_input is an object with `command` for execute_bash, or a bare string.
 */
export function extractCommand(payload: unknown): string | undefined {
  if (!payload || typeof payload !== 'object') {
    return undefined;
  }
  const toolInput = (payload as { tool_input?: unknown }).tool_input;
  if (typeof toolInput === 'string') {
    return toolInput;
  }
  if (toolInput && typeof toolInput === 'object') {
    const command = (toolInput as { command?: unknown }).command;
    if (typeof command === 'string') {
      return command;
    }
  }
  return undefined;
}

/** The directory the command starts in: tool_input.cwd if set, else the hook's cwd. */
export function startDirectory(payload: unknown, fallback: string): string {
  const p = (payload ?? {}) as { cwd?: unknown; tool_input?: unknown };
  const base = typeof p.cwd === 'string' && p.cwd ? resolve(p.cwd) : resolve(fallback);
  const toolInput = p.tool_input;
  if (toolInput && typeof toolInput === 'object') {
    const cwd = (toolInput as { cwd?: unknown }).cwd;
    if (typeof cwd === 'string' && cwd) return resolve(base, cwd);
  }
  return base;
}

/**
 * Decide on one hook payload. `makeDataSource` runs only when there is something to check, so
 * ordinary shell calls never touch the network.
 */
export async function decideHook(
  input: string,
  makeDataSource: () => DataSource,
  options: HookOptions = {}
): Promise<HookDecision> {
  if (!input.trim()) {
    return failOpen('hook received no input');
  }

  let payload: unknown;
  try {
    payload = JSON.parse(input);
  } catch {
    return failOpen('hook input is not JSON');
  }

  const command = extractCommand(payload);
  if (!command) {
    return ALLOW;
  }

  try {
    const startDir = startDirectory(payload, options.cwd ?? process.cwd());
    const parsed = parseInstallCommand(command);
    const named = await dropLocalRunners(
      parsed.specs,
      startDir,
      options.hasLocalBin ?? hasLocalBinOnDisk
    );
    // Workspace siblings and private-registry scopes are not on the public registry: never check them.
    const specs: Spec[] = named.length
      ? withoutLocalPackages(named, await readProjectContext(startDir))
      : named;
    const origins = new Map<Spec, string>();
    const notes: string[] = [];
    const seen = new Set(specs.map((s) => s.rawSpec));

    const readManifest = options.readManifest ?? readManifestFromDisk;
    // A command past the limit is not parsed (parseInstallCommand says so), nor searched for bare installs.
    const bareDirs =
      command.length > MAX_COMMAND_LENGTH
        ? []
        : findBareInstallDirs(stripComments(stripHeredocs(command)), startDir);
    for (const dir of bareDirs) {
      const text = await readManifest(dir);
      if (text === undefined) continue; // no package.json: nothing to install
      const manifest = parsePackageJson(text, await readProjectContext(dir));
      if (manifest.error) {
        notes.push(`Graveward error: ${join(dir, 'package.json')}: ${manifest.error}\n`);
        continue;
      }
      for (const spec of manifest.specs) {
        if (seen.has(spec.rawSpec)) continue;
        seen.add(spec.rawSpec);
        specs.push(spec);
        origins.set(spec, join(dir, 'package.json'));
      }
    }

    const failClosed = (options.env ?? process.env)[FAIL_CLOSED_ENV] === '1';
    const blind = blindNote(parsed.dynamic);
    if (specs.length === 0) {
      const empty = withBlindNote(ALLOW, blind, failClosed);
      return notes.length ? { ...empty, stderr: notes.join('') + empty.stderr } : empty;
    }
    const results = await checkSpecs(specs, makeDataSource(), { concurrency: CONCURRENCY });
    const decision = withBlindNote(toDecision(results, origins, failClosed), blind, failClosed);
    return notes.length ? { ...decision, stderr: notes.join('') + decision.stderr } : decision;
  } catch (error) {
    return failOpen(error instanceof Error ? error.message : String(error));
  }
}

/** The line for an install whose package names are not in the command text (xargs, `$(...)`, ...). */
function blindNote(reasons: string[] | undefined): string {
  return reasons?.length
    ? `Graveward cannot see which packages this command installs (${reasons.join(', ')}); ` +
        'check them with graveward check before installing.\n'
    : '';
}

/**
 * Add the blind-install line to a decision: on STDOUT when the command runs, on stderr when it is
 * blocked, and a block of its own when `failClosed` is set.
 */
function withBlindNote(decision: HookDecision, note: string, failClosed: boolean): HookDecision {
  if (!note) return decision;
  if (decision.exitCode === 2) return { ...decision, stderr: decision.stderr + note };
  if (failClosed) return { exitCode: 2, stdout: '', stderr: decision.stdout + note };
  return { ...decision, stdout: decision.stdout + note };
}

function failOpen(reason: string): HookDecision {
  return { exitCode: 0, stdout: '', stderr: `Graveward error: ${reason}\n` };
}

/**
 * Turn check results into a decision. BLOCK beats WARN. `origins` maps specs that came from a
 * package.json (bare installs) to that file, so the message says where the package is declared.
 * A package that could not be verified (UNKNOWN) is allowed with one line per package on STDOUT,
 * or blocked when `failClosed` is set.
 */
export function toDecision(
  results: CheckResult[],
  origins: Map<Spec, string> = new Map(),
  failClosed = false
): HookDecision {
  const unknown = results.filter((r) => r.verdict === 'UNKNOWN');
  const blocked = results.filter(
    (r) => r.action === 'BLOCK' || (failClosed && r.verdict === 'UNKNOWN')
  );
  const warned = results.filter((r) => r.action === 'WARN');
  const unverified = unknown
    .map(
      (r) =>
        `Graveward could not verify ${r.spec.name} (${evidenceText(r)}); ` +
        'proceed with care and tell the user.\n'
    )
    .join('');
  const list = (rs: CheckResult[]) =>
    rs.map((r) => `  - ${describe(r, origins.get(r.spec))}`).join('\n') + '\n';
  const warning =
    'Graveward warning: these packages are deprecated, abandoned or have known issues. ' +
    'Prefer the suggested successor and tell the user.\n' +
    list(warned);

  if (blocked.length > 0) {
    const failClosedNote =
      failClosed && unknown.length > 0
        ? `${FAIL_CLOSED_ENV}=1 is set, so packages Graveward could not verify are blocked.\n`
        : '';
    return {
      exitCode: 2,
      stdout: '',
      stderr:
        `Graveward blocked ${blocked.length} package(s). Do not install them. ` +
        `Use the suggested successor instead, or ask the user.\n` +
        list(blocked) +
        (warned.length > 0 ? warning : '') +
        (failClosed ? failClosedNote : unverified),
    };
  }

  if (warned.length > 0 || unknown.length > 0) {
    return {
      exitCode: 0,
      stdout: (warned.length > 0 ? warning : '') + unverified,
      stderr: '',
    };
  }

  return ALLOW;
}

function evidenceText(result: CheckResult): string {
  return result.evidence.map((e) => e.detail).join('; ');
}

function describe(result: CheckResult, origin?: string): string {
  const evidence = result.evidence.map((e) => `${e.kind}: ${e.detail}`).join('; ');
  const successor = result.successor ? ` Try: ${result.successor.value}` : '';
  const from = origin ? ` [declared in ${origin}]` : '';
  return `${result.spec.rawSpec}: ${result.verdict} (${evidence})${successor}${from}`;
}
