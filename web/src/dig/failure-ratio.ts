import type { CheckResult } from '../engine';
import { failedSourceResults } from '../results/source-error-message';

/**
 * Offer the recorded fallback when more than half of the checked packages came back UNKNOWN
 * because a data source failed to answer. A source that answers "404" (for example npm
 * downloads for a name that does not exist) has not failed, so it does not count.
 */
export function failureCount(results: CheckResult[]): number {
  return failedSourceResults(results).length;
}

export function shouldOfferRecorded(results: CheckResult[]): boolean {
  return results.length > 0 && failureCount(results) > results.length / 2;
}
