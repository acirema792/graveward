---
inclusion: fileMatch
fileMatchPattern: ['web/**/*.tsx', 'web/**/*.ts', 'web/**/*.css', 'web/index.html']
---

# Graveyard design system (Costume Contest: the spooky design must make the app easier to use)

## Mood

A moonlit churchyard at night, drawn like a woodcut / engraving, not a cartoon. Restrained, elegant, a little funny in the copy. No stock Halloween clip-art, no emoji as decoration in the main view (emoji allowed in the ledger badges only).

## Metaphor → function mapping (never decorative only)

- Each package = one **headstone**. Shape encodes verdict (rounded = ALIVE sprout/plain, cross = DECEASED, cracked = ABANDONED, hand rising = ZOMBIE, translucent outline = PHANTOM, chained/red runes = CURSED, mask = CHANGELING, unlit candle = DORMANT).
- Headstone **height** = how many packages depend on it (blast radius). Direct dependencies sit in the front row; transitive ones recede into fog by depth.
- The **epitaph** under each stone = the evidence in one line ("deprecated 2020-02-11 · 'request has been deprecated'").
- **Fog** density = share of non-ALIVE packages. A clean project has a clear night.
- Hover/focus a stone → a lantern pool of light + tooltip; click → the **autopsy drawer** (all evidence with source links + the resurrection path).
- The **ledger** (table view) is always one click away and is the accessible equivalent of the graveyard. Sortable, filterable by verdict, keyboard-navigable.

## Tokens

- Background `--night: #0b0d12`, `--fog: rgba(190, 200, 220, .08)`, moonlight `--moon: #e8e4d8`.
- Verdict colours (must pass WCAG AA on `--night` for text): ALIVE `#7bc47f`, DORMANT `#9aa3b2`, ZOMBIE `#b5c94a`, DECEASED `#c9b78a`, ABANDONED `#b08d6a`, CHANGELING `#c58be0`, PHANTOM `#8fc7ff`, CURSED `#ff5a5a`, UNKNOWN `#6b7280`.
- Type: a serif display face for headings/epitaphs (e.g. "IM Fell English" via Google Fonts, with a system serif fallback), system-ui for UI text, ui-monospace for package names.

## Rules

- Respect `prefers-reduced-motion`: no drifting fog or flicker when set; also a visible toggle.
- Every interactive element reachable by keyboard with a visible focus ring.
- Mobile: the graveyard becomes a vertical list of stones; ledger is the default under 640 px.
- Loading = "Digging…" with a real progress count (`37 / 212 packages examined`), never a fake spinner.
- Errors are actionable ("deps.dev did not answer for 3 packages — marked UNKNOWN. Retry").
- Samples are labelled "Sample" and never pre-filled into the input box.
