import type { StoneShape } from '../results/verdicts';

/**
 * Engraved headstone silhouettes, one per verdict. Local coordinates: the stone stands on
 * y = 0 and rises to y = -h; x is centred on 0. Colours come from CSS (`--v` is the verdict
 * colour), so the same art serves the scene, the ledger badges and the mobile list.
 */
export function StoneArt({ shape, h }: { shape: StoneShape; h: number }) {
  switch (shape) {
    case 'sprout':
      return <Sprout h={h} />;
    case 'cross':
      return <Cross h={h} />;
    case 'cracked':
      return <Cracked h={h} />;
    case 'hand':
      return <Hand h={h} />;
    case 'outline':
      return <Outline h={h} />;
    case 'runes':
      return <Runes h={h} />;
    case 'mask':
      return <Mask h={h} />;
    case 'candle':
      return <Candle h={h} />;
    case 'marker':
      return <Marker h={h} />;
  }
}

const W = 26;

function arch(h: number, w = W): string {
  return `M ${-w} 0 L ${-w} ${-(h - w)} A ${w} ${w} 0 0 1 ${w} ${-(h - w)} L ${w} 0 Z`;
}

function Mound({ wide = 36 }: { wide?: number }) {
  return (
    <>
      <ellipse className="art-soil" cx={0} cy={2} rx={wide} ry={7} />
      <path
        className="art-grass"
        d="M -30 3 l 2 -7 l 3 7 M 24 3 l 2 -6 l 2 6 M -8 5 l 1 -5 l 3 5"
      />
    </>
  );
}

function Inscription({ h, y = 0.5 }: { h: number; y?: number }) {
  const top = -h * y;
  return (
    <path
      className="art-engrave"
      d={`M -12 ${top} h 24 M -9 ${top + 8} h 18 M -12 ${top + 16} h 24`}
    />
  );
}

function Sprout({ h }: { h: number }) {
  return (
    <g>
      <Mound />
      <path className="art-body" d={arch(h)} />
      <Inscription h={h} />
      <g className="art-accent">
        <path d="M -33 2 q 1 -12 5 -18" fill="none" />
        <path d="M -28 -16 q -10 -1 -11 -10 q 10 0 11 10 z" />
        <path d="M -28 -12 q 9 0 11 -9 q -10 -1 -11 9 z" />
      </g>
    </g>
  );
}

function Cross({ h }: { h: number }) {
  const a = h * 0.62;
  return (
    <g>
      <Mound wide={32} />
      <rect className="art-body" x={-17} y={-9} width={34} height={9} />
      <path
        className="art-body"
        d={`M -9 -8 V ${-a} H ${-W} V ${-a - 17} H -9 V ${-h} H 9 V ${-a - 17} H ${W} V ${-a} H 9 V -8 Z`}
      />
      <path className="art-engrave" d={`M 0 ${-h + 10} V ${-a - 24} M 0 -16 V ${-a + 8}`} />
      <path className="art-accent-stroke" d={`M ${-W + 5} ${-a - 8} H ${W - 5}`} />
    </g>
  );
}

function Cracked({ h }: { h: number }) {
  return (
    <g transform="rotate(-4)">
      <Mound />
      <path
        className="art-body"
        d={`M ${-W} 0 L ${-W} ${-(h - 16)} L -13 ${-h} L -5 ${-(h - 13)} L 7 ${-(h + 1)} L ${W} ${-(h - 22)} L ${W} 0 Z`}
      />
      <path
        className="art-accent-stroke"
        d={`M 2 ${-h + 8} L -5 ${-h * 0.72} L 5 ${-h * 0.58} L -4 ${-h * 0.38} L 3 ${-h * 0.2} L -1 -2`}
      />
      <Inscription h={h} y={0.38} />
      <path className="art-body" d="M 30 0 l 5 -9 l 9 2 l 3 7 z" />
    </g>
  );
}

