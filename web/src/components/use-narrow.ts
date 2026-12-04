import { useEffect, useState } from 'react';

export const NARROW_QUERY = '(max-width: 639px)';
/** Below 480 px (a phone held upright) the first load also shows a small scene strip. */
export const COMPACT_QUERY = '(max-width: 479px)';

function useMedia(query: string): boolean {
  const get = () => typeof window !== 'undefined' && !!window.matchMedia?.(query).matches;
  const [matches, setMatches] = useState(get);
  useEffect(() => {
    const mq = window.matchMedia?.(query);
    if (!mq) return;
    const on = () => setMatches(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [query]);
  return matches;
}

/** True below 640 px: the ledger is the default view and the scene becomes a list of stones. */
export function useNarrow(): boolean {
  return useMedia(NARROW_QUERY);
}

/** True below 480 px. */
export function useCompact(): boolean {
  return useMedia(COMPACT_QUERY);
}
