/**
 * Parse yarn.lock, classic (v1: `version "1.2.3"`) and berry (`version: 1.2.3`, `__metadata:`),
 * line by line, so no YAML library is needed. One spec per unique name@version.
 * Never throws; text that is not a yarn lockfile yields a descriptive error.
 */

import { ParseResult } from '../types.js';
import { LockCollector, nonRegistryReason } from './lock-entries.js';
import { resolveAlias } from './npm-spec.js';

interface Block {
  descriptors: string[];
  version?: string;
  resolved?: string;
}

export function parseYarnLock(text: string): ParseResult {
  if (!text || typeof text !== 'string') {
    return { specs: [], skipped: [] };
  }

  try {
    const out = new LockCollector();
    let block: Block | undefined;
    let entries = 0;
    let recognized = false;

    const flush = () => {
      if (block) {
        entries += flushBlock(out, block);
      }
      block = undefined;
    };

    for (const line of text.split(/\r?\n/)) {
      if (/^# yarn lockfile v1\s*$/.test(line) || /^__metadata:\s*$/.test(line)) {
        recognized = true;
      }
      if (/^\S/.test(line)) {
        flush();
        if (!line.startsWith('#') && line.trimEnd().endsWith(':')) {
          block = { descriptors: headerDescriptors(line.trimEnd().slice(0, -1)) };
        }
        continue;
      }
      if (!block) continue;
      const version = /^ {2}version:?\s+"?([^"\s]+)"?\s*$/.exec(line);
      if (version) block.version = version[1];
      const resolved = /^ {2}resolved:?\s+"?([^"\s]+)"?\s*$/.exec(line);
      if (resolved) block.resolved = resolved[1];
    }
    flush();

    if (!recognized && entries === 0) {
      return {
        specs: [],
        skipped: [],
        error: 'Not a yarn.lock: no "# yarn lockfile v1" header, __metadata block or entries found',
      };
    }
    return out.result;
  } catch {
    return { specs: [], skipped: [], error: 'Unexpected error parsing yarn.lock' };
  }
}

/** `"a@^1", a@^2` -> [`a@^1`, `a@^2`] */
function headerDescriptors(header: string): string[] {
  return (header.match(/"[^"]*"|[^,\s]+/g) ?? []).map((d) => d.replace(/^"(.*)"$/, '$1'));
}

/** Descriptor `name@range` -> its name and range; undefined when it has no `@range`. */
function splitDescriptor(descriptor: string): { name: string; range: string } | undefined {
  const at = descriptor.indexOf('@', 1);
  if (at === -1) return undefined;
  return { name: descriptor.slice(0, at), range: descriptor.slice(at + 1) };
}

/** Add the block's package, or record why it was skipped. Returns 1 when the block was an entry. */
function flushBlock(out: LockCollector, block: Block): number {
  const parts = block.descriptors.map(splitDescriptor);
  const first = parts.find((p) => p !== undefined);
  if (!first) return 0;

  for (const descriptor of block.descriptors) {
    const reason = nonRegistryReason(descriptor);
    if (reason) {
      out.skip(descriptor, reason);
      return 1;
    }
  }
  const resolvedReason = block.resolved ? nonRegistryReason(block.resolved) : undefined;
  if (resolvedReason === 'git-url') {
    out.skip(block.descriptors[0], 'git-url');
    return 1;
  }
  // A bare `user/repo` range is a GitHub shorthand; a registry range never contains a slash.
  if (/^[\w.-]+\/[\w.-]+(?:#.*)?$/.test(first.range)) {
    out.skip(block.descriptors[0], 'git-url');
    return 1;
  }
  if (!block.version) return 1;

  const alias = first.range.startsWith('npm:') ? resolveAlias(block.descriptors[0]) : null;
  out.add(alias && alias.range !== undefined ? alias.name : first.name, block.version);
  return 1;
}
