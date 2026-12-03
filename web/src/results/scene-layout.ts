import type { Stone } from './stone-model';

export const SCENE_WIDTH = 1000;
export const PER_LINE = 7;
/** Keep stone bodies and their soil mounds inside the frame. */
export const EDGE = 64;
export const LINE_PITCH = 92;
/** Lowest the front baseline may sit: leaves room for the moon above the fence. */
export const MIN_BASELINE = 220;
/** Clear sky kept above the tallest stone (also room for a candle's smoke or a tooltip arrow). */
export const TOP_MARGIN = 44;
/** Ground kept under the front baseline for the soil mound and a two-line label. */
export const BOTTOM_PAD = 70;
export const STONE_BASE_HEIGHT = 44;
export const STONE_HEIGHT_STEP = 14;

/**
 * The moon (and the radius its glow fades out at), in scene units. It sits in the top-right
 * corner of the sky, small enough that moon and glow end above the fence at MIN_BASELINE.
 */
export const MOON = { cx: 838, cy: 40, r: 30, glow: 80 };
/** Clear sky kept between the moon's lower edge and the top of any stone beneath it. */
export const MOON_GAP = 8;
/** Half the width a stone's art covers, at scale 1 (headstone, arms and soil mound). */
export const STONE_HALF_WIDTH = 36;

export interface PlacedStone {
  stone: Stone;
  x: number;
  /** Baseline of the stone (where it meets the ground). */
  y: number;
  scale: number;
  /** 0 = nearest line. */
  line: number;
  /** Drawn height in scene units, before scale. */
  drawnHeight: number;
}

export interface SceneLayout {
  width: number;
  height: number;
  placed: PlacedStone[];
}

export interface Box {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

/** Where a placed stone is drawn: the art plus its soil mound, in scene units. */
export function stoneBounds(p: PlacedStone): Box {
  const half = STONE_HALF_WIDTH * p.scale;
  return {
    left: p.x - half,
    right: p.x + half,
    top: p.y - p.drawnHeight * p.scale,
    bottom: p.y + 10 * p.scale,
  };
}

export function stoneDrawnHeight(height: number): number {
  return STONE_BASE_HEIGHT + height * STONE_HEIGHT_STEP;
}

/** Centre-out slot order: 0, +1, -1, +2, -2 … so the worst stones stand in the middle. */
export function centreOut(n: number): number[] {
  const order: number[] = [];
  const mid = Math.floor((n - 1) / 2);
  order.push(mid);
  for (let d = 1; order.length < n; d++) {
    if (mid + d < n) order.push(mid + d);
    if (mid - d >= 0 && order.length < n) order.push(mid - d);
  }
  return order;
}

/**
 * Sparse lines get bigger stones so a small project still fills the churchyard. Every size is
 * 1.5x what it was before round 1 (2.25 / 1.95 / 1.5), and PER_LINE is lowered (11 to 7) so the
 * larger stones still fit their slots.
 */
function sizeFor(count: number): number {
  return count <= 5 ? 2.25 : count <= 8 ? 1.95 : 1.5;
}

/**
 * Place stones in lines: direct dependencies (row 0) in the nearest lines, deeper rows behind
 * them, each line smaller and fainter than the last. Within a line the worst verdicts stand
 * in the middle. Deterministic: the same stones always produce the same scene.
 */
export function layoutScene(stones: Stone[]): SceneLayout {
  const lines: Stone[][] = [];
  const rows = [...new Set(stones.map((s) => s.row))].sort((a, b) => a - b);
  for (const row of rows) {
    const inRow = stones.filter((s) => s.row === row);
    for (let i = 0; i < inRow.length; i += PER_LINE) lines.push(inRow.slice(i, i + PER_LINE));
  }
  const scaleOf = (k: number) => sizeFor(lines[k].length) * Math.max(0.52, 1 - k * 0.07);
  // The sky is only as tall as the tallest stone needs, so a finished dig puts the stones
  // near the middle of the screen instead of at the bottom of a big empty sky.
  const reach = lines.reduce(
    (m, line, k) =>
      Math.max(
        m,
        k * LINE_PITCH + Math.max(...line.map((s) => stoneDrawnHeight(s.height))) * scaleOf(k)
      ),
    0
  );
  const placed: PlacedStone[] = [];
  lines.forEach((line, k) => {
    const slot = (SCENE_WIDTH - 2 * EDGE) / Math.max(line.length, 6);
    const start = (SCENE_WIDTH - slot * line.length) / 2;
    const order = centreOut(line.length);
    line.forEach((stone, i) => {
      const slotIndex = order[i];
      const jitter = (stone.jitter - 0.5) * slot * 0.15;
      placed.push({
        stone,
        x: start + slot * (slotIndex + 0.5) + jitter,
        // Height above the baseline for now; the baseline is added below.
        y: -k * LINE_PITCH,
        scale: scaleOf(k),
        line: k,
        drawnHeight: stoneDrawnHeight(stone.height),
      });
    });
  });
  // A stone standing under the moon needs the sky tall enough to leave the moon clear.
  const moonNeed = placed.reduce((m, p) => {
    const b = stoneBounds(p);
    const underMoon = b.right > MOON.cx - MOON.r && b.left < MOON.cx + MOON.r;
    return underMoon ? Math.max(m, MOON.cy + MOON.r + MOON_GAP - b.top) : m;
  }, 0);
  const baseline = Math.max(MIN_BASELINE, reach + TOP_MARGIN, moonNeed);
  const height = baseline + BOTTOM_PAD;
  for (const p of placed) p.y += baseline;
  // Painter's order: farthest first, so nearer stones cover them.
  placed.sort((a, b) => b.line - a.line || a.x - b.x);
  return { width: SCENE_WIDTH, height, placed };
}
