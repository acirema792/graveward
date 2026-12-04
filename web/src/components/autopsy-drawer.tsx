import { useEffect, useRef } from 'react';
import type { CheckResult, DepTree } from '../engine';
import { SHAPE_NAME, SHAPE_OF, VERDICT_BLURB, slug } from '../results/verdicts';
import { Digits } from './digits';
import { VerdictBadge } from './verdict-badge';

export interface DrawerProps {
  result: CheckResult;
  depTree?: DepTree;
  onClose: () => void;
}

/** "a cross", "an unlit candle": the indefinite article that goes with the next word. */
export function withArticle(phrase: string): string {
  return `${/^[aeiou]/i.test(phrase) ? 'an' : 'a'} ${phrase}`;
}

function isLink(url: string): boolean {
  return /^https?:\/\//.test(url);
}

/** Dependency path "root › parent › pkg" for lockfile inputs, from the lockfile's own graph. */
export function dependencyPath(result: CheckResult, depTree?: DepTree): string[] | null {
  const info = depTree?.[result.spec.rawSpec];
  if (info) return ['your project', ...info.path];
  if (result.spec.source === 'lockfile' && result.spec.path?.length)
    return ['your project', ...result.spec.path];
  return null;
}

export function AutopsyDrawer({ result, depTree, onClose }: DrawerProps) {
  const ref = useRef<HTMLElement>(null);
  const path = dependencyPath(result, depTree);
  const info = depTree?.[result.spec.rawSpec];
  const s = result.successor;

  useEffect(() => {
    ref.current?.querySelector<HTMLElement>('[data-close]')?.focus();
  }, []);

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Escape') {
      e.stopPropagation();
      onClose();
      return;
    }
    if (e.key !== 'Tab' || !ref.current) return;
    // Keep Tab inside the open drawer.
    const items = ref.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled])');
    if (items.length === 0) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  return (
    <div className="drawer-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <aside
        ref={ref}
        className={`drawer v-${slug(result.verdict)}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="autopsy-title"
        onKeyDown={onKeyDown}
      >
        <header className="drawer-head">
          <div>
            <p className="drawer-kicker">Autopsy</p>
            <h2 id="autopsy-title" className="drawer-title">
              {result.spec.rawSpec}
            </h2>
          </div>
          <button
            type="button"
            className="btn btn-small"
            data-close
            onClick={onClose}
            aria-label="Close autopsy"
          >
            Close
          </button>
        </header>

        <div className="drawer-verdict">
          <VerdictBadge verdict={result.verdict} />
          <span className={`action action-${result.action.toLowerCase()}`}>{result.action}</span>
        </div>
        <p className="drawer-blurb">
          {VERDICT_BLURB[result.verdict]}{' '}
          <span className="muted">
            Marked by {withArticle(SHAPE_NAME[SHAPE_OF[result.verdict]])}.
          </span>
        </p>

        {path && (
          <section aria-labelledby="autopsy-path">
            <h3 id="autopsy-path">Who invited the ghost</h3>
            <p className="dep-path">{path.join(' › ')}</p>
            {info && (
              <p className="muted">
                {info.depth === 0 ? 'A direct dependency.' : `${info.depth + 1} levels down.`}{' '}
                {info.dependents} {info.dependents === 1 ? 'package depends' : 'packages depend'} on
                it.
              </p>
            )}
          </section>
        )}

        <section aria-labelledby="autopsy-evidence">
          <h3 id="autopsy-evidence">Evidence</h3>
          <ol className="evidence">
            {result.evidence.map((e, i) => (
              <li key={i}>
                <dl>
                  <dt>Field</dt>
                  <dd>{e.kind}</dd>
                  <dt>Value</dt>
                  <dd className="evidence-value">
                    <Digits>{e.detail}</Digits>
                  </dd>
                  <dt>Source</dt>
                  <dd>
                    {isLink(e.sourceUrl) ? (
                      <a href={e.sourceUrl} target="_blank" rel="noreferrer noopener">
                        {e.sourceUrl}
                      </a>
                    ) : (
                      <span className="muted">no source URL</span>
                    )}
                  </dd>
                </dl>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="autopsy-resurrection">
          <h3 id="autopsy-resurrection">
            {result.action === 'ALLOW' ? 'Alternative' : 'Resurrection path'}
          </h3>
          {s ? (
            <dl className="successor">
              <dt>Use instead</dt>
              <dd className="successor-value">{s.value}</dd>
              <dt>Kind</dt>
              <dd>{s.kind}</dd>
              <dt>Reason</dt>
              <dd>{s.reason}</dd>
              <dt>Provenance</dt>
              <dd>
                {isLink(s.sourceUrl) ? (
                  <a href={s.sourceUrl} target="_blank" rel="noreferrer noopener">
                    {s.sourceUrl}
                  </a>
                ) : (
                  <span className="muted">no source URL</span>
                )}
              </dd>
            </dl>
          ) : (
            <p className="muted">
              No {result.action === 'ALLOW' ? 'alternative' : 'successor'} is known for this
              package. Graveward does not guess one.
            </p>
          )}
        </section>
      </aside>
    </div>
  );
}
