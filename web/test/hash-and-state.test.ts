import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import {
  encodeHash,
  decodeHash,
  MAX_SHARE_BYTES,
  byteLength,
  tooLargeToShare,
} from '../src/share/hash-codec';
import {
  progressReducer,
  idleProgress,
  progressLabel,
  type ProgressEvent,
} from '../src/dig/progress';
import { shouldOfferRecorded, failureCount } from '../src/dig/failure-ratio';
import { appReducer, initialState, type Action, type AppState } from '../src/state/app-state';
import { sourceErrorMessage, summariseSourceFailures } from '../src/results/source-error-message';
import { result } from './generators';
import type { CheckResult } from '../src/engine';
import type { RecordedResult } from '../src/results/recorded';

describe('Feature: graveward-web, Property 11: Hash round-trip and size gate', () => {
  it('decode(encode(s)) === s for inputs up to 4 KB', () => {
    fc.assert(
      fc.property(fc.fullUnicodeString({ maxLength: 1000 }), (s) => {
        fc.pre(byteLength(s) <= MAX_SHARE_BYTES);
        const h = encodeHash(s);
        expect(h).not.toBeNull();
        expect(decodeHash(h as string)).toBe(s);
      }),
      { numRuns: 200 }
    );
  });
  it('round-trips awkward text exactly', () => {
    for (const s of ['', 'npm i a b\n', '{"a":"%20 #x &y=1"}', '日本語 ☠ 🪦', '```\nfenced\n```']) {
      expect(decodeHash(encodeHash(s) as string)).toBe(s);
    }
  });
  it('omits the hash above 4 KB', () => {
    fc.assert(
      fc.property(fc.integer({ min: 4097, max: 5000 }), (n) => {
        const s = 'a'.repeat(n);
        expect(tooLargeToShare(s)).toBe(true);
        expect(encodeHash(s)).toBeNull();
      })
    );
    expect(encodeHash('a'.repeat(4096))).not.toBeNull();
  });
  it('counts bytes, not characters', () => {
    expect(encodeHash('☠'.repeat(1400))).toBeNull(); // 4200 bytes
  });
  it('decoding never throws', () => {
    fc.assert(fc.property(fc.string(), (h) => void decodeHash(h)));
    expect(decodeHash('#input=%E0%A4%A')).toBeNull();
    expect(decodeHash('#/rules')).toBeNull();
  });
});

describe('Feature: graveward-web, Property 4: Progress counter tracks completions', () => {
  it('done = min(N, M) and never exceeds the total; cancel resets', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 500 }),
        fc.integer({ min: 0, max: 600 }),
        (total, n) => {
          let st = progressReducer(idleProgress, { type: 'start', total });
          for (let i = 0; i < n; i++) {
            st = progressReducer(st, { type: 'done' });
            expect(st.done).toBeLessThanOrEqual(st.total);
          }
          expect(st.done).toBe(Math.min(n, total));
          const cancelled = progressReducer(st, { type: 'cancel' });
          expect(cancelled.status).toBe('cancelled');
          expect(progressReducer(cancelled, { type: 'done' })).toEqual(cancelled);
        }
      ),
      { numRuns: 100 }
    );
  });
  it('arbitrary event streams keep the invariant', () => {
    const ev: fc.Arbitrary<ProgressEvent> = fc.oneof(
      fc.constant<ProgressEvent>({ type: 'done' }),
      fc.constant<ProgressEvent>({ type: 'cancel' }),
      fc.nat(50).map((total): ProgressEvent => ({ type: 'start', total }))
    );
    fc.assert(
      fc.property(fc.array(ev), (events) => {
        const st = events.reduce(progressReducer, idleProgress);
        expect(st.done).toBeLessThanOrEqual(st.total);
      })
    );
  });
  it('renders the steering wording', () => {
    expect(progressLabel({ done: 37, total: 212 })).toBe('Digging… 37 / 212 packages examined');
  });
});

const unknownFromNetwork = (name: string): CheckResult =>
  result('UNKNOWN', name, {
    action: 'ALLOW',
    evidence: [{ kind: 'source-error', detail: 'osv: Failed to fetch', sourceUrl: '' }],
  });
const unknownFrom404 = (name: string): CheckResult =>
  result('UNKNOWN', name, {
    evidence: [{ kind: 'source-error', detail: 'npm-downloads: HTTP 404', sourceUrl: '' }],
  });

const recorded: RecordedResult = {
  sampleId: 'express-2019',
  title: 'A 2019 Express app',
  recordedAt: '2026-12-03',
  input: '{}',
  results: [result('DECEASED', 'request')],
};

