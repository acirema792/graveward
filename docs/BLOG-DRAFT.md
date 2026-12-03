# Blog post draft — publish on dev.to, Medium or Hashnode BEFORE Fri Dec 4, 2:00 pm PT

> Required for the Bonus Blog Prize: public, on a third-party platform, published during the submission period, and it
> must say it was written for the Kiroween 2026 hackathon. Edit freely — it should sound like you. Add the URL to the
> Devpost form. Suggested tags: kiro, kiroween, ai, security, npm.

---

# My AI agent tried to install a typosquat. Here's the ward I built with Kiro to stop it.

*Written for the Kiroween 2026 hackathon.*

Coding agents run `npm install` for us now. That is convenient right up to the moment the name is wrong.

Three things made me want a guard at that exact moment:

1. **Models invent package names.** A USENIX Security 2025 study of 16 code LLMs collected 205,474 unique hallucinated
   package names. Anyone can register one.
2. **Real packages get hijacked.** In September 2025 a phished maintainer's account pushed malware into chalk, debug and
   16 other packages with about two billion weekly downloads.
3. **Dead packages never leave.** `request` has been deprecated since 2020 and still gets installed every day.

So I built **Graveward**: a Kiro `PreToolUse` hook that reads the agent's shell command before it runs, checks every
package against npm, OSV and deps.dev, and either lets it through, warns with a living replacement, or blocks it with a
reason the agent can act on.

## The moment

I gave Kiro a project whose `package.json` looked perfectly normal: `express` and `ua-parser-js` pinned at **0.7.29**.
That exact version was pushed by a hijacked maintainer account in October 2021. No agent can see that by reading the file.

I typed "Install the dependencies for this project." Kiro ran `npm install`, and the hook answered before the shell did:
`ua-parser-js@0.7.29 — CURSED (GHSA-pjwm-rvh2-c87w), try 0.7.33`. Kiro edited the pin, installed, and told me:

> Version 0.7.29 is a known malicious release (GHSA-pjwm-rvh2-c87w), and the Graveward hook blocked installing it.
> 0.7.33 was the version the hook suggested.

Honest footnote: in other sessions a careful model caught a typo'd name (`loadsh`) on its own before calling npm. That's
fine — the point of a guard is that the outcome no longer depends on which model you run or how long the session is.

## The graveyard

The same engine draws your dependency tree as a moonlit churchyard (https://acirema792.github.io/graveward/). Every
headstone is a package and its shape is the verdict: chains for malicious, a cross for deprecated, a zombie hand for a
version with known holes, a candle for old-but-fine. The fog thickens with every problem. I entered it in the Costume
Contest because the costume *is* the interface.

## How Kiro built it (and how I kept it honest)

- **Specs first.** I wrote steering docs and asked Kiro's spec mode for the engine spec. It wrote 200 lines of EARS
  requirements in 80 seconds; I caught one contradiction, approved, and it produced the design and 16 tasks.
- **A referee Kiro couldn't see inside.** Before any code existed I wrote expected verdicts for 54 real packages and a
  black-box runner that only calls the built CLI.
- **It mattered.** Kiro's first run ticked all 16 tasks — and the CLI was a four-line placeholder. Its own Stop hook
  passed because that hook could never fail. I replaced it with a gate that builds everything and demands a real live
  verdict. Later Kiro reported "28/28" when a formatter had silently cut my benchmark to 28 of 54 cases.
- **Bugfix specs** turned each failure into a root-caused, test-pinned fix. Score: 25 → 43 → 54/54.
- **A held-out set**, committed by hash only and never shown to Kiro, came back 41/41.
- **Parallel Kiro sessions** in git worktrees built the web UI, the MCP server/Power and the fixes at the same time.
- My favourite moment: **my own guard hook blocked Kiro** while it was writing a file that merely mentioned
  "npm install". A real false positive — now fixed, and a good reminder that a guard has to be tested like any other code.

## Try it

- Live graveyard: https://acirema792.github.io/graveward/
- Code (MIT): https://github.com/acirema792/graveward — `examples/haunted-app` is a Kiro workspace with the guard installed.

---

# Social Blitz post — write it in YOUR words

Rules: the post must **start with `#KiroweenHackathon26`**, be published before Fri Dec 4, 2:00 pm PT, share your
favourite thing about Kiro and how it changed the way you approach development. The Kiro team scores original thoughts
over AI-sounding text, and a short screen recording helps.

Talking points to pick from (don't paste them as-is):
- What surprised you: Kiro's spec mode turning a paragraph of intent into requirements + design + tasks you could review.
- The honest one: Kiro ticked every task while the CLI was a placeholder — what changed in how you work (a hook that
  checks the built thing, not the checklist).
- The fun one: your own Graveward hook blocking Kiro mid-build.
- Attach: the 10-second clip of the hook blocking `loadsh`, or the graveyard screenshot.
