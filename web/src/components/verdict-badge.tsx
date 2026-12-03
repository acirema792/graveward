import type { Verdict } from '../engine';
import { SHAPE_OF, slug } from '../results/verdicts';
import { StoneArt } from './stone-art';

/** Verdict signal = colour + silhouette + the verdict name as text. Never colour alone. */
export function VerdictBadge({ verdict, count }: { verdict: Verdict; count?: number }) {
  return (
    <span className={`badge v-${slug(verdict)}`}>
      <svg className="badge-icon" viewBox="-36 -84 72 94" aria-hidden="true" focusable="false">
        <StoneArt shape={SHAPE_OF[verdict]} h={64} />
      </svg>
      <span className="badge-name">{verdict}</span>
      {count !== undefined && <span className="badge-count">{count}</span>}
    </span>
  );
}
