import { useEffect, useState } from 'react';

const QUERY = '(prefers-reduced-motion: reduce)';

export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && !!window.matchMedia?.(QUERY).matches;
}

/**
 * Motion defaults to the user agent's preference; the toggle overrides it in both directions.
 * The state is mirrored to `data-reduced-motion` on <html>, which is all the CSS looks at.
 */
export function useReducedMotion(): [boolean, (v: boolean) => void] {
  const [reduced, setReduced] = useState<boolean>(() => prefersReducedMotion());
  useEffect(() => {
    document.documentElement.dataset.reducedMotion = String(reduced);
  }, [reduced]);
  return [reduced, setReduced];
}

export function MotionToggle({
  reduced,
  onChange,
}: {
  reduced: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      type="button"
      className="btn btn-small motion-toggle"
      aria-pressed={!reduced}
      onClick={() => onChange(!reduced)}
      title="Fog drift and lantern flicker. Starts from your system's reduced-motion setting."
    >
      Motion: {reduced ? 'still' : 'drifting'}
    </button>
  );
}
