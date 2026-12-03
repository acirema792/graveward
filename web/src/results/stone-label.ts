/**
 * How a package name is written under its headstone. Order of preference: one line at full size,
 * two lines split at a separator, two lines at a smaller font, and only then a cut with "…".
 * The full name is always available in the SVG <title>, the accessible name and the tooltip.
 */
export interface LabelTier {
  /** Font size as a share of the normal label size. */
  size: number;
  /** Most characters one line may hold at that size (every tier is about the same width). */
  cap: number;
}

export const LABEL_TIERS: LabelTier[] = [
  { size: 1, cap: 13 },
  { size: 0.8, cap: 16 },
  { size: 0.65, cap: 20 },
];

export interface StoneLabel {
  lines: string[];
  size: number;
  truncated: boolean;
}

const SEPARATOR = /[/\-._]/;

/** Indices that split the name after a separator, so the separator ends the first line. */
function splitPoints(name: string): number[] {
  const points: number[] = [];
  for (let i = 0; i < name.length - 1; i++) if (SEPARATOR.test(name[i])) points.push(i + 1);
  return points;
}

export function stoneLabel(name: string): StoneLabel {
  for (const { size, cap } of LABEL_TIERS) {
    if (name.length <= cap) return { lines: [name], size, truncated: false };
    const fits = splitPoints(name).filter((i) => i <= cap && name.length - i <= cap);
    if (fits.length > 0) {
      const mid = name.length / 2;
      const at = fits.reduce((best, i) => (Math.abs(i - mid) < Math.abs(best - mid) ? i : best));
      return { lines: [name.slice(0, at), name.slice(at)], size, truncated: false };
    }
  }
  const { size, cap } = LABEL_TIERS[LABEL_TIERS.length - 1];
  const mid = name.length / 2;
  const near = splitPoints(name).filter((i) => i <= cap);
  const at =
    near.length > 0 ? near.reduce((a, b) => (Math.abs(b - mid) < Math.abs(a - mid) ? b : a)) : cap;
  const rest = name.slice(at);
  const truncated = rest.length > cap;
  return {
    lines: [name.slice(0, at), truncated ? `${rest.slice(0, cap - 1)}…` : rest],
    size,
    truncated,
  };
}
