import { useRef, useState } from 'react';
import hijackWeek from '../../public/recorded/hijack-week.json';
import { isRecordedResult, previewLabel, type RecordedResult } from '../results/recorded';
import { AutopsyDrawer } from './autopsy-drawer';
import { GraveyardScene } from './graveyard-scene';
import { useCompact, useNarrow } from './use-narrow';

/** The bundled "Hijack week" recording: it ships inside the JS, so the first screen needs no network. */
const BUNDLED: RecordedResult | null = isRecordedResult(hijackWeek)
  ? (hijackWeek as unknown as RecordedResult)
  : null;

/**
 * First-load scene: a living churchyard drawn from a recorded result, shown above the input so
 * the graveyard is visible before anything is dug. Always labelled as recorded, with its date.
 */
export function RecordedPreview() {
  const [open, setOpen] = useState<number | null>(null);
  const invoker = useRef<HTMLElement | null>(null);
  const section = useRef<HTMLElement | null>(null);
  const narrow = useNarrow();
  const compact = useCompact();
  if (!BUNDLED) return null;

  function openAutopsy(index: number, el: HTMLElement) {
    invoker.current = el;
    setOpen(index);
  }

  function closeAutopsy() {
    const index = open;
    setOpen(null);
    const el = invoker.current;
    window.setTimeout(() => {
      // A stone in the scene strip cannot take focus: its twin is the card for the same package.
      const target = el?.closest('.scene-strip')
        ? section.current?.querySelector<HTMLElement>(`.stone-row[data-result-index="${index}"]`)
        : el;
      if (target?.isConnected) target.focus();
    }, 0);
  }

  return (
    <section className="preview" aria-labelledby="preview-label" ref={section}>
      <p className="preview-caption">
        <strong id="preview-label" className="preview-label" data-testid="preview-label">
          {previewLabel(BUNDLED.recordedAt, narrow)}
        </strong>
        <span className="muted">
          {' '}
          Saved results for “{BUNDLED.title}”. Nothing here was checked just now.
        </span>
      </p>
      {compact && (
        <div className="scene-strip" aria-hidden="true">
          <GraveyardScene results={BUNDLED.results} onOpen={openAutopsy} compact strip />
        </div>
      )}
      <GraveyardScene results={BUNDLED.results} onOpen={openAutopsy} compact />
      {open !== null && BUNDLED.results[open] && (
        <AutopsyDrawer result={BUNDLED.results[open]} onClose={closeAutopsy} />
      )}
    </section>
  );
}
