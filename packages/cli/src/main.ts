#!/usr/bin/env node
// Graveward CLI
// check, scan, and hook commands for package dependency quality gates

import { check, scanFile, scanCommand, LiveHttpDataSource } from 'graveward-core';

// Exit codes
const EXIT_OK = 0;
const EXIT_WARN = 0;
const EXIT_BLOCK = 2;
const EXIT_ERROR = 1;

async function main() {
  const args = process.argv.slice(2);
  
  if (args.length === 0) {
    printUsage();
    process.exit(EXIT_ERROR);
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
      process.exit(EXIT_OK);
      break;
    default:
      console.error(`Unknown command: ${command}`);
      printUsage();
      process.exit(EXIT_ERROR);
  }
}

function printUsage() {
  console.log(`
Graveward CLI v1.0.0 - Package dependency quality gate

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

async function handleCheck(specs: string[]) {
  if (specs.length === 0) {
    console.error('Error: check command requires at least one spec');
    process.exit(EXIT_ERROR);
  }
  
  // Filter out flags from specs
  const actualSpecs = specs.filter(s => !s.startsWith('-'));
  const jsonOutput = process.argv.includes('--json');
  const markdownOutput = process.argv.includes('--markdown');
  
  if (actualSpecs.length === 0) {
    console.error('Error: check command requires at least one package spec');
    process.exit(EXIT_ERROR);
  }
  
  const dataSource = new LiveHttpDataSource();
  const results = await check(actualSpecs, dataSource);
  
  if (jsonOutput) {
    console.log(JSON.stringify(results, null, 2));
  } else if (markdownOutput) {
    printMarkdown(results);
  } else {
    printText(results);
  }
  
  const hasBlock = results.some(r => r.action === 'BLOCK');
  const hasWarn = results.some(r => r.action === 'WARN');
  
  if (hasBlock) {
    process.exit(EXIT_BLOCK);
  }
  process.exit(EXIT_OK);
}

async function handleScan(args: string[]) {
  if (args.length === 0) {
    console.error('Error: scan command requires a file path');
    process.exit(EXIT_ERROR);
  }
  
  const filePath = args[0];
  const content = await readFile(filePath);
  
  let fileType: 'package.json' | 'package-lock.json' = 'package.json';
  if (filePath.endsWith('package-lock.json') || filePath.endsWith('package-lock')) {
    fileType = 'package-lock.json';
  }
  
  const dataSource = new LiveHttpDataSource();
  const results = await scanFile(content, dataSource, fileType);
  
  const jsonOutput = process.argv.includes('--json');
  const markdownOutput = process.argv.includes('--markdown');
  
  if (jsonOutput) {
    console.log(JSON.stringify(results, null, 2));
  } else if (markdownOutput) {
    printMarkdown(results);
  } else {
    printText(results);
  }
  
  const hasBlock = results.some(r => r.action === 'BLOCK');
  const hasWarn = results.some(r => r.action === 'WARN');
  
  if (hasBlock) {
    process.exit(EXIT_BLOCK);
  }
  process.exit(EXIT_OK);
}

async function handleHook() {
  try {
    const input = await readAllStdin();
    if (!input.trim()) {
      console.error('Error: hook command requires JSON input from stdin');
      process.exit(EXIT_ERROR);
    }
    
    const data = JSON.parse(input);
    
    // Extract command from different possible locations
    let command = '';
    if (typeof data.tool_input === 'string') {
      command = data.tool_input;
    } else if (data.tool_input?.command) {
      command = data.tool_input.command;
    } else if (data.tool_input?.cmd) {
      command = data.tool_input.cmd;
    }
    
    // If we still don't have a command, exit with success
    if (!command) {
      process.exit(EXIT_OK);
    }
    
    // Check if this is an install command
    const isInstallCommand = /(?:npm\s+(?:i|install|add)|pnpm\s+(?:add|install)|yarn\s+add|bun\s+add)/i.test(command);
    
    if (!isInstallCommand) {
      // Not an install command, exit silently
      process.exit(EXIT_OK);
    }
    
    // Run the check
    const dataSource = new LiveHttpDataSource();
    const results = await scanCommand(command, dataSource);
    
    const blocked = results.filter(r => r.action === 'BLOCK');
    const warned = results.filter(r => r.action === 'WARN');
    
    if (blocked.length > 0) {
      // Build error message for blocked packages
      const messages = blocked.map((r: any) => {
        const evidence = r.evidence.map((e: any) => `${e.kind}: ${e.detail}`).join('; ');
        const successorMsg = r.successor ? ` Try: ${r.successor.value}` : '';
        return `${r.spec.rawSpec}: ${r.verdict} (${evidence})${successorMsg}`;
      });
      
      const errorBody = `Graveward blocked ${blocked.length} package(s):\n\n` + 
        messages.map(m => `  - ${m}`).join('\n');
      
      console.error(errorBody);
      process.exit(EXIT_BLOCK);
    }
    
    if (warned.length > 0) {
      // Print warnings
      const messages = warned.map((r: any) => {
        const evidence = r.evidence.map((e: any) => `${e.kind}: ${e.detail}`).join('; ');
        const successorMsg = r.successor ? ` Try: ${r.successor.value}` : '';
        return `${r.spec.rawSpec}: ${r.verdict} (${evidence})${successorMsg}`;
      });
      
      console.error('Graveward warning:');
      messages.forEach(m => console.error(`  - ${m}`));
      process.exit(EXIT_OK);
    }
    
    // No issues
    process.exit(EXIT_OK);
    
  } catch (error: any) {
    console.error(`Graveward error: ${error.message}`);
    process.exit(EXIT_OK);
  }
}

function printText(results: any[]) {
  for (const r of results) {
    const action = r.action === 'BLOCK' ? '[BLOCK]' : r.action === 'WARN' ? '[WARN]' : '[ALLOW]';
    const successor = r.successor ? ` (try: ${r.successor.value})` : '';
    console.log(`${action} ${r.spec.rawSpec} - ${r.verdict}${successor}`);
  }
}

function printMarkdown(results: any[]) {
  console.log('| Package | Verdict | Action | Evidence |');
  console.log('|---------|---------|--------|----------|');
  for (const r of results) {
    const evidence = (r.evidence as any[]).map((e: any) => `${e.kind}`).join(', ');
    console.log(`| ${r.spec.rawSpec} | ${r.verdict} | ${r.action} | ${evidence} |`);
  }
}

async function readFile(path: string): Promise<string> {
  const fs = await import('fs');
  return new Promise((resolve, reject) => {
    fs.readFile(path, 'utf8', (err, data) => {
      if (err) reject(err);
      else resolve(data);
    });
  });
}

async function readAllStdin(): Promise<string> {
  const fs = await import('fs');
  return new Promise((resolve, reject) => {
    let data = '';
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', chunk => data += chunk);
    process.stdin.on('end', () => resolve(data));
    process.stdin.on('error', reject);
  });
}

main().catch(err => {
  console.error(`Fatal error: ${err.message}`);
  process.exit(EXIT_ERROR);
});
