import { useEffect, useState } from 'react';
import { detect } from '../input/detect';
import { isDetectError, type DetectedInput, type DetectError } from '../input/types';
import { Digits } from './digits';
import { progressLabel, type ProgressState } from '../dig/progress';

export interface InputPanelProps {
  input: string;
  digging: boolean;
  progress?: ProgressState;
  error?: string;
  shareNote?: string;
  onChange: (text: string) => void;
  onDig: () => void;
  onCancel: () => void;
}

/** Detection is cheap but a lockfile can be large, so wait for a pause in typing. */
function useDetected(input: string): DetectedInput | DetectError | null {
  const [result, setResult] = useState<DetectedInput | DetectError | null>(() =>
    input.trim() ? detect(input) : null
  );
  useEffect(() => {
    if (!input.trim()) {
      setResult(null);
      return;
    }
    const id = window.setTimeout(() => setResult(detect(input)), 150);
    return () => window.clearTimeout(id);
  }, [input]);
  return result;
}

export function InputPanel(p: InputPanelProps) {
  const detected = useDetected(p.input);
  const canDig = !p.digging && detected !== null && !isDetectError(detected);

  return (
    <section className="input-panel" aria-labelledby="input-heading">
      <h2 id="input-heading" className="panel-title">
        Lay your dependencies out
      </h2>
      <label htmlFor="dep-input" className="input-label">
        Paste a package.json, a package-lock.json, a pnpm-lock.yaml, a yarn.lock, an install
        command, a list of packages, or a GitHub repo URL.
      </label>
      <textarea
        id="dep-input"
        className="dep-input"
        rows={9}
        spellCheck={false}
        autoCapitalize="off"
        autoComplete="off"
        disabled={p.digging}
        value={p.input}
        placeholder={'npm install some-package\n…or paste a file here'}
        aria-describedby="detect-line"
        onChange={(e) => p.onChange(e.target.value)}
      />
      <p
        id="detect-line"
        className={`detect-line ${detected && isDetectError(detected) ? 'is-error' : ''}`}
        role="status"
        aria-live="polite"
      >
        <Digits>
          {detected === null ? 'Waiting for something to examine.' : detected.message}
        </Digits>
      </p>
      {p.error && (
        <p className="alert" role="alert">
          {p.error}
        </p>
      )}
      {p.shareNote && <p className="muted share-note">{p.shareNote}</p>}
      <div className="actions">
        <button type="button" className="btn btn-primary" disabled={!canDig} onClick={p.onDig}>
          Dig
        </button>
        <button type="button" className="btn" disabled={!p.digging} onClick={p.onCancel}>
          Cancel
        </button>
        {p.digging && p.progress && (
          <p className="progress" role="status" aria-live="polite">
            <span className="progress-text">
              <Digits>
                {p.progress.total > 0 ? progressLabel(p.progress) : 'Digging… reading the input'}
              </Digits>
            </span>
            <span
              className="progress-bar"
              role="progressbar"
              aria-label="Packages examined"
              aria-valuemin={0}
              aria-valuemax={p.progress.total}
              aria-valuenow={p.progress.done}
            >
              <span
                className="progress-fill"
                style={{
                  width: p.progress.total ? `${(p.progress.done / p.progress.total) * 100}%` : '0%',
                }}
              />
            </span>
          </p>
        )}
      </div>
    </section>
  );
}
