import { CopyButton } from './copy-button';

export function Snippet({
  title,
  file,
  code,
  copyLabel,
}: {
  title: string;
  file?: string;
  code: string;
  copyLabel: string;
}) {
  return (
    <figure className="snippet">
      <figcaption className="snippet-head">
        <span className="snippet-title">{title}</span>
        {file && <code className="snippet-file">{file}</code>}
        <CopyButton text={code} label={copyLabel} />
      </figcaption>
      <pre tabIndex={0} aria-label={`${title} snippet`}>
        <code>{code}</code>
      </pre>
    </figure>
  );
}
