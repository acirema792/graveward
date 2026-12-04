export function AboutPage() {
  return (
    <article className="prose">
      <h1 id="page-title" tabIndex={-1}>
        About Graveward
      </h1>
      <p className="lede">
        Graveward stands between your AI coding agent and <span className="mono">npm install</span>,
        so nothing dead, cursed or imaginary gets into <span className="mono">node_modules</span>.
      </p>
      <h2>Why</h2>
      <p>
        Agents run <span className="mono">npm install</span> themselves and invent package names;
        attackers register those names. Popular packages have been hijacked within minutes of a
        malicious release. Many projects quietly depend on packages that will never get a security
        fix. Scanners that run in CI come after the damage. The dangerous moment is when the agent
        decides to add the package.
      </p>
      <h2>How this page works</h2>
      <p>
        Everything runs in your browser. The same engine as the CLI, hook and MCP server fetches
        facts from deps.dev, the npm registry, npm downloads and OSV, then applies fixed rules. No
        server, no account, no API key. Your input is never sent anywhere except as package names to
        those public APIs, and GitHub when you paste a repo URL.
      </p>
      <h2>Honest labels</h2>
      <ul>
        <li>
          <strong>Sample</strong> marks the example inputs. They are never pre-filled into the input
          box; you choose to load one.
        </li>
        <li>
          <strong>Recorded</strong> plus a date marks saved results. On first load the landing page
          shows a recorded graveyard, labelled with the date it was recorded, so there is something
          to see before you dig. Recorded and live results are never mixed on one screen.
        </li>
        <li>
          <strong>UNKNOWN</strong> means a data source failed or gave no usable answer. It is not a
          clean bill of health.
        </li>
        <li>
          <strong>DORMANT</strong> means old without evidence of harm. Finished packages such as{' '}
          <span className="mono">ms</span> are never accused.
        </li>
      </ul>
      <h2>Accessibility</h2>
      <p>
        The graveyard is a picture of the ledger, never a replacement for it. The ledger lists every
        package and is sortable and filterable by keyboard; below 640 px it is the default view.
        Every verdict pairs a colour with a shape and its name. Fog drift and flicker stop when your
        system asks for reduced motion, and the Motion button overrides that either way.
      </p>
    </article>
  );
}
