import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { classify } from '../src/rules/classify.js';
import { Advisory, Facts, Spec } from '../src/types.js';

const spec: Spec = { rawSpec: 'p', name: 'p', source: 'command' };
const base = (over: Partial<Facts> = {}): Facts => ({
  name: 'p',
  registryOk: true,
  isSecurityHolding: false,
  advisories: [],
  sourceErrors: [],
  ...over,
});
const mal: Advisory = {
  id: 'MAL-2025-1',
  aliases: [],
  cweIds: [],
  isMalicious: true,
  fixedRanges: [],
  sourceUrl: 'https://osv.dev/vulnerability/MAL-2025-1',
};
const osvError = { source: 'osv', error: 'HTTP 503' };
const longAgo = '2010-01-01T00:00:00.000Z';

describe('classify precedence', () => {
  it('registry 404 is PHANTOM, whatever the other sources reported', () => {
    const r = classify(
      spec,
      base({
        registryOk: false,
        sourceErrors: [osvError, { source: 'npm-downloads', error: 'HTTP 404' }],
      })
    );
    expect(r).toMatchObject({ verdict: 'PHANTOM', action: 'BLOCK' });
  });

  it('a malicious advisory is CURSED, ahead of PHANTOM, DEPRECATED and ZOMBIE evidence', () => {
    const r = classify(
      spec,
      base({ registryOk: false, advisories: [mal], latestDeprecated: 'old' })
    );
    expect(r.verdict).toBe('CURSED');
    expect(r.evidence[0].detail).toContain('MAL-2025-1');
  });

  it('a non-malicious advisory is ZOMBIE, not CURSED', () => {
    const r = classify(spec, base({ advisories: [{ ...mal, id: 'GHSA-x', isMalicious: false }] }));
    expect(r.verdict).toBe('ZOMBIE');
  });

  it('an OSV failure on an old existing package is UNKNOWN, not DORMANT', () => {
    const r = classify(spec, base({ lastPublishAt: longAgo, sourceErrors: [osvError] }));
    expect(r).toMatchObject({ verdict: 'UNKNOWN', action: 'ALLOW' });
  });

  it('an OSV failure on a recent existing package is UNKNOWN, not ALIVE', () => {
    const r = classify(
      spec,
      base({ lastPublishAt: new Date().toISOString(), sourceErrors: [osvError] })
    );
    expect(r.verdict).toBe('UNKNOWN');
  });

  it('old package with no errors is DORMANT; recent is ALIVE', () => {
    expect(classify(spec, base({ lastPublishAt: longAgo })).verdict).toBe('DORMANT');
    expect(classify(spec, base({ lastPublishAt: new Date().toISOString() })).verdict).toBe('ALIVE');
  });

  it('property: registry 404 ⇒ PHANTOM unless a malicious advisory exists', () => {
    const errs = fc.array(
      fc.record({
        source: fc.constantFrom('osv', 'npm-downloads', 'deps-dev-scorecard'),
        error: fc.string(),
      }),
      { maxLength: 4 }
    );
    fc.assert(
      fc.property(errs, fc.boolean(), (sourceErrors, withMal) => {
        const r = classify(
          spec,
          base({ registryOk: false, sourceErrors, advisories: withMal ? [mal] : [] })
        );
        return r.verdict === (withMal ? 'CURSED' : 'PHANTOM') && r.action === 'BLOCK';
      })
    );
  });

  it('property: any malicious advisory yields CURSED/BLOCK regardless of other facts', () => {
    fc.assert(
      fc.property(
        fc.record({
          registryOk: fc.boolean(),
          latestDeprecated: fc.option(fc.string(), { nil: undefined }),
          specVersionDeprecated: fc.option(fc.string(), { nil: undefined }),
          repoArchived: fc.option(fc.boolean(), { nil: undefined }),
          weeklyDownloads: fc.option(fc.nat(), { nil: undefined }),
        }),
        (over) => {
          const r = classify(spec, base({ ...over, advisories: [mal] }));
          return r.verdict === 'CURSED' && r.action === 'BLOCK';
        }
      )
    );
  });
});
