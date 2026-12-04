import { Fragment, forwardRef, useId, useMemo, useState } from 'react';
import type { CheckResult, Verdict } from '../engine';
import {
  COLUMNS,
  ariaSort,
  filterByVerdict,
  nameParts,
  sortRows,
  toRows,
  type SortDir,
  type SortKey,
} from '../results/ledger-model';
import { VERDICT_ORDER, slug } from '../results/verdicts';
import { VerdictBadge } from './verdict-badge';
import { useNarrow } from './use-narrow';

export interface LedgerProps {
  results: CheckResult[];
  onOpen: (resultIndex: number, invoker: HTMLElement) => void;
}

/** The accessible twin of the graveyard: every package, sortable, filterable, keyboard-operable. */
export const Ledger = forwardRef<HTMLDivElement, LedgerProps>(function Ledger(
  { results, onOpen },
  ref
) {
  const [sortKey, setSortKey] = useState<SortKey>('verdict');
  const [dir, setDir] = useState<SortDir>('asc');
  const [filter, setFilter] = useState<Verdict | null>(null);
  const captionId = useId();
  const narrow = useNarrow();

  const rows = useMemo(() => toRows(results), [results]);
  const visible = useMemo(
    () => sortRows(filterByVerdict(rows, filter), sortKey, dir),
    [rows, filter, sortKey, dir]
  );
  const present = useMemo(
    () => VERDICT_ORDER.filter((v) => results.some((r) => r.verdict === v)),
    [results]
  );

  function sortBy(key: SortKey) {
    if (key === sortKey) setDir(dir === 'asc' ? 'desc' : 'asc');
    else {
      setSortKey(key);
      setDir('asc');
    }
  }

  return (
    <section className="ledger" ref={ref} tabIndex={-1} aria-label="Ledger">
      <div className="filters" role="group" aria-label="Filter by verdict">
        <button
          type="button"
          className="chip"
          aria-pressed={filter === null}
          onClick={() => setFilter(null)}
        >
          All <span className="chip-count">{results.length}</span>
        </button>
        {present.map((v) => (
          <button
            key={v}
            type="button"
            className={`chip v-${slug(v)}`}
            aria-pressed={filter === v}
            onClick={() => setFilter(filter === v ? null : v)}
          >
            {v} <span className="chip-count">{results.filter((r) => r.verdict === v).length}</span>
          </button>
        ))}
      </div>
      <p className="ledger-status" role="status" aria-live="polite">
        Showing {visible.length} of {results.length} packages
      </p>
      <div className="table-wrap">
        <table className="ledger-table" aria-describedby={captionId}>
          <caption id={captionId} className="visually-hidden">
            Every checked package with its verdict, action, evidence and the resurrection path or
            alternative. Activate a row to open its autopsy.
          </caption>
          <thead>
            <tr>
              {COLUMNS.map((c) => (
                <th key={c.key} scope="col" aria-sort={ariaSort(sortKey, dir, c.key)}>
                  <button type="button" className="th-button" onClick={() => sortBy(c.key)}>
                    {c.label}
                    <span aria-hidden="true" className="sort-mark">
                      {sortKey === c.key ? (dir === 'asc' ? ' ▲' : ' ▼') : ''}
                    </span>
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.map((row) => {
              const idx = results.indexOf(row.result);
              return (
                <tr
                  key={row.id}
                  className={`row v-${slug(row.result.verdict)}`}
                  tabIndex={0}
                  onClick={(e) => onOpen(idx, e.currentTarget)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onOpen(idx, e.currentTarget);
                    }
                  }}
                >
                  <td data-label="Verdict">
                    <VerdictBadge verdict={row.result.verdict} />
                  </td>
                  <th scope="row" className="cell-name" data-label="Package">
                    <span>
                      {nameParts(row.name).map((part, i) => (
                        <Fragment key={i}>
                          {i > 0 && <wbr />}
                          {part}
                        </Fragment>
                      ))}
                    </span>
                  </th>
                  <td className="cell-version" data-label="Version">
                    {row.version}
                  </td>
                  <td data-label="Action">
                    <span className={`action action-${row.result.action.toLowerCase()}`}>
                      {row.result.action}
                    </span>
                  </td>
                  <td className="cell-evidence" data-label="Evidence">
                    {row.evidence}
                  </td>
                  {!(narrow && row.result.action === 'ALLOW' && !row.successor) && (
                    <td
                      className="cell-successor"
                      data-label={row.result.action === 'ALLOW' ? 'Alternative' : 'Resurrection'}
                    >
                      {row.successor ? (
                        <>
                          {row.result.action === 'ALLOW' && (
                            <span className="cell-tag muted">Alternative </span>
                          )}
                          {row.successor}
                        </>
                      ) : (
                        <span className="muted">none known</span>
                      )}
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
});