function Hand({ h }: { h: number }) {
  const hh = h * 0.8;
  return (
    <g>
      <Mound wide={40} />
      <g transform="rotate(5)">
        <path className="art-body" d={arch(hh)} />
        <Inscription h={hh} y={0.52} />
      </g>
      <g className="art-hand">
        <path d="M 24 3 L 23 -20" strokeWidth={8} />
        <ellipse cx={23} cy={-24} rx={7.5} ry={5.5} className="art-hand-fill" />
        <path
          d="M 17.5 -27 L 14.5 -42 M 21 -29 L 20 -47 M 25 -29 L 26.5 -46 M 28.5 -27 L 32 -40"
          strokeWidth={3.4}
        />
        <path d="M 16.5 -22 L 9.5 -31" strokeWidth={3.4} />
      </g>
    </g>
  );
}

function Outline({ h }: { h: number }) {
  return (
    <g className="art-ghost">
      <path className="art-ghost-body" d={arch(h)} />
      <path
        className="art-accent-stroke"
        d={`M -7 ${-h * 0.56} q 0 -9 7 -9 q 7 0 7 8 q 0 5 -7 9 v 4 M 0 ${-h * 0.56 + 18} v 0.1`}
      />
      <path className="art-wisp" d="M -20 2 q 6 -9 0 -16 M 0 2 q 6 -9 0 -16 M 20 2 q 6 -9 0 -16" />
    </g>
  );
}

function Runes({ h }: { h: number }) {
  return (
    <g>
      <Mound />
      <path className="art-body art-cursed-body" d={arch(h)} />
      <g className="art-rune">
        <path d={`M -10 ${-h + 24} v 17 m 0 -17 l 9 6 l -9 6`} />
        <path d={`M 4 ${-h + 24} l 8 8 l -8 8 m 8 -8 h -14`} />
        <path d={`M -4 ${-h + 50} l 8 0 m -4 -6 v 14`} />
      </g>
      <g className="art-chain">
        <path d={`M -32 ${-h * 0.34} L 32 ${-h * 0.12}`} />
        <path d={`M -32 ${-h * 0.12} L 32 ${-h * 0.34}`} />
      </g>
      <g className="art-padlock">
        <rect x={-6} y={-h * 0.23 - 2} width={12} height={10} rx={1.5} />
        <path d={`M -3.5 ${-h * 0.23 - 2} v -4 a 3.5 3.5 0 0 1 7 0 v 4`} fill="none" />
      </g>
    </g>
  );
}

function Mask({ h }: { h: number }) {
  const cy = -h + 34;
  return (
    <g>
      <Mound />
      <path className="art-body" d={arch(h)} />
      <ellipse className="art-mask-echo" cx={5} cy={cy + 1} rx={15} ry={19} />
      <ellipse className="art-mask" cx={0} cy={cy} rx={15} ry={19} />
      <path
        className="art-accent-fill"
        d={`M -10 ${cy - 4} q 4 -5 8 0 q -4 3 -8 0 z M 2 ${cy - 4} q 4 -5 8 0 q -4 3 -8 0 z`}
      />
      <path className="art-accent-stroke" d={`M -7 ${cy + 8} q 7 7 14 0`} />
      <Inscription h={h} y={0.28} />
    </g>
  );
}

function Candle({ h }: { h: number }) {
  const plinth = Math.max(26, h * 0.4);
  return (
    <g>
      <Mound wide={34} />
      <path
        className="art-body"
        d={`M ${-W} 0 L ${-W} ${-plinth + 5} L ${-W + 5} ${-plinth} L ${W - 5} ${-plinth} L ${W} ${-plinth + 5} L ${W} 0 Z`}
      />
      <rect className="art-candle" x={-6} y={-plinth - 30} width={12} height={30} rx={1.5} />
      <path className="art-candle-drip" d={`M -6 ${-plinth - 24} q 4 3 3 9 q -2 3 -3 0 z`} />
      <path className="art-wick" d={`M 0 ${-plinth - 30} v -6`} />
      <path className="art-wisp" d={`M 0 ${-plinth - 38} q -5 -6 0 -11 q 5 -5 0 -10`} />
    </g>
  );
}

function Marker({ h }: { h: number }) {
  const mh = Math.max(36, h * 0.72);
  return (
    <g>
      <Mound wide={28} />
      <rect className="art-body" x={-15} y={-mh} width={30} height={mh} rx={5} />
      <path
        className="art-accent-stroke"
        d={`M -5 ${-mh * 0.58} q 0 -8 5 -8 q 5 0 5 7 q 0 4 -5 7 v 3 M 0 ${-mh * 0.58 + 18} v 0.1`}
      />
    </g>
  );
}
