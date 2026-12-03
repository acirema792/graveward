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
        at that door. Two pieces do it: the Kiro Power gives the agent the MCP tools, a skill and a
        steering file, and a hook that you add yourself stops the install commands in the shell.
      </p>

      <h2>1. Install the Kiro Power</h2>
      <p>
        The Power gives you the MCP tools (the agent can check a name before it chooses a
        dependency), the skill and the steering file. It does not install the hook. A Power cannot
        install a hook, so step 2 adds it separately.
      </p>
      <Snippet title="Install the Power" code={POWER_COMMAND} copyLabel="Copy command" />

      <h2>2. Add the guard hook yourself</h2>
      <p>
        Fetch the single-file CLI into your project, then add the hook below. It runs the CLI before
        every shell command and reads the command Kiro is about to run. If it is an install, it
        checks each package and exits with code 2 to block, and the agent reads the reason and picks
        something else.
      </p>
      <Snippet
        title="Fetch the CLI"
        file=".kiro/graveward.mjs"
        code={CURL_LINE}
        copyLabel="Copy curl line"
      />
      <Snippet title="The hook" file={HOOK_FILE} code={HOOK_JSON} copyLabel="Copy hook JSON" />
      <p>
        Optional: set <code>GRAVEWARD_FAIL_CLOSED=1</code> in the hook’s environment and it blocks
        packages that could not be verified, instead of letting them through.
      </p>

      <h2>3. Without the Power: the MCP server by hand</h2>
      <p>
        Skip this if you installed the Power. Otherwise the MCP server lets the agent check a name
        before it chooses a dependency, which is better than being stopped after. It talks over
        stdio and needs no key.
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
