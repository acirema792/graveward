import { useEffect, useState } from 'react';

export const NARROW_QUERY = '(max-width: 639px)';

/** True below 640 px: the ledger is the default view and the scene becomes a list of stones. */
export function useNarrow(): boolean {
  const get = () => typeof window !== 'undefined' && !!window.matchMedia?.(NARROW_QUERY).matches;
  const [narrow, setNarrow] = useState(get);
  useEffect(() => {
    const mq = window.matchMedia?.(NARROW_QUERY);
    if (!mq) return;
    const on = () => setNarrow(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return narrow;
}
