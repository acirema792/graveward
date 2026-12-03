import { useState } from 'react';
import type { CheckResult } from '../engine';
import { toMarkdown } from '../results/markdown-export';
import { copyText } from './copy-button';

/** Markdown report for a PR comment: download as a file or copy, and say which happened. */
export function ExportBar({
  results,
  sourceLabel,
}: {
  results: CheckResult[];
  sourceLabel: string;
}) {
  const [done, setDone] = useState('');

  function download() {
    const blob = new Blob([toMarkdown(results, { sourceLabel })], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'graveward-report.md';
    a.click();
    URL.revokeObjectURL(url);
    setDone('Downloaded graveward-report.md');
  }

  async function copy() {
    const ok = await copyText(toMarkdown(results, { sourceLabel }));
    setDone(
      ok ? 'Copied the Markdown report to the clipboard' : 'Copy failed. Use Download instead.'
    );
  }

  return (
    <div className="export-bar" role="group" aria-label="Export report">
      <span className="export-label">Export</span>
      <button type="button" className="btn btn-small" onClick={download}>
        Download .md
      </button>
      <button type="button" className="btn btn-small" onClick={copy}>
        Copy Markdown
      </button>
      <span className="export-status" role="status" aria-live="polite">
        {done}
      </span>
    </div>
  );
}
