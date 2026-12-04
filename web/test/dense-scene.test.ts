import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import {
  layoutScene,
  stoneBounds,
  labelBox,
  BACK_LABEL_LINES,
  type Box,
} from '../src/results/scene-layout';
import { toStones } from '../src/results/stone-model';
import { result } from './generators';

/** R4-W1: dense scenes. Labels are never hidden by a nearer stone, and nothing leaves the frame. */
const apart = (a: Box, b: Box) =>
  a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom;

const arbName = fc.stringMatching(/^(@[a-z]{1,6}\/)?[a-z][a-z0-9-]{0,24}$/);

function scene(names: string[], heights: number[], rows: number[]) {
  const stones = toStones(names.map((n) => result('ALIVE', n))).map((s, i) => ({
    ...s,
    height: heights[i % Math.max(1, heights.length)] ?? s.height,
    row: rows[i % Math.max(1, rows.length)] ?? s.row,
  }));
  return layoutScene(stones);
}

function check(layout: ReturnType<typeof layoutScene>) {
  const frame: Box = { left: 0, right: layout.width, top: 0, bottom: layout.height };
  const inside = (b: Box) =>
    b.left >= frame.left &&
    b.right <= frame.right &&
    b.top >= frame.top &&
    b.bottom <= frame.bottom;
  for (const p of layout.placed) {
    expect(inside(stoneBounds(p)), `${p.stone.name} leaves the frame`).toBe(true);
    const label = labelBox(p);
    if (label) expect(inside(label), `${p.stone.name} label leaves the frame`).toBe(true);
  }
  for (const p of layout.placed) {
    const label = labelBox(p);
    if (!label) continue;
    for (const q of layout.placed) {
      if (q.line >= p.line) continue;
      expect(
        apart(label, stoneBounds(q)),
        `${q.stone.name} covers the label of ${p.stone.name}`
      ).toBe(true);
    }
  }
}

describe('R4-W1: dense scenes', () => {
  it.each([7, 14, 26, 60])('%i packages: no label covered, nothing outside the frame', (n) => {
    const names = Array.from({ length: n }, (_, i) => `package-${i}`);
    check(scene(names, [1, 5, 3], [0]));
    check(scene(names, [5], [0, 1, 2, 3]));
  });

  it('above four lines only the front line is labelled; the rest label on hover or focus', () => {
    const names = Array.from({ length: 60 }, (_, i) => `package-${i}`);
    const layout = scene(names, [2], [0]);
    const lines = new Set(layout.placed.map((p) => p.line)).size;
    expect(lines).toBeGreaterThan(BACK_LABEL_LINES);
    for (const p of layout.placed) expect(labelBox(p) !== null).toBe(p.line === 0);
  });

  it('up to four lines every stone keeps its label', () => {
    const layout = scene(
      Array.from({ length: 25 }, (_, i) => `package-${i}`),
      [3],
      [0]
    );
    expect(new Set(layout.placed.map((p) => p.line)).size).toBe(4);
    for (const p of layout.placed) expect(labelBox(p)).not.toBeNull();
  });

  it('a tall scene grows: more lines never make the scene shorter', () => {
    const h = (n: number) =>
      scene(
        Array.from({ length: n }, (_, i) => `p${i}`),
        [3],
        [0]
      ).height;
    expect(h(26)).toBeGreaterThan(h(7));
    expect(h(60)).toBeGreaterThan(h(26));
  });

  it('property: any stone set keeps labels uncovered and everything inside the frame', () => {
    fc.assert(
      fc.property(
        fc.array(arbName, { minLength: 1, maxLength: 80 }),
        fc.array(fc.integer({ min: 1, max: 5 }), { minLength: 1, maxLength: 12 }),
        fc.array(fc.integer({ min: 0, max: 3 }), { minLength: 1, maxLength: 12 }),
        (names, heights, rows) => check(scene(names, heights, rows))
      ),
      { numRuns: 120 }
    );
  });
});
