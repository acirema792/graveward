import { recordedLabel, type RecordedResult } from '../results/recorded';

/** Shown on every recorded view; recorded and live results are never mixed. */
export function RecordedBanner({
  recorded,
  isOwnInput,
  onRetry,
}: {
  recorded: RecordedResult;
  isOwnInput: boolean;
  onRetry: () => void;
}) {
  return (
    <aside className="recorded" aria-label="Recorded result">
      <p>
        <strong>{recordedLabel(recorded.recordedAt)}.</strong> These are saved results for the
        sample “{recorded.title}”{isOwnInput ? '' : ', not for what you pasted'}. Nothing on this
        view was checked just now.
      </p>
      <button type="button" className="btn btn-small" onClick={onRetry}>
        Retry live
      </button>
    </aside>
  );
}

export function OfferRecorded({
  failed,
  total,
  onAccept,
  onDecline,
  busy,
  error,
}: {
  failed: number;
  total: number;
  onAccept: () => void;
  onDecline: () => void;
  busy: boolean;
  error?: string;
}) {
  return (
    <section
      className="offer"
      aria-labelledby="offer-title"
      role="alertdialog"
      aria-describedby="offer-text"
    >
      <h2 id="offer-title" className="panel-title">
        The public APIs are not answering
      </h2>
      <p id="offer-text">
        {failed} of {total} packages came back UNKNOWN because a data source did not answer. You can
        look at a recorded result bundled with this site instead, clearly dated, or keep the live
        results with their errors.
      </p>
      {error && (
        <p className="alert" role="alert">
          {error}
        </p>
      )}
      <div className="actions">
        <button type="button" className="btn btn-primary" onClick={onAccept} disabled={busy}>
          Show the recorded result
        </button>
        <button type="button" className="btn" onClick={onDecline} disabled={busy}>
          Keep the live results
        </button>
      </div>
    </section>
  );
}
