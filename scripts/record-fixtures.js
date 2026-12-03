#!/usr/bin/env node
// Record HTTP fixtures for testing
// Fetches real endpoints for specific packages and saves them to test/fixtures/

import { writeFileSync, mkdirSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { createHash } from 'crypto';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const FIXTURES_DIR = join(__dirname, '..', 'packages', 'core', 'test', 'fixtures');

// Ensure fixtures directory exists
mkdirSync(FIXTURES_DIR, { recursive: true });

const PACKAGES = ['event-stream@3.3.6', 'request', 'ms', 'react', 'nodemailer-pro', 'loadsh'];

/**
 * Hash URL to create fixture key
 */
function hashUrl(url) {
  return createHash('sha1').update(url).digest('hex');
}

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
  try {
    console.log(`Fetching ${key} from ${url}`);
    const data = await fetchWithRetry(url);
    const fixtureKey = key.startsWith('http') ? hashUrl(key) : key;

    const outputPath = join(FIXTURES_DIR, `${fixtureKey}.json`);
    writeFileSync(outputPath, JSON.stringify(data, null, 2));
    console.log(`  Saved to ${outputPath}`);
  } catch (error) {
    console.error(`  Error: ${error.message}`);
    // Save error marker
    const fixtureKey = key.startsWith('http') ? hashUrl(key) : key;
    const outputPath = join(FIXTURES_DIR, `${fixtureKey}_error.json`);
    writeFileSync(outputPath, JSON.stringify({ error: error.message }, null, 2));
  }
}

/**
 * Main function
 */
async function main() {
  console.log('Recording fixtures for testing...\n');

  for (const rawSpec of PACKAGES) {
    const [name, version] = rawSpec.split('@');
    const encodedName = encodePackageName(name);

    // deps.dev package versions
    await recordFixture(
      `deps-dev-versions-${name}`,
      `https://api.deps.dev/v3/systems/npm/packages/${encodedName}`
    );

    // npm registry metadata
    await recordFixture(`npm-registry-${name}`, `https://registry.npmjs.org/${encodedName}`);

    // npm weekly downloads
    await recordFixture(
      `npm-downloads-${name}`,
      `https://api.npmjs.org/downloads/point/last-week/${encodedName}`
    );

    // OSV batch query (per OSV API contract: {"queries":[{"package":{"name":"...","ecosystem":"npm"},"version":"..."}]})
    const osvQueryUrl = 'https://api.osv.dev/v1/querybatch';
    const body = {
      queries: [
        {
          package: { name, ecosystem: 'npm' },
          version: version || 'latest',
        },
      ],
    };

    try {
      console.log(`Fetching osv-${name} (POST)`);
      const response = await fetch(osvQueryUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        timeout: 10000,
      });

      let data;
      if (response.status === 404) {
        data = 'NOT_FOUND';
      } else if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      } else {
        data = await response.json();
      }

      const outputPath = join(FIXTURES_DIR, `osv-batch-1-${name}.json`);
      writeFileSync(outputPath, JSON.stringify(data, null, 2));
      console.log(`  Saved to ${outputPath}`);

      // Also fetch full vuln details if there are any
      if (data && data.results) {
        for (let i = 0; i < data.results.length; i++) {
          const batch = data.results[i];
          if (batch && batch.vulns) {
            for (let j = 0; j < batch.vulns.length; j++) {
              const vuln = batch.vulns[j];
              if (vuln.id) {
                try {
                  const vulnResponse = await fetch(`https://api.osv.dev/v1/vulns/${vuln.id}`, {
                    timeout: 10000,
                  });
                  if (vulnResponse.ok) {
                    const vulnDetail = await vulnResponse.json();
                    const detailOutputPath = join(
                      FIXTURES_DIR,
                      `osv-vuln-${vuln.id}.json`
                    );
                    writeFileSync(detailOutputPath, JSON.stringify(vulnDetail, null, 2));
                    console.log(`  Also saved vuln detail: ${detailOutputPath}`);
                  }
                } catch (err) {
                  console.error(`    Error fetching vuln ${vuln.id}: ${err.message}`);
                }
              }
            }
          }
        }
      }
    } catch (error) {
      console.error(`  Error: ${error.message}`);
      const outputPath = join(FIXTURES_DIR, `osv-batch-1-${name}_error.json`);
      writeFileSync(outputPath, JSON.stringify({ error: error.message }, null, 2));
    }

    console.log('');
  }

  console.log('Fixtures recorded!');
}

main().catch(console.error);
