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

import { readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import {
  CheckResult,
  DataSource,
  Spec,
  checkSpecs,
  parseInstallCommand,
  parsePackageJson,
} from 'graveward-core';
import { findBareInstallDirs } from './bare-install.js';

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
}

const ALLOW: HookDecision = { exitCode: 0, stdout: '', stderr: '' };
const CONCURRENCY = 8;

async function readManifestFromDisk(dir: string): Promise<string | undefined> {
  try {
    return await readFile(join(dir, 'package.json'), 'utf8');
  } catch {
    return undefined;
  }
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
    const specs: Spec[] = parseInstallCommand(command).specs;
    const origins = new Map<Spec, string>();
    const notes: string[] = [];
    const seen = new Set(specs.map((s) => s.rawSpec));

    const startDir = startDirectory(payload, options.cwd ?? process.cwd());
    const readManifest = options.readManifest ?? readManifestFromDisk;
    for (const dir of findBareInstallDirs(command, startDir)) {
      const text = await readManifest(dir);
      if (text === undefined) continue; // no package.json: nothing to install
      const parsed = parsePackageJson(text);
      if (parsed.error) {
        notes.push(`Graveward error: ${join(dir, 'package.json')}: ${parsed.error}\n`);
        continue;
      }
      for (const spec of parsed.specs) {
        if (seen.has(spec.rawSpec)) continue;
        seen.add(spec.rawSpec);
        specs.push(spec);
        origins.set(spec, join(dir, 'package.json'));
      }
    }

    if (specs.length === 0) {
      return notes.length ? { exitCode: 0, stdout: '', stderr: notes.join('') } : ALLOW;
    }
    const results = await checkSpecs(specs, makeDataSource(), { concurrency: CONCURRENCY });
    const decision = toDecision(results, origins);
    return notes.length ? { ...decision, stderr: notes.join('') + decision.stderr } : decision;
  } catch (error) {
    return failOpen(error instanceof Error ? error.message : String(error));
  }
}

function failOpen(reason: string): HookDecision {
  return { exitCode: 0, stdout: '', stderr: `Graveward error: ${reason}\n` };
}

/**
 * Turn check results into a decision. BLOCK beats WARN. `origins` maps specs that came from a
 * package.json (bare installs) to that file, so the message says where the package is declared.
 */
export function toDecision(
  results: CheckResult[],
  origins: Map<Spec, string> = new Map()
): HookDecision {
  const blocked = results.filter((r) => r.action === 'BLOCK');
  const warned = results.filter((r) => r.action === 'WARN');
  const list = (rs: CheckResult[]) =>
    rs.map((r) => `  - ${describe(r, origins.get(r.spec))}`).join('\n') + '\n';
  const warning =
    'Graveward warning: these packages are deprecated, abandoned or have known issues. ' +
    'Prefer the suggested successor and tell the user.\n' +
    list(warned);

  if (blocked.length > 0) {
    return {
      exitCode: 2,
      stdout: '',
      stderr:
        `Graveward blocked ${blocked.length} package(s). Do not install them. ` +
        `Use the suggested successor instead, or ask the user.\n` +
        list(blocked) +
        (warned.length > 0 ? warning : ''),
    };
  }

  if (warned.length > 0) {
    return { exitCode: 0, stdout: warning, stderr: '' };
  }

  return ALLOW;
}

function describe(result: CheckResult, origin?: string): string {
  const evidence = result.evidence.map((e) => `${e.kind}: ${e.detail}`).join('; ');
  const successor = result.successor ? ` Try: ${result.successor.value}` : '';
  const from = origin ? ` [declared in ${origin}]` : '';
  return `${result.spec.rawSpec}: ${result.verdict} (${evidence})${successor}${from}`;
}
