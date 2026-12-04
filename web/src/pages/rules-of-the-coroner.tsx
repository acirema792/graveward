import { thresholds } from '../engine';
import { PRECEDENCE, THRESHOLD_DOCS, formatThreshold } from '../results/precedence';
import { SHAPE_NAME, SHAPE_OF, VERDICT_BLURB, VERDICT_ORDER } from '../results/verdicts';
import { withArticle } from '../components/autopsy-drawer';
import { VerdictBadge } from '../components/verdict-badge';

export function RulesPage() {
  return (
    <article className="prose">
      <h1 id="page-title" tabIndex={-1}>
        Rules of the coroner
      </h1>
      <p className="lede">
        Code decides, never a model. Verdicts come from fixed rules over registry and advisory data,
        and every verdict carries its evidence. When signals are weak the answer is DORMANT or
        UNKNOWN, not “dead”. UNKNOWN is not a verdict on the package: it means a data source failed
        for a package that exists, so a clean bill of health (DORMANT or ALIVE) cannot be given. It
        is checked after every rule that has positive evidence, and before DORMANT and ALIVE.
      </p>

      <h2>Precedence</h2>
      <p>The engine tries these rules in order. The first one that matches decides the verdict.</p>
      <div className="table-wrap">
        <table className="plain-table">
          <caption className="visually-hidden">Verdict precedence, first match wins</caption>
          <thead>
            <tr>
              <th scope="col">Order</th>
              <th scope="col">Verdict</th>
              <th scope="col">Action</th>
              <th scope="col">Fires when</th>
            </tr>
          </thead>
          <tbody>
            {PRECEDENCE.map((r, i) => (
              <tr key={r.id}>
                <th scope="row">{i + 1}</th>
                <td>
                  <VerdictBadge verdict={r.verdict} />
                </td>
                <td>{r.action}</td>
                <td>{r.when}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>Thresholds</h2>
      <p>
        Read from the engine’s <code>thresholds.ts</code> when this site is built, so they cannot
        differ from what the CLI and hook enforce.
      </p>
      <div className="table-wrap">
        <table className="plain-table">
          <caption className="visually-hidden">
            Every engine threshold and its current value
          </caption>
          <thead>
            <tr>
              <th scope="col">Threshold</th>
              <th scope="col">Value</th>
              <th scope="col">Meaning</th>
            </tr>
          </thead>
          <tbody>
            {(Object.keys(thresholds) as (keyof typeof thresholds)[]).map((key) => (
              <tr key={key}>
                <th scope="row">
                  {THRESHOLD_DOCS[key].label}
                  <br />
                  <code className="muted">{key}</code>
                </th>
                <td>
                  <code>{formatThreshold(thresholds[key])}</code>
                </td>
                <td>{THRESHOLD_DOCS[key].note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>The headstones</h2>
      <p>Colour never carries meaning alone: each verdict has its own silhouette and its name.</p>
      <ul className="legend">
        {VERDICT_ORDER.map((v) => (
          <li key={v}>
            <VerdictBadge verdict={v} />
            <span>
              {VERDICT_BLURB[v]}{' '}
              <span className="muted">Marked by {withArticle(SHAPE_NAME[SHAPE_OF[v]])}.</span>
            </span>
          </li>
        ))}
      </ul>
    </article>
  );
}
