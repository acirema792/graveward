import type { CheckResult } from '../engine';
import { sampleForInput, type SampleId } from '../samples';

/** A run saved at build time by `npm run record -w web`, labelled with its recording date. */
export interface RecordedResult {
  sampleId: Exclude<SampleId, 'own-repo'>;
  title: string;
  /** ISO date (YYYY-MM-DD). Shown in every label. */
  recordedAt: string;
  /** The sample text this was recorded from. */
  input: string;
  results: CheckResult[];
}

export const DEFAULT_RECORDED: RecordedResult['sampleId'] = 'express-2019';

/** Which recording to offer for an input: its own sample's if it is one, else the Express demo. */
export function recordedIdFor(input: string): RecordedResult['sampleId'] {
  const sample = sampleForInput(input);
  return sample && sample.id !== 'own-repo' ? sample.id : DEFAULT_RECORDED;
}

export function recordedUrl(id: string, base: string = import.meta.env.BASE_URL): string {
  return `${base}recorded/${id}.json`;
}

export function isRecordedResult(v: unknown): v is RecordedResult {
  const r = v as RecordedResult;
  return (
    !!r &&
    typeof r.recordedAt === 'string' &&
    typeof r.input === 'string' &&
    Array.isArray(r.results)
  );
}

export async function loadRecorded(
  id: string,
  fetchImpl: typeof fetch = fetch,
  signal?: AbortSignal
): Promise<RecordedResult> {
  const res = await fetchImpl(recordedUrl(id), { signal });
  if (!res.ok) throw new Error(`recorded result ${id} not found (HTTP ${res.status})`);
  const data: unknown = await res.json();
  if (!isRecordedResult(data)) throw new Error(`recorded result ${id} is malformed`);
  return data;
}

export function recordedLabel(recordedAt: string): string {
  return `Recorded ${recordedAt}`;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "2026-12-03" → "Dec 3, 2026". Pure string work, so the label never shifts with the time zone. */
export function formatRecordedDate(recordedAt: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(recordedAt);
  if (!m) return recordedAt;
  return `${MONTHS[Number(m[2]) - 1] ?? m[2]} ${Number(m[3])}, ${m[1]}`;
}

/** The label printed on the first-load scene. On a phone the scene is a list of cards. */
export function previewLabel(recordedAt: string, narrow = false): string {
  return `Recorded ${formatRecordedDate(recordedAt)} — ${narrow ? 'tap a card' : 'click a stone'}`;
}
