# Graveward power

Graveward checks npm packages before an agent installs them. It answers each package with a verdict,
the evidence behind it, and a successor when one is known.

- **PHANTOM**: the name is not on npm. A model probably invented it. Blocked.
- **CURSED**: a known malicious version, or a security holding package. Blocked.
- **CHANGELING**: a young or obscure look-alike of a popular package. Blocked.
- **DECEASED / ABANDONED / ZOMBIE**: deprecated, unmaintained, or carrying a known fix. Warned, with the successor.
- **ALIVE / DORMANT / UNKNOWN**: allowed. UNKNOWN means a data source failed.

This power gives you the MCP tools and the skill. It does not install a hook by itself, so add the
hook below if you want the shell to be guarded too.

## 1. MCP server

`mcp.json` starts the server with `node bin/graveward-mcp.mjs`. The path is relative to the workspace
root, so the workspace must contain `bin/graveward-mcp.mjs`. Either:

- copy `bin/graveward-mcp.mjs` from the Graveward repository into your project's `bin/` folder, or
- edit `mcp.json` and put the absolute path to the file in `args`.

No install step, no API key, no network setup beyond what `node` already has.

## 2. Shell hook (optional, recommended)

The hook blocks `npm`, `pnpm`, `yarn` and `bun` install commands that contain a BLOCK package. It
needs `bin/graveward.mjs`, placed the same way as above. Create `.kiro/hooks/graveward-guard.json`:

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
        "command": "node bin/graveward.mjs hook"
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

## 3. Check it works

Ask the agent to run `npm install nodemailer-pro`. Graveward reports PHANTOM and the install does not
run.
