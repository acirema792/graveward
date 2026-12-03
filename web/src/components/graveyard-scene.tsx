import { useMemo, useState } from 'react';
import type { CheckResult, DepTree } from '../engine';
import {
  layoutScene,
  BOTTOM_PAD,
  MOON,
  SCENE_WIDTH,
  type PlacedStone,
} from '../results/scene-layout';
import { stoneLabel } from '../results/stone-label';
import { rankCap } from '../results/rank-cap';
import { fogDensity } from '../results/summary';
import { hashName, toStones, type Stone } from '../results/stone-model';
import { SHAPE_NAME, slug } from '../results/verdicts';
import { Digits } from './digits';
import { StoneArt } from './stone-art';
import { VerdictBadge } from './verdict-badge';
import { useNarrow } from './use-narrow';

export interface SceneProps {
  results: CheckResult[];
  depTree?: DepTree;
  onOpen: (resultIndex: number, invoker: HTMLElement) => void;
  /** Omitted on the first-load preview, where there is no ledger to show. */
  onShowLedger?: () => void;
  /** Drop the hint line: the first-load preview carries its own caption. */
  compact?: boolean;
}

function resultIndex(stone: Stone): number {
  return Number(stone.key.slice(0, stone.key.indexOf(':')));
}

function label(s: Stone): string {
  return `${s.name}, ${s.verdict}. ${s.epitaph}. Open the autopsy.`;
}

/** Fixed backdrop: moon, stars, a bare tree, an iron fence and engraved ground. */
/** Ground band: the front baseline stands 100 units below its top edge (the fence line). */
const GROUND = BOTTOM_PAD + 100;

function Backdrop({ height }: { height: number }) {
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

function StoneGroup({
  p,
  active,
  onActive,
  onOpen,
}: {
  p: PlacedStone;
  active: boolean;
  onActive: (key: string | null) => void;
  onOpen: SceneProps['onOpen'];
}) {
  const s = p.stone;
  const idx = resultIndex(s);
  const open = (el: Element) => onOpen(idx, el as HTMLElement);
  const text = stoneLabel(s.name);
  return (
    <g
      className={`stone v-${slug(s.verdict)}${active ? ' is-active' : ''}`}
      transform={`translate(${p.x.toFixed(1)} ${p.y}) scale(${p.scale.toFixed(3)})`}
      style={{ opacity: Math.max(0.5, 1 - s.row * 0.14) }}
      role="button"
      tabIndex={0}
      aria-label={label(s)}
      data-verdict={s.verdict}
      data-shape={s.shape}
      onMouseEnter={() => onActive(s.key)}
      onMouseLeave={() => onActive(null)}
      onFocus={() => onActive(s.key)}
      onBlur={() => onActive(null)}
      onClick={(e) => open(e.currentTarget)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open(e.currentTarget);
        }
      }}
    >
      <title>{s.name}</title>
      <ellipse
        className="lantern"
        cx={0}
        cy={-p.drawnHeight * 0.45}
        rx={p.drawnHeight * 0.95}
        ry={p.drawnHeight * 0.8}
        fill="url(#gw-lantern)"
      />
      <rect
        className="focus-ring"
        x={-42}
        y={-p.drawnHeight - 18}
        width={84}
        height={p.drawnHeight + 40}
        rx={10}
      />
      <rect
        className="hit"
        x={-40}
        y={-p.drawnHeight - 14}
        width={80}
        height={p.drawnHeight + 24}
        fill="transparent"
      />
      <StoneArt shape={s.shape} h={p.drawnHeight} />
      <text
        className="stone-name"
        y={16}
        textAnchor="middle"
        // Counter-scale so the label stays about 14 units tall however big the stone is.
        style={{ fontSize: `${((14 * text.size) / p.scale).toFixed(1)}px` }}
      >
        {text.lines.map((line, i) => (
          <tspan key={i} x={0} dy={i === 0 ? 0 : '1.15em'}>
            {line}
          </tspan>
        ))}
      </text>
    </g>
  );
}

function StoneList({ stones, onOpen }: { stones: Stone[]; onOpen: SceneProps['onOpen'] }) {
  return (
    <ul className="stone-list" aria-label="Headstones">
      {stones.map((s) => (
        <li key={s.key}>
          <button
            type="button"
            className={`stone-row v-${slug(s.verdict)}`}
            aria-label={label(s)}
            onClick={(e) => onOpen(resultIndex(s), e.currentTarget)}
          >
            <VerdictBadge verdict={s.verdict} />
            <span className="stone-row-name">{s.name}</span>
            <span className="stone-row-epitaph">
              <Digits>{s.epitaph}</Digits>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

export function GraveyardScene({ results, depTree, onOpen, onShowLedger, compact }: SceneProps) {
  const narrow = useNarrow();
  const [active, setActive] = useState<string | null>(null);
  const stones = useMemo(() => toStones(results, depTree), [results, depTree]);
  const { shown, overflow } = useMemo(() => rankCap(stones), [stones]);
  const layout = useMemo(() => layoutScene(shown), [shown]);
  const fog = fogDensity(results);
  const tip = layout.placed.find((p) => p.stone.key === active);

  return (
    <section className="scene" aria-label="Graveyard scene" data-fog={fog.toFixed(2)}>
      {!compact && (
        <div className="scene-bar">
          <p className="scene-hint">
            One stone per package. Height is how many packages depend on it; direct dependencies
            stand in front.
          </p>
          {onShowLedger && (
            <button type="button" className="btn btn-small" onClick={onShowLedger}>
              View the ledger
            </button>
          )}
        </div>
      )}
      {narrow ? (
        <StoneList stones={shown} onOpen={onOpen} />
      ) : (
        <div className="scene-frame">
          <div className="scene-stage" style={{ ['--fog-density' as string]: fog.toFixed(3) }}>
            <svg
              className="scene-svg"
              viewBox={`0 0 ${layout.width} ${layout.height}`}
              role="group"
              aria-label={`Graveyard of ${shown.length} headstones`}
            >
              <Backdrop height={layout.height} />
              {layout.placed.map((p) => (
                <StoneGroup
                  key={p.stone.key}
                  p={p}
                  active={p.stone.key === active}
                  onActive={setActive}
                  onOpen={onOpen}
                />
              ))}
            </svg>
            <div className="fog fog-a" aria-hidden="true" />
            <div className="fog fog-b" aria-hidden="true" />
          </div>
          {tip && (
            <div
              className="tooltip"
              aria-hidden="true"
              style={{
                left: `${Math.min(86, Math.max(14, (tip.x / layout.width) * 100))}%`,
                top: `${((tip.y - tip.drawnHeight * tip.scale - 14) / layout.height) * 100}%`,
              }}
            >
              <strong className="tooltip-name">{tip.stone.name}</strong>
              <span className={`tooltip-verdict v-${slug(tip.stone.verdict)}`}>
                {tip.stone.verdict} · {SHAPE_NAME[tip.stone.shape]}
              </span>
              <em className="tooltip-epitaph">
                <Digits>{tip.stone.epitaph}</Digits>
              </em>
            </div>
          )}
        </div>
      )}
      {overflow > 0 && (
        <p className="scene-more">
          <Digits>{`+${overflow} more in the ledger`}</Digits>
        </p>
      )}
    </section>
  );
}
