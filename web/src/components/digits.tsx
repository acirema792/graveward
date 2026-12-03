import type { ReactNode } from 'react';

/**
 * IM Fell English draws old-style figures (a 0 looks like an "o", a 5 like a long s), which
 * makes counts hard to read. Set every run of digits in the UI face instead.
 */
export function Digits({ children }: { children: string }): ReactNode {
  return children.split(/(\d+)/).map((part, i) =>
    i % 2 === 1 ? (
      <span key={i} className="num">
        {part}
      </span>
    ) : (
      part
    )
  );
}
