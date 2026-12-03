#!/usr/bin/env node
// Graveward CLI
// check, scan, and hook commands for package dependency quality gates

import { readFile } from 'node:fs/promises';
import { check, scanFile, CheckResult } from 'graveward-core';
import { createDataSource } from './data-source.js';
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
    finish(EXIT_ERROR);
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

function finish(code: number): never {
  process.exit(code);
}

function printUsage() {
  console.log(`
Graveward CLI v${VERSION} - Package dependency quality gate

Usage:
  graveward check <specs...> [options]
    Check package specs from command line

  graveward scan <file> [options]
    Scan package.json or package-lock.json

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
    finish(EXIT_ERROR);
  }

  // Filter out flags from specs
  const actualSpecs = specs.filter((s) => !s.startsWith('-'));

  if (actualSpecs.length === 0) {
    console.error('Error: check command requires at least one package spec');
    finish(EXIT_ERROR);
  }

  const results = await check(actualSpecs, createDataSource());
  outputResults(results);
  finish(results.some((r) => r.action === 'BLOCK') ? EXIT_BLOCK : EXIT_OK);
}

async function handleScan(args: string[]) {
  if (args.length === 0) {
    console.error('Error: scan command requires a file path');
    finish(EXIT_ERROR);
  }

  const filePath = args[0];
  const content = await readFile(filePath, 'utf8');

  const fileType =
    filePath.endsWith('package-lock.json') || filePath.endsWith('package-lock')
      ? 'package-lock.json'
      : 'package.json';

  const results = await scanFile(content, createDataSource(), fileType);
  outputResults(results);
  finish(results.some((r) => r.action === 'BLOCK') ? EXIT_BLOCK : EXIT_OK);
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
