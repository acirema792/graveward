# Graveward power

Graveward checks npm packages before an agent installs them. It answers each package with a verdict,
the evidence behind it, and a successor when one is known.

- **PHANTOM**: the name is not on npm. A model probably invented it. Blocked.
- **CURSED**: a known malicious version, or a security holding package. Blocked.
- **CHANGELING**: a young or obscure look-alike of a popular package. Blocked.
- **DECEASED / ABANDONED / ZOMBIE**: deprecated, unmaintained, or carrying a known fix. Warned, with the successor.
- **ALIVE / DORMANT / UNKNOWN**: allowed. UNKNOWN means a data source failed.

This power gives you the MCP tools and the skill. It does not install a hook by itself, so add the
hook in section 3 if you want the shell to be guarded too.

## 1. Install

The power carries its own bundles, so nothing is copied by hand:

```
power/graveward/bin/graveward.mjs       CLI (check, scan, hook)
power/graveward/bin/graveward-mcp.mjs   MCP server (stdio)
```

Install it from a checkout of the repository, or import the folder in Kiro (Powers panel, Add Custom Power,
Import power from a folder):

```
kiro-cli powers install ./power/graveward
```

Kiro copies the whole power folder, `bin/` included. With `kiro-cli` 3.8.1 on macOS it lands in
`~/.kiro/powers/installed/graveward/`. Maintainers refresh the bundles with `npm run bundle` followed by
`npm run bundle:power`.

## 2. MCP server

`mcp.json` starts the bundled server with `node bin/graveward-mcp.mjs`. The Kiro Powers documentation
(kiro.dev/docs/powers/ and kiro.dev/docs/powers/create/) does not say what a relative path in
`mcp.json` is resolved against, and the install step copies `mcp.json` unchanged. So this path is not
documented as relative to the power directory. If the `graveward` tools do not appear after install, edit
the installed `mcp.json` and use the absolute path to the bundled server:

```json
{
  "mcpServers": {
    "graveward": {
      "command": "node",
      "args": ["/ABSOLUTE/PATH/TO/.kiro/powers/installed/graveward/bin/graveward-mcp.mjs"]
    }
  }
}
```

No build step, no API key, no network setup beyond what `node` already has.

## 3. Shell hook (optional, recommended)

The hook blocks `npm`, `pnpm`, `yarn` and `bun` install commands that contain a BLOCK package. A power
cannot install a hook, so add it yourself. Point it at the power's bundled CLI by absolute path (the
hook's working directory is the project, not the power). Create `.kiro/hooks/graveward-guard.json`:

```json
{
  "version": "v1",
  "hooks": [
    {
      "name": "Graveward guard",
      "description": "Block installs of phantom, cursed or look-alike npm packages before the agent's shell runs them; warn on deceased/abandoned/zombie with the successor.",
      "trigger": "PreToolUse",
      "matcher": "shell",
      "action": {
        "type": "command",
        "command": "node /ABSOLUTE/PATH/TO/.kiro/powers/installed/graveward/bin/graveward.mjs hook"
      },
      "timeout": 30
    }
  ]
}
```

Exit code 2 blocks the command. The reason goes to stderr, which Kiro sends to the agent on a non-zero
exit. A WARN exits 0 with the warning on stdout, because on exit 0 Kiro puts stdout (not stderr) into the
agent's context. An ALLOW prints nothing.

The hook also covers bare installs (`npm install`, `npm i`, `npm ci`, `pnpm install`, `pnpm i`, `yarn`,
`yarn install`, `bun install`). It reads the `package.json` in the directory the command runs in (the
tool call's `cwd`, else the hook's, plus any `cd <dir> &&` prefix) and applies the same rules to its
dependencies. No `package.json` means allow.

## 4. Check it works

Ask the agent to run `npm install nodemailer-pro`. Graveward reports PHANTOM and the install does not
run.
