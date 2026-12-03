import { describe, it, expect } from 'vitest';
import { check } from '../src/engine.js';
import { DataSource } from '../src/sources/datasource.js';
import { recordedDataSource } from './recorded.js';

/** Wrap a DataSource so the named methods fail like an unreachable service. */
function failing(ds: DataSource, methods: Array<keyof DataSource>): DataSource {
  return new Proxy(ds, {
    get(target, prop, receiver) {
      if (methods.includes(prop as keyof DataSource)) {
        return async () => ({ kind: 'source-error', source: String(prop), error: 'HTTP 503' });
      }
      const value = Reflect.get(target, prop, receiver);
      return typeof value === 'function' ? value.bind(target) : value;
    },
  });
}

const evidenceText = (r: { evidence: { detail: string; sourceUrl: string }[] }) =>
  r.evidence.map((e) => `${e.detail} ${e.sourceUrl}`).join('\n');

describe('regression: recorded fixtures (offline)', () => {
  const ds = recordedDataSource();

  it('event-stream@3.3.6 is CURSED, citing GHSA-mh6f-8j2x-4483 (CWE-506 in database_specific.cwe_ids)', async () => {
    const [r] = await check(['event-stream@3.3.6'], ds);
    expect(r.verdict).toBe('CURSED');
    expect(r.action).toBe('BLOCK');
    expect(evidenceText(r)).toContain('GHSA-mh6f-8j2x-4483');
  });

  it('chalk@5.6.1 is CURSED, citing MAL-2025-46969 (id starts with MAL-)', async () => {
    const [r] = await check(['chalk@5.6.1'], ds);
    expect(r.verdict).toBe('CURSED');
    expect(r.action).toBe('BLOCK');
    expect(evidenceText(r)).toContain('MAL-2025-46969');
  });

  it('chalk@5.6.1 is still CURSED when the registry has no such version (queried verbatim)', async () => {
    // OSV is keyed by the exact requested version, never by the registry's latest.
    const calls: string[] = [];
    const spy = new Proxy(ds, {
      get(target, prop, receiver) {
        if (prop === 'osvQueryBatch') {
          return (q: { name: string; version: string }[]) => {
            calls.push(`${q[0].name}@${q[0].version}`);
            return target.osvQueryBatch(q);
          };
        }
        const value = Reflect.get(target, prop, receiver);
        return typeof value === 'function' ? value.bind(target) : value;
      },
    });
    await check(['chalk@5.6.1'], spy);
    expect(calls).toEqual(['chalk@5.6.1']);
  });

  it('nodemailer-pro is PHANTOM', async () => {
    const [r] = await check(['nodemailer-pro'], ds);
    expect(r.verdict).toBe('PHANTOM');
    expect(r.action).toBe('BLOCK');
  });

  it('nodemailer-pro is PHANTOM even when OSV, downloads and deps.dev all fail', async () => {
    const broken = failing(ds, [
      'osvQueryBatch',
      'osvVulnDetail',
      'npmWeeklyDownloads',
      'depsDevProjectScorecard',
      'depsDevPackageVersions',
    ]);
    for (const spec of ['nodemailer-pro', 'nodemailer-pro@1.0.0']) {
      const [r] = await check([spec], broken);
      expect(r.verdict).toBe('PHANTOM');
      expect(r.action).toBe('BLOCK');
    }
  });

  it('lodash@4.17.15 is ZOMBIE with a fixed version above 4.17.15', async () => {
    const [r] = await check(['lodash@4.17.15'], ds);
    expect(r.verdict).toBe('ZOMBIE');
    expect(r.action).toBe('WARN');
    // 4.18.0 is deprecated on npm ("Bad release"); 4.17.16-4.17.23 sit inside recorded advisory ranges
    expect(r.successor).toMatchObject({ kind: 'version', value: '4.18.1' });
  });

  it('chalk@5.6.1 is CURSED and points at the nearest clean version', async () => {
    const [r] = await check(['chalk@5.6.1'], ds);
    expect(r.verdict).toBe('CURSED');
    expect(r.successor).toMatchObject({ kind: 'version', value: '5.6.2' });
  });

  it('uses the package-wide OSV list: no clean version left gives no successor and says so', async () => {
    const wide = recordedDataSource();
    // an open-ended advisory introduced at 4.18.1 leaves nothing above 4.17.15 that is clean
    wide.registerFixture('osv-query-lodash', {
      vulns: [
        {
          id: 'TEST-OPEN',
          affected: [
            {
              package: { name: 'lodash' },
              ranges: [{ type: 'SEMVER', events: [{ introduced: '4.0.0' }] }],
            },
          ],
        },
      ],
    });
    const [r] = await check(['lodash@4.17.15'], wide);
    expect(r.verdict).toBe('ZOMBIE');
    expect(r.successor).toBeUndefined();
    expect(r.evidence.map((e) => e.detail)).toContain('no fixed version known; consider replacing');
  });

  it('an existing package whose OSV lookup fails is UNKNOWN, not DORMANT/ALIVE', async () => {
    for (const spec of ['ms', 'react']) {
      const [r] = await check([spec], failing(ds, ['osvQueryBatch']));
      expect(r.verdict).toBe('UNKNOWN');
      expect(r.action).toBe('ALLOW');
      expect(evidenceText(r)).toContain('osv');
    }
  });
});
