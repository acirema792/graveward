import type { Stone } from './stone-model';
import { stoneLabel } from './stone-label';

export const SCENE_WIDTH = 1000;
export const PER_LINE = 7;
/** Keep stone bodies and their soil mounds inside the frame. */
export const EDGE = 64;
/** Clear space kept between a line's labels and the stones of the line in front. */
export const LABEL_GAP = 8;
/** Label font size in scene units (the label is counter-scaled, so it does not shrink with the stone). */
export const LABEL_FONT = 14;
/** Distance from a stone's baseline to its label's first baseline, in stone units (scaled). */
export const LABEL_LEAD = 16;
/** Above this many lines, the labels of every line but the front one show on hover or focus only. */
export const BACK_LABEL_LINES = 4;
/** Above BACK_LABEL_LINES the stones shrink so the scene reaches about this far above the front baseline... */
export const REACH_BUDGET = 700;
/** ...plus this much for every further line. */
export const REACH_PER_EXTRA_LINE = 60;
/** Smallest scale a stone is drawn at, however many lines there are. */
export const MIN_SCALE = 0.5;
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
  /** False in a crowded scene's back lines: the name then appears on hover or focus only. */
  labelShown: boolean;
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

/** Where a stone's name is drawn, or null when it only appears on hover or focus. */
export function labelBox(p: PlacedStone): Box | null {
  if (!p.labelShown) return null;
  const l = stoneLabel(p.stone.name);
  const fs = LABEL_FONT * l.size;
  const first = p.y + LABEL_LEAD * p.scale;
  const half = (Math.max(...l.lines.map((t) => t.length)) * 0.62 * fs + 4) / 2;
  return {
    left: p.x - half,
    right: p.x + half,
    top: first - 0.9 * fs,
    bottom: first + fs * (1.15 * (l.lines.length - 1) + 0.3),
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
  const count = lines.length;
  if (count === 0) return { width: SCENE_WIDTH, height: MIN_BASELINE + BOTTOM_PAD, placed: [] };
  const labelsShown = (k: number) => k === 0 || count <= BACK_LABEL_LINES;
  const tallest = lines.map((line) => Math.max(...line.map((s) => stoneDrawnHeight(s.height))));
  const labelRows = lines.map(
    (line) =>
      Math.max(...line.map((s) => (stoneLabel(s.name).lines.length - 1) * 1.15 + 0.3)) *
      Math.max(...line.map((s) => LABEL_FONT * stoneLabel(s.name).size))
  );
  const baseScale = (k: number) => sizeFor(lines[k].length) * Math.max(0.52, 1 - k * 0.07);
  /** Space a line needs under its baseline: its label, or just the soil mound when hidden. */
  const depthOf = (k: number, scale: number) =>
    labelsShown(k) ? LABEL_LEAD * scale + labelRows[k] : 10 * scale;
  /** Offsets of each line above the front baseline, and how far the tallest stone reaches. */
  const stack = (scales: number[]) => {
    const offsets: number[] = [];
    let at = 0;
    lines.forEach((_, k) => {
      if (k > 0) at += tallest[k - 1] * scales[k - 1] + depthOf(k, scales[k]) + LABEL_GAP;
      offsets.push(at);
    });
    return { offsets, reach: at + tallest[count - 1] * scales[count - 1] };
  };
  // Crowded scenes shrink every stone by one factor (reach is linear in it), down to MIN_SCALE.
  const full = lines.map((_, k) => baseScale(k));
  let crowd = 1;
  if (count > BACK_LABEL_LINES) {
    const budget = REACH_BUDGET + REACH_PER_EXTRA_LINE * (count - BACK_LABEL_LINES - 1);
    const flat = stack(full.map(() => 0)).reach;
    crowd = Math.min(1, Math.max(0, (budget - flat) / (stack(full).reach - flat)));
  }
  const scales = full.map((s) => Math.max(MIN_SCALE, s * crowd));
  const { offsets, reach } = stack(scales);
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
        y: -offsets[k],
        scale: scales[k],
        line: k,
        drawnHeight: stoneDrawnHeight(stone.height),
        labelShown: labelsShown(k),
      });
    });
  });
  // A stone standing under the moon needs the sky tall enough to leave the moon clear.
  const moonNeed = placed.reduce((m, p) => {
    const b = stoneBounds(p);
    const underMoon = b.right > MOON.cx - MOON.r && b.left < MOON.cx + MOON.r;
    return underMoon ? Math.max(m, MOON.cy + MOON.r + MOON_GAP - b.top) : m;
  }, 0);
  // The sky is only as tall as the tallest stone needs, so a finished dig puts the stones
  // near the middle of the screen instead of at the bottom of a big empty sky.
  const baseline = Math.max(MIN_BASELINE, reach + TOP_MARGIN, moonNeed);
  const height = baseline + BOTTOM_PAD;
  for (const p of placed) p.y += baseline;
  // Painter's order: farthest first, so nearer stones cover them.
  placed.sort((a, b) => b.line - a.line || a.x - b.x);
  return { width: SCENE_WIDTH, height, placed };
}
