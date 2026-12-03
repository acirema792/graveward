import type { CheckResult } from '../engine';
import { summarise, verdictOfTheNight } from '../results/summary';
import { VERDICT_ORDER } from '../results/verdicts';
import { Digits } from './digits';
import { VerdictBadge } from './verdict-badge';

export function SummaryBanner({ results, label }: { results: CheckResult[]; label?: string }) {
  const s = summarise(results);
  return (
    <section className="banner" aria-labelledby="night-verdict">
      <p className="banner-kicker">Verdict of the night{label ? ` · ${label}` : ''}</p>
      <h2 id="night-verdict" className="banner-verdict">
        <Digits>{verdictOfTheNight(s)}</Digits>
      </h2>
      <p className="banner-total">
        {s.total} {s.total === 1 ? 'package' : 'packages'} examined
      </p>
      <ul className="banner-counts" aria-label="Packages per verdict">
        {VERDICT_ORDER.filter((v) => s.byVerdict[v] > 0).map((v) => (
          <li key={v}>
            <VerdictBadge verdict={v} count={s.byVerdict[v]} />
          </li>
        ))}
      </ul>
    </section>
  );
}
