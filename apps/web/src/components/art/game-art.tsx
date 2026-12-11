/**
 * Editorial line illustrations for the games library (Stage 3, 11 Dec 2026). One quiet drawing per
 * game: thin ink strokes on a pale surface, one accent detail. Drawn for Nexingale; no stock art.
 */
import type { ReactNode } from 'react';

import type { ArtId } from '@/lib/library';
import { cn } from '@/lib/utils';

const INK = 'var(--color-fg)';
const ACC = 'var(--color-accent)';

function Svg({ children, label }: { children: ReactNode; label: string }) {
  return (
    <svg
      viewBox="0 0 240 140"
      role="img"
      aria-label={label}
      className="h-full w-full"
      fill="none"
      stroke={INK}
      strokeWidth={1.4}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

const die = (x: number, y: number, s: number, pips: [number, number][], rot = 0) => (
  <g transform={`rotate(${rot} ${x + s / 2} ${y + s / 2})`}>
    <rect x={x} y={y} width={s} height={s} rx={s * 0.16} fill="var(--color-card)" />
    {pips.map(([px, py], i) => (
      <circle key={i} cx={x + px * s} cy={y + py * s} r={s * 0.07} fill={INK} stroke="none" />
    ))}
  </g>
);

const card = (x: number, y: number, rot: number, mark: ReactNode, accent = false) => (
  <g transform={`rotate(${rot} ${x + 22} ${y + 31})`}>
    <rect x={x} y={y} width={44} height={62} rx={5} fill="var(--color-card)" />
    <g stroke={accent ? ACC : INK}>{mark}</g>
  </g>
);

const priceTag = (l: string) => (
  <Svg label={l}>
    <path d="M70 46h70l34 24-34 24H70z" fill="var(--color-card)" />
    <circle cx="84" cy="70" r="5" />
    <text x="104" y="78" fontSize="22" fontFamily="var(--font-serif)" fill={INK} stroke="none">
      ₹?
    </text>
    <path d="M40 120h160" />
    <path d="M118 112v16" stroke={ACC} strokeWidth="3" />
  </Svg>
);

const ART: Record<ArtId, (label: string) => ReactNode> = {
  mental_math: (l) => (
    <Svg label={l}>
      <text x="58" y="82" fontSize="34" fontFamily="var(--font-serif)" fill={INK} stroke="none">
        17 × 24
      </text>
      <path d="M58 96h124" />
      <text x="128" y="124" fontSize="22" fontFamily="var(--font-mono)" fill={ACC} stroke="none">
        408
      </text>
      <path d="M40 30l8 8M48 30l-8 8M190 34h12M196 28v12" opacity="0.5" />
    </Svg>
  ),
  probability_arena: (l) => (
    <Svg label={l}>
      {die(
        62,
        42,
        50,
        [
          [0.25, 0.25],
          [0.5, 0.5],
          [0.75, 0.75],
        ],
        -10,
      )}
      {die(
        126,
        48,
        50,
        [
          [0.25, 0.25],
          [0.75, 0.25],
          [0.25, 0.75],
          [0.75, 0.75],
        ],
        12,
      )}
      <path d="M40 118c40-14 120-14 160 0" stroke={ACC} strokeDasharray="3 5" />
    </Svg>
  ),
  fermi_estimation: (l) => (
    <Svg label={l}>
      <circle cx="120" cy="70" r="42" />
      <path d="M78 70h84M120 28c-16 14-16 70 0 84M120 28c16 14 16 70 0 84" opacity="0.6" />
      <path d="M60 122h120" />
      {[60, 80, 100, 120, 140, 160, 180].map((x) => (
        <path key={x} d={`M${x} 122v-5`} />
      ))}
      <path d="M96 128h52" stroke={ACC} strokeWidth="3" />
    </Svg>
  ),
  daily_number: (l) => (
    <Svg label={l}>
      {[3, 7, 25, 50, 4].map((n, i) => (
        <g key={n}>
          <rect x={38 + i * 34} y="76" width="28" height="28" rx="4" fill="var(--color-card)" />
          <text
            x={52 + i * 34}
            y="95"
            fontSize="12"
            textAnchor="middle"
            fontFamily="var(--font-mono)"
            fill={INK}
            stroke="none"
          >
            {n}
          </text>
        </g>
      ))}
      <rect x="96" y="28" width="48" height="30" rx="5" stroke={ACC} />
      <text
        x="120"
        y="49"
        fontSize="15"
        textAnchor="middle"
        fontFamily="var(--font-mono)"
        fill={ACC}
        stroke="none"
      >
        312
      </text>
    </Svg>
  ),
  guesstimate: priceTag,
  price_guess: priceTag,
  make_me_a_market: (l) => (
    <Svg label={l}>
      {[0, 1, 2, 3].map((i) => (
        <path
          key={`a${i}`}
          d={`M126 ${30 + i * 12}h${60 - i * 12}`}
          strokeWidth="6"
          opacity="0.25"
        />
      ))}
      {[0, 1, 2, 3].map((i) => (
        <path
          key={`b${i}`}
          d={`M114 ${84 + i * 12}h-${24 + i * 12}`}
          strokeWidth="6"
          opacity="0.25"
        />
      ))}
      <path d="M40 72h160" strokeDasharray="2 4" />
      <path d="M120 24v94" />
      <path d="M104 72l-10-6v12zM136 72l10-6v12z" fill={ACC} stroke={ACC} />
    </Svg>
  ),
  balloon_pop: (l) => (
    <Svg label={l}>
      <ellipse cx="120" cy="58" rx="28" ry="34" fill="var(--color-card)" />
      <path d="M114 50c2-10 8-14 14-14" opacity="0.6" />
      <path d="M116 92l4 6 4-6M120 98c-6 12 6 18 0 30" />
      <path d="M168 40l8-6M172 58h10M166 76l8 6" stroke={ACC} />
      <path d="M44 124h56" strokeDasharray="2 4" />
    </Svg>
  ),
  higher_lower: (l) => (
    <Svg label={l}>
      {card(66, 40, -8, <path d="M80 62l8-10 8 10M88 52v24" />)}
      {card(130, 40, 8, <path d="M144 70l8 10 8-10M152 80V56" />, true)}
      <path d="M116 30v8M112 34h8" opacity="0.5" />
    </Svg>
  ),
  etf_arbitrage: (l) => (
    <Svg label={l}>
      <path d="M62 64h68l-8 50H70z" fill="var(--color-card)" />
      <path d="M74 64c0-18 44-18 44 0" />
      {[0, 1, 2].map((i) => (
        <rect key={i} x={160} y={36 + i * 28} width="22" height="18" rx="3" />
      ))}
      <path d="M136 88c10 0 14-10 20-10" stroke={ACC} />
      <path d="M152 74l5 4-6 3" stroke={ACC} />
    </Svg>
  ),
  beat_the_odds: (l) => (
    <Svg label={l}>
      <circle cx="84" cy="70" r="26" fill="var(--color-card)" />
      <circle cx="84" cy="70" r="18" opacity="0.5" />
      {[0, 1, 2, 3].map((i) => (
        <path
          key={i}
          d={`M${140 + i * 14} 112v-${16 + i * 14}`}
          strokeWidth="6"
          opacity={i === 2 ? 1 : 0.3}
          stroke={i === 2 ? ACC : INK}
        />
      ))}
      <path d="M132 118h68" />
    </Svg>
  ),
  market_of_cards: (l) => (
    <Svg label={l}>
      {card(70, 44, -18, <path d="M82 60h8" />)}
      {card(98, 36, 0, <path d="M112 54h8" />)}
      {card(126, 44, 18, <circle cx="150" cy="70" r="5" />, true)}
      <path d="M60 124h120" strokeDasharray="2 4" />
    </Svg>
  ),
  order_book_wars: (l) => (
    <Svg label={l}>
      <path d="M40 112c30 0 40-60 80-60" />
      <path d="M200 112c-30 0-40-60-80-60" stroke={ACC} />
      <path d="M40 112h160" />
      <path d="M120 40v76" strokeDasharray="2 4" />
    </Svg>
  ),
  advanced_probability: (l) => (
    <Svg label={l}>
      <circle cx="56" cy="70" r="5" fill={INK} />
      <path d="M60 68l52-26M60 72l52 26" />
      <circle cx="116" cy="40" r="5" />
      <circle cx="116" cy="100" r="5" />
      <path d="M120 38l52-14M120 42l52 14M120 98l52-14M120 102l52 14" opacity="0.6" />
      <circle cx="178" cy="56" r="5" stroke={ACC} fill={ACC} />
    </Svg>
  ),
  ev_challenges: (l) => (
    <Svg label={l}>
      <path d="M120 30v80M84 110h72" />
      <path d="M70 50h100" />
      <path d="M70 50l-14 32h28zM170 50l-14 32h28z" />
      <path d="M58 82h24" stroke={ACC} />
      <circle cx="120" cy="30" r="4" fill={INK} />
      <text x="62" y="76" fontSize="11" fontFamily="var(--font-mono)" fill={ACC} stroke="none">
        E[X]
      </text>
    </Svg>
  ),
  mm_challenges: (l) => (
    <Svg label={l}>
      <path d="M40 100c40-6 60-54 160-60" />
      <path d="M40 40c40 6 60 54 160 60" stroke={ACC} />
      <circle cx="120" cy="70" r="5" fill="var(--color-card)" />
    </Svg>
  ),
  risk_challenges: (l) => (
    <Svg label={l}>
      <path d="M120 28l38 14v28c0 24-18 38-38 46-20-8-38-22-38-46V42z" fill="var(--color-card)" />
      <path d="M100 76l12-12 10 8 18-18" stroke={ACC} />
    </Svg>
  ),
};

export function GameArt({
  id,
  label,
  className,
}: {
  id: ArtId;
  label: string;
  className?: string;
}) {
  return (
    <div className={cn('bg-surface/60', className)} data-slot="art">
      {ART[id](label)}
    </div>
  );
}

/** Prep drawings: role tracks, question collections and research papers. */
export type PrepArtId =
  'trader' | 'researcher' | 'developer' | 'papers' | 'warmup' | 'core' | 'hard';

const PREP_ART: Record<PrepArtId, (label: string) => ReactNode> = {
  trader: (l) => (
    <Svg label={l}>
      <path d="M30 112h180" />
      {[48, 72, 96, 120, 144, 168, 192].map((x, i) => {
        const o = [70, 58, 76, 50, 62, 40, 46][i] ?? 60;
        const c = [84, 74, 60, 66, 46, 56, 34][i] ?? 60;
        const up = c < o;
        return (
          <g key={x} stroke={up ? ACC : INK}>
            <path d={`M${x} ${Math.min(o, c) - 8}v${Math.abs(o - c) + 16}`} />
            <rect
              x={x - 6}
              y={Math.min(o, c)}
              width="12"
              height={Math.max(2, Math.abs(o - c))}
              fill={up ? 'var(--color-card)' : INK}
            />
          </g>
        );
      })}
    </Svg>
  ),
  researcher: (l) => (
    <Svg label={l}>
      <path d="M40 112h160M40 112V28" />
      <path d="M44 110C80 108 96 36 120 36s40 72 76 74" />
      <path d="M120 36v76" strokeDasharray="3 4" stroke={ACC} />
      <text x="128" y="30" fontSize="16" fontFamily="var(--font-serif)" fill={INK} stroke="none">
        μ
      </text>
    </Svg>
  ),
  developer: (l) => (
    <Svg label={l}>
      <rect x="44" y="26" width="152" height="92" rx="8" fill="var(--color-card)" />
      <path d="M44 42h152" />
      <circle cx="56" cy="34" r="2.5" />
      <circle cx="66" cy="34" r="2.5" />
      <path d="M66 62l-10 10 10 10M98 62l10 10-10 10" stroke={ACC} />
      <path d="M118 64h50M118 76h36M118 88h44" />
    </Svg>
  ),
  papers: (l) => (
    <Svg label={l}>
      <rect
        x="86"
        y="22"
        width="78"
        height="100"
        rx="3"
        fill="var(--color-card)"
        transform="rotate(6 125 72)"
      />
      <rect x="76" y="20" width="78" height="100" rx="3" fill="var(--color-card)" />
      <path d="M88 36h54M88 46h40" />
      <path d="M88 62h54M88 70h54M88 78h46M88 94h54M88 102h30" strokeWidth="1" />
      <path d="M92 86c8-10 14 6 22-4s12 2 18-6" stroke={ACC} />
      <circle cx="176" cy="96" r="14" />
      <path d="M186 106l14 14" />
    </Svg>
  ),
  warmup: (l) => (
    <Svg label={l}>
      {die(88, 40, 60, [
        [0.3, 0.3],
        [0.7, 0.7],
      ])}
      <path d="M60 118h120" strokeDasharray="4 5" />
      <circle cx="170" cy="44" r="5" stroke={ACC} />
    </Svg>
  ),
  core: (l) => (
    <Svg label={l}>
      <circle cx="96" cy="74" r="26" fill="var(--color-card)" />
      <circle cx="96" cy="74" r="18" strokeDasharray="2 3" />
      {card(130, 40, 8, <path d="M152 60l-6 10 6 10 6-10z" />, true)}
      <path d="M50 120h140" />
    </Svg>
  ),
  hard: (l) => (
    <Svg label={l}>
      <circle cx="48" cy="70" r="4" fill={INK} />
      <path d="M48 70L104 42M48 70l56 28M104 42l52-14M104 42l52 14M104 98l52-10M104 98l52 18" />
      <circle cx="104" cy="42" r="4" fill="var(--color-card)" />
      <circle cx="104" cy="98" r="4" fill="var(--color-card)" />
      <circle cx="156" cy="56" r="5" fill={ACC} stroke={ACC} />
      <path d="M170 56h30" stroke={ACC} strokeDasharray="3 4" />
    </Svg>
  ),
};

export function PrepArt({
  id,
  label,
  className,
}: {
  id: PrepArtId;
  label: string;
  className?: string;
}) {
  return (
    <div className={cn('bg-surface/60', className)} data-slot="art">
      {PREP_ART[id](label)}
    </div>
  );
}