describe('Feature: graveward-web, Property 12: Recorded and live never mix', () => {
  it('offers the fallback iff more than half the packages had a failing source', () => {
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 60 }), fc.nat(60), (total, failed) => {
        fc.pre(failed <= total);
        const rs = [
          ...Array.from({ length: failed }, (_, i) => unknownFromNetwork(`f${i}`)),
          ...Array.from({ length: total - failed }, (_, i) => result('ALIVE', `ok${i}`)),
        ];
        expect(shouldOfferRecorded(rs)).toBe(failed > total / 2);
      })
    );
  });
  it('a source that answers 404 has not failed (nonexistent names are not an outage)', () => {
    const rs = [unknownFrom404('a'), unknownFrom404('b'), unknownFrom404('c')];
    expect(failureCount(rs)).toBe(0);
    expect(shouldOfferRecorded(rs)).toBe(false);
    expect(
      shouldOfferRecorded([
        {
          ...unknownFrom404('x'),
          evidence: [{ kind: 'source-error', detail: 'npm-downloads: HTTP 429', sourceUrl: '' }],
        },
      ])
    ).toBe(true);
  });

  const act = fc.constantFrom<'dig' | 'accept' | 'decline' | 'retry' | 'cancel'>(
    'dig',
    'accept',
    'decline',
    'retry',
    'cancel'
  );
  it('any action sequence leaves exactly one source per results view, labelled when recorded', () => {
    fc.assert(
      fc.property(fc.array(act, { maxLength: 25 }), fc.boolean(), (acts, outage) => {
        const liveResults = outage
          ? [unknownFromNetwork('a'), unknownFromNetwork('b')]
          : [result('ALIVE', 'a')];
        let st: AppState = initialState('lodash');
        const step = (a: Action) => (st = appReducer(st, a));
        for (const a of acts) {
          if (a === 'dig') {
            step({ type: 'dig-start' });
            step({ type: 'dig-total', total: liveResults.length });
            step({ type: 'dig-done', results: liveResults });
          } else if (a === 'accept') step({ type: 'accept-recorded', recorded });
          else if (a === 'decline') step({ type: 'decline-recorded' });
          else if (a === 'retry') step({ type: 'retry-live' });
          else step({ type: 'cancel' });
          if (st.view === 'results') {
            if (st.source === 'recorded') {
              expect(st.results).toBe(st.recorded.results);
              expect(st.recorded.recordedAt).toBeTruthy();
            } else {
              expect('recorded' in st).toBe(false);
            }
          }
          if (st.view === 'offer') expect(shouldOfferRecorded(st.results)).toBe(true);
        }
      }),
      { numRuns: 150 }
    );
  });
  it('declining shows the live UNKNOWN results; accepting shows only the recording; retry goes back to the input', () => {
    const outage = [unknownFromNetwork('a'), unknownFromNetwork('b')];
    let st: AppState = initialState('x');
    st = appReducer(
      appReducer(appReducer(st, { type: 'dig-start' }), { type: 'dig-total', total: 2 }),
      { type: 'dig-done', results: outage }
    );
    expect(st.view).toBe('offer');
    const declined = appReducer(st, { type: 'decline-recorded' });
    expect(declined).toMatchObject({ view: 'results', source: 'live', results: outage });
    const accepted = appReducer(st, { type: 'accept-recorded', recorded });
    expect(accepted).toMatchObject({
      view: 'results',
      source: 'recorded',
      results: recorded.results,
      requestedInput: 'x',
    });
    expect(appReducer(accepted, { type: 'retry-live' })).toEqual({ view: 'input', input: 'x' });
  });
  it('cancelling discards everything and returns to the input with the text untouched', () => {
    let st: AppState = initialState('npm i a');
    st = appReducer(appReducer(st, { type: 'dig-start' }), { type: 'dig-total', total: 5 });
    expect(appReducer(st, { type: 'cancel' })).toEqual({ view: 'input', input: 'npm i a' });
  });
});

describe('Feature: graveward-web, Property 13: Error messages name source and count', () => {
  it('every failure message contains the source and the exact count', () => {
    const sources = ['npm-registry', 'npm-downloads', 'osv', 'deps-dev-scorecard'];
    fc.assert(
      fc.property(
        fc.array(fc.tuple(fc.constantFrom(...sources), fc.integer({ min: 1, max: 20 })), {
          minLength: 1,
          maxLength: 4,
        }),
        (groups) => {
          const rs: CheckResult[] = [];
          const unique = new Map(groups);
          for (const [src, n] of unique) {
            for (let i = 0; i < n; i++)
              rs.push(
                result('UNKNOWN', `${src}-${i}`, {
                  evidence: [{ kind: 'source-error', detail: `${src}: timeout`, sourceUrl: '' }],
                })
              );
          }
          const failures = summariseSourceFailures(rs);
          expect(failures).toHaveLength(unique.size);
          for (const f of failures) {
            const msg = sourceErrorMessage(f);
            expect(msg).toContain(f.source);
            expect(msg).toContain(String(unique.get(f.source)));
            expect(msg).toContain('marked UNKNOWN');
          }
        }
      ),
      { numRuns: 100 }
    );
  });
  it('matches the steering example shape', () => {
    expect(sourceErrorMessage({ source: 'osv', count: 3, answered: false, samples: [] })).toBe(
      'OSV (osv) did not answer for 3 packages — marked UNKNOWN. Retry'
    );
  });
});
