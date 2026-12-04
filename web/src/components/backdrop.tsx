import { useMemo } from 'react';
import { BOTTOM_PAD, MOON, SCENE_WIDTH } from '../results/scene-layout';
import { hashName } from '../results/stone-model';

/** Fixed backdrop: moon, stars, a bare tree, an iron fence and engraved ground. */
/** Ground band: the front baseline stands 100 units below its top edge (the fence line). */
const GROUND = BOTTOM_PAD + 100;

export function Backdrop({ height }: { height: number }) {
  const stars = useMemo(
    () =>
      Array.from({ length: 56 }, (_, i) => {
        const h = hashName(`star-${i}`);
        return { x: h % SCENE_WIDTH, y: ((h >>> 10) % 160) + 6, r: h % 9 === 0 ? 1.7 : 1 };
      }),
    []
  );
  return (
    <g aria-hidden="true">
      <defs>
        <radialGradient id="gw-moon-glow">
          <stop offset="0" stopColor="#e8e4d8" stopOpacity="0.5" />
          <stop offset="1" stopColor="#e8e4d8" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="gw-lantern">
          <stop offset="0" stopColor="#f6dc8e" stopOpacity="0.85" />
          <stop offset="0.55" stopColor="#f6dc8e" stopOpacity="0.28" />
          <stop offset="1" stopColor="#f6dc8e" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="gw-ground" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#10141c" />
          <stop offset="1" stopColor="#07080b" />
        </linearGradient>
        <pattern
          id="gw-slab"
          width="4"
          height="4"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(40)"
        >
          <rect width="4" height="4" className="slab-base" />
          <line x1="0" y1="0" x2="0" y2="4" className="slab-line" />
        </pattern>
        <pattern
          id="gw-hatch"
          width="5"
          height="5"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(35)"
        >
          <line x1="0" y1="0" x2="0" y2="5" className="hatch-line" />
        </pattern>
      </defs>
      {stars.map((s, i) => (
        <circle
          key={i}
          className="star"
          cx={s.x}
          cy={s.y}
          r={s.r}
          style={{ animationDelay: `${(i % 9) * 0.7}s` }}
        />
      ))}
      <circle cx={MOON.cx} cy={MOON.cy} r={MOON.glow} fill="url(#gw-moon-glow)" />
      <circle className="moon" cx={MOON.cx} cy={MOON.cy} r={MOON.r} />
      <circle className="moon-crater" cx={MOON.cx - 10} cy={MOON.cy - 8} r={5.5} />
      <circle className="moon-crater" cx={MOON.cx + 9} cy={MOON.cy + 9} r={4} />
      <circle className="moon-crater" cx={MOON.cx + 8} cy={MOON.cy - 11} r={2.4} />
      <path
        className="tree"
        d="M 96 190 C 98 150 92 120 84 96 C 74 90 60 88 48 78 M 84 96 C 90 80 88 66 100 52 M 92 120 C 108 112 122 104 136 86 M 100 52 C 110 46 120 46 128 38 M 136 86 C 148 84 158 78 166 66 M 84 96 C 76 80 62 74 56 58"
      />
      <path
        className="fence"
        d={`M 0 ${height - GROUND} H ${SCENE_WIDTH} ${Array.from({ length: 34 }, (_, i) => `M ${i * 30 + 6} ${height - GROUND} v -26 l 3 -7 l 3 7 v 26`).join(' ')}`}
      />
      <rect x="0" y={height - GROUND} width={SCENE_WIDTH} height={GROUND} fill="url(#gw-ground)" />
      <rect
        x="0"
        y={height - GROUND}
        width={SCENE_WIDTH}
        height={GROUND}
        fill="url(#gw-hatch)"
        opacity="0.5"
      />
    </g>
  );
}
