#!/usr/bin/env node
// Graveward CLI
// check, scan, and hook commands for package dependency quality gates

import { access, readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import {
  check,
  checkSpecs,
  parsePackageJson,
  parsePackageLock,
  parsePnpmLock,
  parseYarnLock,
  CheckResult,
  ParseResult,
} from 'graveward-core';
import { createDataSource } from './data-source.js';
import { readProjectContext } from './workspace.js';
import { decideHook } from './hook.js';

// Exit codes
const EXIT_OK = 0;
const EXIT_BLOCK = 2;
const EXIT_ERROR = 1;

const VERSION = '1.0.0';

async function main() {
  const args = process.argv.slice(2);

  if (args.length === 0) {
    printUsage();
    return finish(EXIT_ERROR);
  }

  const command = args[0];

  switch (command) {
    case 'check':
      await handleCheck(args.slice(1));
      break;
    case 'scan':
      await handleScan(args.slice(1));
      break;
    case 'hook':
      await handleHook();
      break;
    case '--help':
    case '-h':
      printUsage();
      finish(EXIT_OK);
      break;
    default:
      console.error(`Unknown command: ${command}`);
      printUsage();
      finish(EXIT_ERROR);
  }
}

/**
 * Exit with `code` once stdout and stderr have flushed. Calling process.exit() straight after a
 * large console.log cuts a piped stdout at the pipe buffer (64 KiB), so wait for both streams.
 * Callers must `return finish(...)`: this does not stop the code after it.
 */
function finish(code: number): void {
  process.exitCode = code;
  process.stdout.write('', () => process.stderr.write('', () => process.exit(code)));
}

function printUsage() {
  console.log(`
Graveward CLI v${VERSION} - Package dependency quality gate

Usage:
  graveward check <specs...> [options]
    Check package specs from command line

  graveward scan <file> [options]
    Scan package.json, package-lock.json, pnpm-lock.yaml or yarn.lock
    Without a file: the first of package-lock.json, pnpm-lock.yaml, yarn.lock,
    package.json in the current directory

  graveward hook
    Read Kiro PreToolUse JSON from stdin and check install commands

Options:
  --json       Output as JSON array
  --markdown   Output in markdown format

Examples:
  graveward check react lodash request
  graveward check request@^2.0.0
  graveward scan package.json
  graveward scan package-lock.json
  graveward scan pnpm-lock.yaml
  graveward scan yarn.lock
  graveward scan
  cat hook-input.json | graveward hook
`);
}

function outputResults(results: CheckResult[]) {
  if (process.argv.includes('--json')) {
    console.log(JSON.stringify(results, null, 2));
  } else if (process.argv.includes('--markdown')) {
    printMarkdown(results);
  } else {
    printText(results);
  }
}

async function handleCheck(specs: string[]) {
  if (specs.length === 0) {
    console.error('Error: check command requires at least one spec');
    return finish(EXIT_ERROR);
  }

  // Filter out flags from specs
  const actualSpecs = specs.filter((s) => !s.startsWith('-'));

  if (actualSpecs.length === 0) {
    console.error('Error: check command requires at least one package spec');
    return finish(EXIT_ERROR);
  }

  const results = await check(actualSpecs, createDataSource());
  outputResults(results);
  return finish(results.some((r) => r.action === 'BLOCK') ? EXIT_BLOCK : EXIT_OK);
}

async function handleScan(args: string[]) {
  const filePath = args.find((a) => !a.startsWith('-')) ?? (await findManifest());
  if (!filePath) {
    console.error(
      `Error: scan command requires a file path, and none of ${MANIFEST_FILES.join(', ')} is in the current directory`
    );
    return finish(EXIT_ERROR);
  }
  let content: string;
  try {
    content = await readFile(filePath, 'utf8');
  } catch (err) {
    console.error(`Error: cannot read ${filePath}: ${err instanceof Error ? err.message : err}`);
    return finish(EXIT_ERROR);
  }
  if (!content.trim()) {
    console.error(`Error: ${filePath} is empty`);
    return finish(EXIT_ERROR);
  }

  const isLock = filePath.endsWith('package-lock.json') || filePath.endsWith('package-lock');
  const parsed = isLock
    ? parsePackageLock(content)
    : filePath.endsWith('pnpm-lock.yaml')
      ? parsePnpmLock(content)
      : filePath.endsWith('yarn.lock')
        ? parseYarnLock(content)
        : parsePackageJson(content, await readProjectContext(dirname(resolve(filePath))));
  if (parsed.error) {
    console.error(`Error: ${filePath}: ${parsed.error}`);
    return finish(EXIT_ERROR);
  }

  const results = parsed.specs.length ? await checkSpecs(parsed.specs, createDataSource()) : [];
  outputResults(results);
  outputSkipped(parsed.skipped, results.length);
  return finish(results.some((r) => r.action === 'BLOCK') ? EXIT_BLOCK : EXIT_OK);
}

/** What `scan` reads when no file is named, most precise first. */
const MANIFEST_FILES = ['package-lock.json', 'pnpm-lock.yaml', 'yarn.lock', 'package.json'];

async function findManifest(): Promise<string | undefined> {
  for (const file of MANIFEST_FILES) {
    try {
      await access(file);
      return file;
    } catch {
      // not here; try the next one
    }
  }
  return undefined;
}

const SKIP_TEXT: Record<ParseResult['skipped'][number]['reason'], string> = {
  'local-path': 'local-path',
  'git-url': 'git-url',
  tarball: 'tarball',
  'file:': 'file:',
  workspace: 'workspace package',
  'private-registry': 'private registry',
};

/**
 * Dependencies that do not come from the registry (git, file, link, tarball URL) are not checked.
 * Say so, next to the results. --json keeps stdout a plain array, so the notes go to stderr.
 */
function outputSkipped(skipped: ParseResult['skipped'], checked: number) {
  const json = process.argv.includes('--json');
  const markdown = process.argv.includes('--markdown');
  if (checked === 0 && !json) {
    console.log(skipped.length ? '0 dependencies checked' : '0 dependencies');
    if (markdown && skipped.length) {
      console.log('\n| Package | Verdict | Action | Evidence |');
      console.log('|---------|---------|--------|----------|');
    }
  }
  for (const s of skipped) {
    if (json) {
      console.error(
        `[SKIP] ${s.raw} - skipped, not checked against the registry (${SKIP_TEXT[s.reason]})`
      );
    } else if (markdown) {
      console.log(
        `| ${s.raw} | - | SKIPPED | not checked against the registry (${SKIP_TEXT[s.reason]}) |`
      );
    } else {
      console.log(
        `[SKIP] ${s.raw} - skipped, not checked against the registry (${SKIP_TEXT[s.reason]})`
      );
    }
  }
}

async function handleHook() {
  const input = await readAllStdin();
  const decision = await decideHook(input, createDataSource);
  // Exit only after both streams have flushed, so a piped message is never cut off.
  process.stdout.write(decision.stdout, () =>
    process.stderr.write(decision.stderr, () => finish(decision.exitCode))
  );
}

function printText(results: CheckResult[]) {
  for (const r of results) {
    const action = r.action === 'BLOCK' ? '[BLOCK]' : r.action === 'WARN' ? '[WARN]' : '[ALLOW]';
    const successor = r.successor ? ` (try: ${r.successor.value})` : '';
    console.log(`${action} ${r.spec.rawSpec} - ${r.verdict}${successor}`);
  }
}

function printMarkdown(results: CheckResult[]) {
  console.log('| Package | Verdict | Action | Evidence |');
  console.log('|---------|---------|--------|----------|');
  for (const r of results) {
    const evidence = r.evidence.map((e) => e.kind).join(', ');
    console.log(`| ${r.spec.rawSpec} | ${r.verdict} | ${r.action} | ${evidence} |`);
  }
}

function readAllStdin(): Promise<string> {
  return new Promise((resolve, reject) => {
    let data = '';
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', (chunk) => (data += chunk));
    process.stdin.on('end', () => resolve(data));
    process.stdin.on('error', reject);
  });
}

main().catch((err) => {
  console.error(`Fatal error: ${err instanceof Error ? err.message : String(err)}`);
  finish(EXIT_ERROR);
});
