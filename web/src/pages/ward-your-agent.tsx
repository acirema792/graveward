import { Snippet } from '../components/snippet';
import {
  CURL_LINE,
  HOOK_FILE,
  HOOK_JSON,
  MCP_CURL_LINE,
  MCP_FILE,
  MCP_JSON,
  POWER_COMMAND,
} from '../ward/snippets';

export function WardYourAgentPage() {
  return (
    <article className="prose">
      <h1 id="page-title" tabIndex={-1}>
        Ward your agent
      </h1>
      <p className="lede">
        Your agent decides to add a package at the one moment no scanner is watching. Put Graveward
        at that door. The fastest way is the Kiro Power, which bundles everything; the three manual
        steps below give the same result.
      </p>

      <h2>1. One install: the Kiro Power</h2>
      <p>Bundles the MCP server, the guard hook and a steering file.</p>
      <Snippet title="Install the Power" code={POWER_COMMAND} copyLabel="Copy command" />

      <h2>2. Or by hand: the guard hook</h2>
      <p>
        Fetch the single-file CLI into your project, then add a hook that runs it before every shell
        command. It reads the command Kiro is about to run; if it is an install, it checks each
        package and exits with code 2 to block, and the agent reads the reason and picks something
        else.
      </p>
      <Snippet
        title="Fetch the CLI"
        file=".kiro/graveward.mjs"
        code={CURL_LINE}
        copyLabel="Copy curl line"
      />
      <Snippet title="The hook" file={HOOK_FILE} code={HOOK_JSON} copyLabel="Copy hook JSON" />

      <h2>3. Let the agent ask first: the MCP server</h2>
      <p>
        With the MCP server the agent can check a name before it chooses a dependency, which is
        better than being stopped after. It talks over stdio and needs no key.
      </p>
      <Snippet
        title="Fetch the MCP server"
        file=".kiro/graveward-mcp.mjs"
        code={MCP_CURL_LINE}
        copyLabel="Copy curl line"
      />
      <Snippet title="MCP config" file={MCP_FILE} code={MCP_JSON} copyLabel="Copy MCP config" />

      <h2>What the guard does</h2>
      <ul>
        <li>
          <strong>Blocks</strong> PHANTOM (does not exist), CURSED (known malicious) and CHANGELING
          (look-alike) packages, and names a real alternative where it knows one.
        </li>
        <li>
          <strong>Warns</strong> about DECEASED, ABANDONED and ZOMBIE packages, with a successor or
          fixed version.
        </li>
        <li>
          <strong>Allows</strong> ALIVE and DORMANT packages. If a data source is down, it says
          UNKNOWN and lets the command through.
        </li>
      </ul>
      <p>
        The rules are code, not a model’s opinion. Read them on the{' '}
        <a href="#/rules">Rules of the coroner</a> page.
      </p>
    </article>
  );
}
