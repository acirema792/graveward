#!/usr/bin/env node
// Record HTTP fixtures for testing
// Fetches real endpoints for specific packages and saves them to test/fixtures/

import { writeFileSync, mkdirSync, readdirSync, unlinkSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const FIXTURES_DIR = join(__dirname, '..', 'packages', 'core', 'test', 'fixtures');

// Ensure fixtures directory exists
mkdirSync(FIXTURES_DIR, { recursive: true });

// name or name@exactVersion. Bare names are queried in OSV at their registry `latest`.
const PACKAGES = [
  'event-stream@3.3.6',
  'chalk@5.6.1',
  'lodash@4.17.15',
  'request',
  'ms',
  'react',
  'nodemailer-pro',
  'loadsh',
];

// Filesystem-safe form of a package name (@scope/name -> @scope__name)
const safe = (name) => name.replace('/', '__');

/**
 * Encode package name for URLs
 */
function encodePackageName(name) {
  if (name.startsWith('@')) {
    const [scope, pkgName] = name.split('/');
    return `${scope}%2F${pkgName}`;
  }
  return name;
}

/**
 * Fetch JSON with retry
 */
async function fetchWithRetry(url, maxRetries = 2) {
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const response = await fetch(url, { timeout: 10000 });

      if (response.status === 429 || (response.status >= 500 && response.status < 600)) {
        if (attempt < maxRetries) {
          const delay = [250, 1000][attempt];
          await new Promise((resolve) => setTimeout(resolve, delay));
          continue;
        }
      }

      if (response.status === 404) {
        return 'NOT_FOUND';
      }

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      if (attempt === maxRetries) {
        throw error;
      }
      const delay = [250, 1000][attempt];
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }

  throw new Error('Max retries exceeded');
}

/**
 * Record a single fixture
 */
async function recordFixture(key, url) {
  console.log(`Fetching ${key} from ${url}`);
  const data = await fetchWithRetry(url);
  const outputPath = join(FIXTURES_DIR, `${key}.json`);
  writeFileSync(outputPath, JSON.stringify(data, null, 2));
  console.log(`  Saved to ${outputPath}`);
  return data;
}

/**
 * Main function
 */
async function main() {
  console.log('Recording fixtures for testing...\n');

  // Remove error markers left by earlier recordings; a failed recording now aborts instead.
  for (const f of readdirSync(FIXTURES_DIR)) {
    if (f.endsWith('_error.json')) unlinkSync(join(FIXTURES_DIR, f));
  }

  for (const rawSpec of PACKAGES) {
    const at = rawSpec.lastIndexOf('@');
    const [name, pinned] = at > 0 ? [rawSpec.slice(0, at), rawSpec.slice(at + 1)] : [rawSpec];
    const encodedName = encodePackageName(name);
    const file = safe(name);

    // deps.dev package versions
    await recordFixture(
      `deps-dev-versions-${file}`,
      `https://api.deps.dev/v3/systems/npm/packages/${encodedName}`
    );

    // npm registry metadata ("NOT_FOUND" when the name does not exist)
    const registry = await recordFixture(
      `npm-registry-${file}`,
      `https://registry.npmjs.org/${encodedName}`
    );

    // npm weekly downloads ("NOT_FOUND" for nonexistent names)
    await recordFixture(
      `npm-downloads-${file}`,
      `https://api.npmjs.org/downloads/point/last-week/${encodedName}`
    );

    // deps.dev scorecard of the source repo, when it is on GitHub
    const repoUrl = githubRepo(registry);
    if (repoUrl) {
      const projectKey = repoUrl
        .replace(/^https?:\/\//, '')
        .split('/')
        .join('%2F');
      await recordFixture(
        `deps-dev-project-${file}`,
        `https://api.deps.dev/v3/projects/${projectKey}`
      );
    }

    // OSV needs a concrete version: the pinned one (even if unpublished) or registry latest
    const version =
      pinned ?? (registry !== 'NOT_FOUND' ? registry['dist-tags']?.latest : undefined);
    if (!version) {
      console.log('');
      continue;
    }
    console.log(`Fetching osv ${name}@${version} (POST)`);
    const response = await fetch('https://api.osv.dev/v1/querybatch', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ queries: [{ package: { name, ecosystem: 'npm' }, version }] }),
    });
    if (!response.ok) throw new Error(`OSV querybatch ${name}@${version}: HTTP ${response.status}`);
    const batch = await response.json();
    writeFileSync(
      join(FIXTURES_DIR, `osv-batch-1-${file}@${version}.json`),
      JSON.stringify(batch, null, 2)
    );

    // querybatch returns only {id, modified}; record each vulnerability's details too
    for (const vuln of batch.results?.[0]?.vulns ?? []) {
      await recordFixture(`osv-vuln-${vuln.id}`, `https://api.osv.dev/v1/vulns/${vuln.id}`);
    }
    console.log('');
  }

  console.log('Fixtures recorded!');
}

/** github.com/owner/repo URL from a registry document, or undefined. */
function githubRepo(registry) {
  const raw =
    typeof registry?.repository === 'string' ? registry.repository : registry?.repository?.url;
  if (!raw || !raw.includes('github.com')) return undefined;
  return raw
    .replace(/^git\+/, '')
    .replace(/^git:/, 'https:')
    .replace(/\.git$/, '');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
