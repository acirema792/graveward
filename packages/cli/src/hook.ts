/**
 * Kiro PreToolUse decision for shell calls.
 * Reads the hook JSON, finds install commands, and decides the exit code and stderr message.
 *
 * Exit codes (Kiro contract, docs/kiro-hook-contract.md):
 *   2  block: stderr goes to the agent, the command does not run
 *   0  allow: a WARN note may go to stderr; malformed input and internal errors also exit 0
 *      (fail open), with the reason on stderr
 */

import { CheckResult, DataSource, parseInstallCommand, scanCommand } from 'graveward-core';

export interface HookDecision {
  exitCode: 0 | 2;
  stderr: string;
}

const ALLOW: HookDecision = { exitCode: 0, stderr: '' };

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

/**
 * Decide on one hook payload. `makeDataSource` runs only when the command contains an install,
 * so ordinary shell calls never touch the network.
 */
export async function decideHook(
  input: string,
  makeDataSource: () => DataSource
): Promise<HookDecision> {
  if (!input.trim()) {
    return { exitCode: 0, stderr: 'Graveward error: hook received no input\n' };
  }

  let payload: unknown;
  try {
    payload = JSON.parse(input);
  } catch {
    return { exitCode: 0, stderr: 'Graveward error: hook input is not JSON\n' };
  }

  const command = extractCommand(payload);
  if (!command || parseInstallCommand(command).specs.length === 0) {
    return ALLOW;
  }

  try {
    const results = await scanCommand(command, makeDataSource());
    return toDecision(results);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return { exitCode: 0, stderr: `Graveward error: ${message}\n` };
  }
}

/**
 * Turn check results into a decision. BLOCK beats WARN; WARN exits 0 with a note.
 */
export function toDecision(results: CheckResult[]): HookDecision {
  const blocked = results.filter((r) => r.action === 'BLOCK');
  const warned = results.filter((r) => r.action === 'WARN');

  if (blocked.length > 0) {
    const lines = blocked.map(describe);
    return {
      exitCode: 2,
      stderr:
        `Graveward blocked ${blocked.length} package(s). Do not install them. ` +
        `Use the suggested successor instead, or ask the user.\n` +
        lines.map((l) => `  - ${l}`).join('\n') +
        '\n',
    };
  }

  if (warned.length > 0) {
    const lines = warned.map(describe);
    return {
      exitCode: 0,
      stderr:
        'Graveward warning: these packages are deprecated, abandoned or have known issues. ' +
        'Prefer the suggested successor and tell the user.\n' +
        lines.map((l) => `  - ${l}`).join('\n') +
        '\n',
    };
  }

  return ALLOW;
}

function describe(result: CheckResult): string {
  const evidence = result.evidence.map((e) => `${e.kind}: ${e.detail}`).join('; ');
  const successor = result.successor ? ` Try: ${result.successor.value}` : '';
  return `${result.spec.rawSpec}: ${result.verdict} (${evidence})${successor}`;
}
