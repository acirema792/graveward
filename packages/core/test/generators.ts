/**
 * Property test generators for Graveward specs.
 * Shared across all property tests.
 */

import * as fc from 'fast-check';

/**
 * Generator for valid npm spec tokens: name, name@version, @scope/name@version, etc.
 * Covers the grammar used by install commands and package.json.
 */
export const arbitrarySpec = fc
  .tuple(
    fc.boolean(), // scoped?
    fc.stringMatching(/^[a-z0-9][a-z0-9-]{0,29}[a-z0-9]$|^[a-z0-9]$/), // name: alphanumeric at start/end, dash in middle
    fc.oneof(
      fc.constant(undefined), // no version
      fc.stringMatching(/^\d+\.\d+\.\d+$/), // exact version
      fc.stringMatching(/^\^[0-9.]+$/), // caret range
      fc.stringMatching(/^(latest|next|alpha|beta)$/) // tag
    )
  )
  .map(([isScoped, name, version]) => {
    const fullName = isScoped ? `@scope/${name}` : name;
    return {
      name: fullName,
      range: version,
    };
  });

/**
 * Generator for install commands (npm i lodash, pnpm add react@^16.0.0, etc).
 * Useful for testing the install-command parser.
 */
export const arbitraryCommand = fc
  .tuple(
    fc.oneof(
      fc.constant('npm i'),
      fc.constant('npm install'),
      fc.constant('pnpm add'),
      fc.constant('yarn add'),
      fc.constant('bun add')
    ),
    fc.array(
      fc.oneof(
        arbitrarySpec.map((s) => (s.range ? `${s.name}@${s.range}` : s.name)),
        fc.constant('../local'),
        fc.constant('git+https://github.com/owner/repo.git'),
        fc.constant('https://registry.example.com/package.tgz'),
        fc.constant('file:./packages/local')
      ),
      { minLength: 1, maxLength: 5 }
    )
  )
  .map(([manager, specs]) => `${manager} ${specs.join(' ')}`)
  .filter((cmd) => cmd.length > 0);

/**
 * Generator for a semver version string.
 */
export const arbitraryVersion = fc
  .tuple(
    fc.integer({ min: 0, max: 20 }),
    fc.integer({ min: 0, max: 20 }),
    fc.integer({ min: 0, max: 20 })
  )
  .map(([major, minor, patch]) => `${major}.${minor}.${patch}`);

/**
 * Generator for an ISO date string, optionally some number of months ago.
 */
export const arbitraryDate = (monthsAgo?: number) =>
  fc
    .tuple(
      fc.integer({ min: 2020, max: 2024 }),
      fc.integer({ min: 1, max: 12 }),
      fc.integer({ min: 1, max: 28 })
    )
    .map(([year, month, day]) => {
      let d = new Date(year, month - 1, day);
      if (monthsAgo !== undefined) {
        d.setMonth(d.getMonth() - monthsAgo);
      }
      return d.toISOString();
    });
