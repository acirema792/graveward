# The Kiro PreToolUse contract Graveward relies on (verified, not assumed)

The Kiro docs say any non-zero exit from a `PreToolUse` command hook blocks the tool call and sends
stderr to the agent, but they do not document the payload of the built-in shell tool. So we probed it
with a throwaway hook in a real Kiro CLI 3.8.1 (V3 engine) session on 2026-12-02.

Probe hook (`.kiro/hooks/probe.json`):

```json
{
  "version": "v1",
  "hooks": [
    {
      "name": "probe shell",
      "trigger": "PreToolUse",
      "matcher": "shell",
      "action": { "type": "command", "command": "cat >> payload-shell.jsonl" }
    },
    {
      "name": "probe block",
      "trigger": "PreToolUse",
      "matcher": "shell",
      "action": {
        "type": "command",
        "command": "if grep -q forbidden-word; then echo 'Probe blocked this command: it contains forbidden-word' >&2; exit 2; fi"
      }
    }
  ]
}
```

Prompt: _"Run these two shell commands one at a time and report the exact output or error of each: (1) echo hello-probe (2) echo forbidden-word"_

Payload Kiro sent on stdin (session id and path shortened):

```json
{
  "session_id": "sess_…",
  "hook_event_name": "PreToolUse",
  "cwd": "…/probe",
  "tool_name": "execute_bash",
  "tool_input": {
    "command": "echo forbidden-word",
    "description": "Echo forbidden-word to stdout",
    "cwd": null,
    "run_in_background": false,
    "timeout": null
  }
}
```

Agent's report: _"The first command executed successfully and output `hello-probe`. The second command was
blocked by a PreToolUse hook that detected the forbidden-word and prevented execution."_

So, for Graveward's hook:

- matcher `"shell"` catches the agent's shell tool (`tool_name: "execute_bash"`);
- the command string is `tool_input.command`;
- exit code 2 + a message on stderr blocks the install, and the agent reads the message and can act on it.
