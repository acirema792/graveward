import fc from 'fast-check';
import type { CheckResult, Verdict } from '../src/engine';
import { VERDICT_ORDER } from '../src/results/verdicts';

export const arbVerdict: fc.Arbitrary<Verdict> = fc.constantFrom(...VERDICT_ORDER);

const arbName = fc.stringMatching(/^(@[a-z]{1,6}\/)?[a-z][a-z0-9-]{0,10}$/);
const arbUrl = fc.webUrl();

export const arbCheckResult: fc.Arbitrary<CheckResult> = fc
  .record({
    name: arbName,
    range: fc.option(fc.stringMatching(/^[~^]?\d{1,2}\.\d{1,2}\.\d{1,2}$/), { nil: undefined }),
    verdict: arbVerdict,
    action: fc.constantFrom('BLOCK', 'WARN', 'ALLOW') as fc.Arbitrary<CheckResult['action']>,
    evidence: fc.array(
      fc.record({
        kind: fc.constantFrom(
          'deprecated-latest',
          'maintained',
          'not-found',
          'source-error',
          'weird-kind'
        ),
        detail: fc.string({ minLength: 1, maxLength: 140 }),
        sourceUrl: fc.oneof(arbUrl, fc.constant('')),
      }),
      { minLength: 1, maxLength: 6 }
    ),
    successor: fc.option(
      fc.record({
        kind: fc.constantFrom('package', 'version') as fc.Arbitrary<'package' | 'version'>,
        value: arbName,
        sourceUrl: arbUrl,
        reason: fc.string({ minLength: 1, maxLength: 60 }),
      }),
      { nil: undefined }
    ),
  })
  .map(({ name, range, verdict, action, evidence, successor }) => ({
    spec: { rawSpec: range ? `${name}@${range}` : name, name, range, source: 'command' as const },
    verdict,
    action,
    evidence,
    successor,
  }));

export const arbResults = (max = 40) => fc.array(arbCheckResult, { maxLength: max });

export function result(
  verdict: Verdict,
  name = 'pkg',
  extra: Partial<CheckResult> = {}
): CheckResult {
  return {
    spec: { rawSpec: name, name, source: 'command' },
    verdict,
    action:
      verdict === 'CURSED' || verdict === 'PHANTOM' || verdict === 'CHANGELING' ? 'BLOCK' : 'ALLOW',
    evidence: [
      {
        kind: 'maintained',
        detail: `${verdict} evidence for ${name}`,
        sourceUrl: `https://example.com/${name}`,
      },
    ],
    ...extra,
  };
}
