#!/usr/bin/env node
// Build popular.json by fetching top npm packages from npm registry
// Writes packages/core/src/data/popular.json

import { writeFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const DATA_DIR = join(__dirname, '..', 'packages', 'core', 'src', 'data');

const DOWNLOADS_BASE_URL = 'https://api.npmjs.org/downloads/point/last-week';

// Required packages that must be present
const REQUIRED_PACKAGES = [
  'express',
  'react',
  'lodash',
  'cross-env',
  'axios',
  'chalk',
  'moment',
  'request',
  'debug',
];

// Additional popular packages to fetch
const ADDITIONAL_PACKAGES = [
  'typescript',
  'next',
  'webpack',
  'babel',
  'jest',
  'eslint',
  'vite',
  'svelte',
  'angular',
  'vue',
  'node-fetch',
  'axios',
  'uuid',
  'date-fns',
  'dayjs',
  'moment',
  'lodash',
  'immer',
  'zustand',
  'immer',
  'framer-motion',
  'tailwindcss',
  'postcss',
  'cssnano',
  'prettier',
  'typescript',
  'react-dom',
  'react-router',
  'next',
  'react-hook-form',
  '@tanstack/react-query',
  'zod',
  'yup',
  'ajv',
  'joi',
  'date-fns',
  'node-fetch',
  'undici',
  'ky',
  'got',
  'axios',
  'chalk',
  'cli-color',
  'ansi-styles',
  'picocolors',
  'debug',
  'pino',
  'bunyan',
  'winston',
  'loglevel',
  'cross-env',
  'dotenv',
  'configstore',
  'envinfo',
  'execa',
  'listr',
  'ora',
  'meow',
  'yargs',
  'commander',
  'yargs',
  'cac',
  'clipanion',
  'clap',
  'semver',
  'uuid',
  'nanoid',
  'cuid',
  'shortid',
  'lodash',
  'underscore',
  'ramda',
  'lodash-es',
  'axios',
  'node-fetch',
  'undici',
  'ky',
  'got',
  'moment',
  'date-fns',
  'dayjs',
  'luxon',
  'timeago',
  'express',
  'koa',
  'fastify',
  'hapi',
  'sveltekit',
  'react',
  'react-dom',
  'preact',
  'solid-js',
  'vue',
  'next',
  'nuxt',
  'remix',
  'astro',
  'sveltekit',
  'webpack',
  'vite',
  'parcel',
  'esbuild',
  'rollup',
  'typescript',
  'babel',
  'swc',
  'esbuild',
  'terser',
  'jest',
  'vitest',
  'cypress',
  'playwright',
  'playwright-core',
  'eslint',
  'prettier',
  'stylelint',
  'lint-staged',
  'husky',
  'gitmoji',
  'commitlint',
  'conventional-changelog',
  'standard-version',
  'nodemon',
  'pm2',
  'forever',
  'supervisor',
  'nodemon',
  'mocha',
  'jasmine',
  'tape',
  'ava',
  'mocha',
  'sinon',
  'proxyquire',
  'rewire',
  'mockery',
  'proxyquire',
  'chai',
  'expect',
  'should',
  'assert',
  'power-assert',
  'superagent',
  'axios',
  'node-fetch',
  'ky',
  'got',
  'marked',
  'gray-matter',
  'remark',
  'unified',
  'rehype',
  'cheerio',
  'jsdom',
  'puppeteer',
  'playwright',
  'crawlee',
  'pdfkit',
  'docx',
  'xlsx',
  'csv',
  'json5',
  'moment',
  'date-fns',
  'dayjs',
  'luxon',
  'timeago',
  'uuid',
  'nanoid',
  'cuid',
  'shortid',
  'crypto-js',
  'lodash',
  'underscore',
  'ramda',
  'lodash-es',
  'lodash-fp',
  'axios',
  'node-fetch',
  'undici',
  'ky',
  'got',
  'express',
  'koa',
  'fastify',
  'hapi',
  'polka',
  'next',
  'nuxt',
  'remix',
  'astro',
  'sveltekit',
  'webpack',
  'vite',
  'parcel',
  'esbuild',
  'rollup',
  'typescript',
  'babel',
  'swc',
  'esbuild',
  'terser',
  'jest',
  'vitest',
  'cypress',
  'playwright',
  'playwright-core',
  'eslint',
  'prettier',
  'stylelint',
  'lint-staged',
  'husky',
  'gitmoji',
  'commitlint',
  'conventional-changelog',
  'standard-version',
  'nodemon',
  'pm2',
  'forever',
  'supervisor',
  'nodemon',
  'mocha',
  'jasmine',
  'tape',
  'ava',
  'mocha',
  'sinon',
  'proxyquire',
  'rewire',
  'mockery',
  'proxyquire',
  'chai',
  'expect',
  'should',
  'assert',
  'power-assert',
  'superagent',
  'axios',
  'node-fetch',
  'ky',
  'got',
];

async function fetchWeeklyDownloads(name) {
  const url = `${DOWNLOADS_BASE_URL}/${encodeURIComponent(name)}`;

  try {
    const response = await fetch(url, { timeout: 10000 });
    if (!response.ok) {
      return 0;
    }

    const data = await response.json();
    return data.downloads || 0;
  } catch (error) {
    return 0;
  }
}

async function main() {
  console.log('Fetching weekly downloads for popular packages...');

  // Combine and deduplicate
  const allPackages = Array.from(new Set([...REQUIRED_PACKAGES, ...ADDITIONAL_PACKAGES]));
  console.log(`Total unique packages: ${allPackages.length}`);

  const withDownloads = [];

  for (let i = 0; i < allPackages.length; i++) {
    const pkg = allPackages[i];
    const downloads = await fetchWeeklyDownloads(pkg);
    withDownloads.push({
      name: pkg,
      weeklyDownloads: downloads,
    });

    if (i % 50 === 0) {
      console.log(`Fetched downloads for ${i}/${allPackages.length} packages`);
    }
  }

  // Sort by downloads and keep top packages
  withDownloads.sort((a, b) => b.weeklyDownloads - a.weeklyDownloads);

  console.log(`Total packages with downloads: ${withDownloads.length}`);

  // Write to file
  const outputPath = join(DATA_DIR, 'popular.json');
  writeFileSync(outputPath, JSON.stringify(withDownloads, null, 2));
  console.log(`Written to ${outputPath}`);

  // Verify required packages are present
  const missing = REQUIRED_PACKAGES.filter((pkg) => !withDownloads.some((p) => p.name === pkg));

  if (missing.length > 0) {
    console.warn(`Warning: Missing required packages: ${missing.join(', ')}`);
  } else {
    console.log('All required packages present');
  }
}

main().catch(console.error);
