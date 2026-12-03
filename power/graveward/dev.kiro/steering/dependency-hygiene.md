# Dependency hygiene

These rules apply while the Graveward power is active.

- Before adding any npm dependency, call `graveward_check_packages` with every package you intend to add.
- Never install a package with a BLOCK verdict (PHANTOM, CURSED, CHANGELING). Use its successor or ask the user.
- Prefer the successor for WARN verdicts (DECEASED, ABANDONED, ZOMBIE). For ZOMBIE, use the fixed version named by the tool.
- Explain each verdict to the user with its evidence and source URL. Do not describe a package's health from memory.
- If a check returns UNKNOWN, say the check was incomplete. Do not treat UNKNOWN as proof of safety.
- Do not work around a hook block by changing the spelling of the command.
