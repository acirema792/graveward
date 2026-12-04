import { useMemo, useState } from 'react';
import type { CheckResult, DepTree } from '../engine';
import { layoutScene, LABEL_FONT, LABEL_LEAD, type PlacedStone } from '../results/scene-layout';
import { stoneLabel } from '../results/stone-label';
import { rankCap } from '../results/rank-cap';
import { fogDensity } from '../results/summary';
import { toStones, type Stone } from '../results/stone-model';
import { SHAPE_NAME, slug } from '../results/verdicts';
import { Backdrop } from './backdrop';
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
  /**
   * A purely visual scene for a phone: drawn even below 640 px, with stones that cannot be
   * tabbed to (the list of cards beside it is the accessible twin). A tap still opens the autopsy.
   */
  strip?: boolean;
}

function resultIndex(stone: Stone): number {
  return Number(stone.key.slice(0, stone.key.indexOf(':')));
}

function label(s: Stone): string {
  return `${s.name}, ${s.verdict}. ${s.epitaph}. Open the autopsy.`;
}

/** The name under a stone, counter-scaled so it stays about 14 units tall however big the stone is. */
function StoneName({ name, scale }: { name: string; scale: number }) {
  const text = stoneLabel(name);
  return (
    <text
      className="stone-name"
      y={LABEL_LEAD}
      textAnchor="middle"
      style={{ fontSize: `${((LABEL_FONT * text.size) / scale).toFixed(1)}px` }}
    >
      {text.lines.map((line, i) => (
        <tspan key={i} x={0} dy={i === 0 ? 0 : '1.15em'}>
          {line}
        </tspan>
      ))}
    </text>
  );
}

function StoneGroup({
  p,
  active,
  onActive,
  onOpen,
  decorative,
}: {
  p: PlacedStone;
  active: boolean;
  onActive: (key: string | null) => void;
  onOpen: SceneProps['onOpen'];
  decorative?: boolean;
}) {
  const s = p.stone;
  const idx = resultIndex(s);
  const open = (el: Element) => onOpen(idx, el as HTMLElement);
  return (
    <g
      className={`stone v-${slug(s.verdict)}${active ? ' is-active' : ''}`}
      transform={`translate(${p.x.toFixed(1)} ${p.y}) scale(${p.scale.toFixed(3)})`}
      style={{ opacity: Math.max(0.5, 1 - s.row * 0.14) }}
      role={decorative ? undefined : 'button'}
      tabIndex={decorative ? undefined : 0}
      aria-label={decorative ? undefined : label(s)}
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
      {p.labelShown && <StoneName name={s.name} scale={p.scale} />}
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
            data-result-index={resultIndex(s)}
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

export function GraveyardScene({
  results,
  depTree,
  onOpen,
  onShowLedger,
  compact,
  strip,
}: SceneProps) {
  const narrow = useNarrow() && !strip;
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
                  decorative={strip}
                />
              ))}
              {tip && !tip.labelShown && (
                // Back-line names show on hover or focus, drawn last so no nearer stone covers them.
                <g
                  className="stone is-active stone-hover-name"
                  aria-hidden="true"
                  transform={`translate(${tip.x.toFixed(1)} ${tip.y}) scale(${tip.scale.toFixed(3)})`}
                >
                  <StoneName name={tip.stone.name} scale={tip.scale} />
                </g>
              )}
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
