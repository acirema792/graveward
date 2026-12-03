import type { Verdict, CheckResult } from '../engine';

/** Highest severity first. CURSED is worst, ALIVE is lowest; UNKNOWN sits above the healthy verdicts. */
export const VERDICT_ORDER: Verdict[] = [
  'CURSED',
  'PHANTOM',
  'CHANGELING',
  'DECEASED',
  'ZOMBIE',
  'ABANDONED',
  'UNKNOWN',
  'DORMANT',
  'ALIVE',
];

export type StoneShape =
  'sprout' | 'cross' | 'cracked' | 'hand' | 'outline' | 'runes' | 'mask' | 'candle' | 'marker';

/** Headstone shape per verdict, from .kiro/steering/graveyard-design.md. */
export const SHAPE_OF: Record<Verdict, StoneShape> = {
  ALIVE: 'sprout',
  DECEASED: 'cross',
  ABANDONED: 'cracked',
  ZOMBIE: 'hand',
  PHANTOM: 'outline',
  CURSED: 'runes',
  CHANGELING: 'mask',
  DORMANT: 'candle',
  UNKNOWN: 'marker',
};

export const SHAPE_NAME: Record<StoneShape, string> = {
  sprout: 'rounded stone with a sprout',
  cross: 'cross',
  cracked: 'cracked stone',
  hand: 'hand rising from the earth',
  outline: 'translucent outline',
  runes: 'chained stone with red runes',
  mask: 'masked stone',
  candle: 'unlit candle',
  marker: 'plain grey marker',
};

export const VERDICT_BLURB: Record<Verdict, string> = {
  CURSED: 'Known malicious. Do not install.',
  PHANTOM: 'Does not exist on npm. Anyone could register it.',
  CHANGELING: 'Look-alike of a popular package.',
  DECEASED: 'Deprecated by its author.',
  ZOMBIE: 'Alive, but this version is deprecated or vulnerable.',
  ABANDONED: 'Source repository is archived.',
  UNKNOWN: 'A data source did not answer.',
  DORMANT: 'Old, but no evidence of harm.',
  ALIVE: 'Maintained, no known problems.',
};

export function severityRank(v: Verdict): number {
  const i = VERDICT_ORDER.indexOf(v);
  return i === -1 ? VERDICT_ORDER.length : i;
}

/** Evidence kinds the engine emits, in the words used for epitaphs. */
const KIND_LABEL: Record<string, string> = {
  'malicious-advisory': 'malicious',
  'security-holding': 'security hold',
  'not-found': 'not on npm',
  'changeling-pattern': 'look-alike',
  'typosquat-deprecation': 'typosquat',
  'deprecated-latest': 'deprecated',
  'deprecated-version': 'version deprecated',
  vulnerability: 'vulnerable',
  'repo-archived': 'archived',
  'no-recent-activity': 'quiet',
  'source-error': 'no answer',
  maintained: 'maintained',
  'invalid-spec': 'unreadable',
};

export const EPITAPH_MAX = 96;

/** The evidence in one line: "deprecated · request has been deprecated…". */
export function epitaphOf(r: CheckResult): string {
  const e = r.evidence[0];
  if (!e) return 'no evidence recorded';
  const label = KIND_LABEL[e.kind] ?? e.kind.replace(/-/g, ' ');
  const detail = e.detail.replace(/\s+/g, ' ').trim();
  const line = `${label} · ${detail}`;
  return line.length > EPITAPH_MAX ? `${line.slice(0, EPITAPH_MAX - 1)}…` : line;
}

export function slug(v: Verdict): string {
  return v.toLowerCase();
}
