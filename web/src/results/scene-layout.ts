import type { Stone } from './stone-model';

export const SCENE_WIDTH = 1000;
export const PER_LINE = 7;
/** Keep stone bodies and their soil mounds inside the frame. */
export const EDGE = 64;
export const LINE_PITCH = 92;
export const SKY = 190;
export const STONE_BASE_HEIGHT = 44;
export const STONE_HEIGHT_STEP = 14;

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
  const height = Math.max(420, SKY + 210 + Math.max(0, lines.length - 1) * LINE_PITCH);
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
        y: height - 50 - k * LINE_PITCH,
        scale: sizeFor(line.length) * Math.max(0.52, 1 - k * 0.07),
        line: k,
        drawnHeight: stoneDrawnHeight(stone.height),
      });
    });
  });
  // Painter's order: farthest first, so nearer stones cover them.
  placed.sort((a, b) => b.line - a.line || a.x - b.x);
  return { width: SCENE_WIDTH, height, placed };
}
