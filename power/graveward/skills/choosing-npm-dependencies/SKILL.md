---
name: choosing-npm-dependencies
description: Use before adding, installing, or upgrading any npm dependency (npm, pnpm, yarn, bun). Checks each package with Graveward, never installs a BLOCK package, prefers successors, and explains the verdict to the user.
---

# Choosing npm dependencies

Use this skill whenever a task would add an npm package to a project.

## Steps

1. **Check first.** Call the `graveward_check_packages` tool with every package name or spec you are
   about to add. Include packages you would only install as dev dependencies.
2. **Read the verdicts.**
   - `BLOCK` (PHANTOM, CURSED, CHANGELING): do not install. PHANTOM means the name does not exist on
     npm, so a model probably made it up. CURSED means a known malicious version or a security
     holding package. CHANGELING means a look-alike of a popular package.
   - `WARN` (DECEASED, ABANDONED, ZOMBIE): install only when there is no better option. Prefer the
     successor. For ZOMBIE, prefer the fixed version the tool names.
   - `ALLOW` (ALIVE, DORMANT, UNKNOWN): safe to proceed. UNKNOWN means a data source failed, so say
     that the check was incomplete.
3. **Pick the successor.** When the tool names one, use it, or call `graveward_suggest_replacement`
   to confirm it.
4. **Install only what passed.** Run the install command only for packages that are not BLOCK. The
   Graveward hook also blocks BLOCK installs, and that block is not a reason to retry with a different
   spelling.
5. **Explain to the user.** Give a short table: package, verdict, action, evidence, and the successor
   you chose. Quote the source URL for each claim. If you skipped a package, say why.

## Rules

- Never install a BLOCK package, and never work around a block.
- Never state a package's health from memory. Use the tool output.
- If the tool is unavailable, say so and ask the user before installing anything new.
