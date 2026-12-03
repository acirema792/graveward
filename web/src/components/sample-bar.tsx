import { useState } from 'react';
import { SAMPLES, type Sample } from '../samples';

/** Four labelled samples. Activating one fills the input; nothing is ever pre-filled. */
export function SampleBar({
  disabled,
  onLoad,
}: {
  disabled: boolean;
  onLoad: (text: string, sample: Sample) => void;
}) {
  const [askingRepo, setAskingRepo] = useState(false);
  const [url, setUrl] = useState('');

  function activate(sample: Sample) {
    if (sample.text === null) {
      setAskingRepo(true);
      return;
    }
    setAskingRepo(false);
    onLoad(sample.text, sample);
  }

  function submitRepo(e: React.FormEvent) {
    e.preventDefault();
    const text = url.trim();
    if (!text) return;
    setAskingRepo(false);
    onLoad(text, SAMPLES[3]);
  }

  return (
    <div className="samples">
      <p className="samples-title">Nothing to paste yet? Try a sample.</p>
      <ul className="sample-list">
        {SAMPLES.map((s) => (
          <li key={s.id}>
            <button
              type="button"
              className="sample"
              disabled={disabled}
              onClick={() => activate(s)}
              title={s.blurb}
            >
              <span className="sample-tag">Sample</span>
              <span className="sample-title">{s.title}</span>
            </button>
          </li>
        ))}
      </ul>
      {askingRepo && (
        <form className="repo-prompt" onSubmit={submitRepo}>
          <label htmlFor="repo-url">GitHub repository URL</label>
          <input
            id="repo-url"
            type="text"
            inputMode="url"
            autoFocus
            placeholder="https://github.com/owner/repo"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
          />
          <button type="submit" className="btn btn-small">
            Use this repo
          </button>
        </form>
      )}
    </div>
  );
}
