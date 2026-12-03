import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { layoutScene, stoneBounds, MOON, BOTTOM_PAD } from '../src/results/scene-layout';
import { toStones } from '../src/results/stone-model';
import { result } from './generators';

/** R3-7a: the moon and its glow stay clear of every stone and above the fence. */
const FENCE_OFFSET = BOTTOM_PAD + 100;

function scene(count: number, heights: number[] = [], rows: number[] = []) {
  const stones = toStones(Array.from({ length: count }, (_, i) => result('ALIVE', `p${i}`))).map(
    (s, i) => ({ ...s, height: heights[i] ?? s.height, row: rows[i] ?? s.row })
  );
  return layoutScene(stones);
}

function check(layout: ReturnType<typeof layoutScene>) {
  const moon = {
    left: MOON.cx - MOON.r,
    right: MOON.cx + MOON.r,
    top: MOON.cy - MOON.r,
    bottom: MOON.cy + MOON.r,
  };
  for (const p of layout.placed) {
    const b = stoneBounds(p);
    const apart =
      b.right <= moon.left || b.left >= moon.right || b.top >= moon.bottom || b.bottom <= moon.top;
    expect(apart, `${p.stone.name} overlaps the moon`).toBe(true);
  }
  const fenceY = layout.height - FENCE_OFFSET;
  expect(MOON.cy + MOON.glow).toBeLessThanOrEqual(fenceY);
  expect(MOON.cy - MOON.r).toBeGreaterThanOrEqual(0);
}

describe('R3-7a: the moon never sits behind a stone or the fence', () => {
  it.each([1, 7, 30])('with %i stones of the default height', (n) => {
    check(scene(n));
  });

  it.each([1, 7, 30])('with %i stones, all at the tallest height', (n) => {
    check(scene(n, Array(n).fill(5)));
  });

  it('property: any mix of heights and rows, from 1 to 40 stones', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 40 }),
        fc.array(fc.integer({ min: 1, max: 5 }), { maxLength: 40 }),
        fc.array(fc.integer({ min: 0, max: 3 }), { maxLength: 40 }),
        (n, heights, rows) => check(scene(n, heights, rows))
      ),
      { numRuns: 80 }
    );
  });
});
