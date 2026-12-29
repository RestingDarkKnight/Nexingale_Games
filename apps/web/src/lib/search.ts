/** Dashboard search over games, Desk puzzles, lessons, code problems and the daily set. */
import { CODE_PROBLEMS } from '@/desk/code-problems';
import { LESSONS } from '@/desk/lessons';
import { PUZZLES, TOPICS } from '@/desk/puzzles';
import { STAGES } from '@/journeys/option-stages';
import { JOURNEYS, optionLink, stageLink } from '@/journeys/catalog';
import { OUTLINE } from '@/learn/black-scholes/outline';
import { HEDGE_STAGES } from '@/learn/hedging/stages';
import { SUBJECTS } from '@/learn/subjects';
import { TOPICS as SYLLABUS } from '@/learn/syllabus/topics';
import { VOL_STAGES } from '@/learn/volatility/stages';
import { BREAKDOWNS } from '@/research/papers';

import { DAILY_GAMES } from './daily';
import { GAMES } from './games';
import { ROLE_TRACKS } from './role-tracks';

export interface SearchHit {
  readonly kind:
    'Game' | 'Puzzle' | 'Lesson' | 'Code' | 'Daily' | 'Paper' | 'Track' | 'Journey' | 'Subject';
  readonly title: string;
  readonly detail: string;
  readonly to: string;
}

function index(): readonly (SearchHit & { readonly text: string })[] {
  const topic = (id: string) => TOPICS.find((t) => t.id === id)?.label ?? id;
  return [
    ...GAMES.filter((g) => g.playable).map((g) => ({
      kind: 'Game' as const,
      title: g.name,
      detail: g.skills.join(' · '),
      to: `/play/${g.id}`,
      text: [g.name, g.playCard?.name ?? '', g.tagline, ...g.skills].join(' '),
    })),
    ...DAILY_GAMES.map((d) => ({
      kind: 'Daily' as const,
      title: d.name,
      detail: d.minutes,
      to: d.path,
      text: `${d.name} daily puzzle`,
    })),
    ...PUZZLES.map((p) => ({
      kind: 'Puzzle' as const,
      title: p.title,
      detail: topic(p.topic),
      to: `/desk/puzzles/${p.id}`,
      text: `${p.title} ${p.topic} ${topic(p.topic)} puzzle`,
    })),
    ...LESSONS.map((l) => ({
      kind: 'Lesson' as const,
      title: l.title,
      detail: 'Lesson',
      to: `/desk/learn/${l.id}`,
      text: `${l.title} lesson`,
    })),
    ...CODE_PROBLEMS.map((c) => ({
      kind: 'Code' as const,
      title: c.title,
      detail: 'Code',
      to: `/desk/code/${c.id}`,
      text: `${c.title} code python javascript`,
    })),
    ...BREAKDOWNS.map((p) => ({
      kind: 'Paper' as const,
      title: p.title,
      detail: p.authors,
      to: `/prep/research/${p.id}`,
      text: `${p.title} ${p.authors} paper research`,
    })),
    ...STAGES.map((s) => ({
      kind: 'Journey' as const,
      title: s.name,
      detail: 'Coin flip to option price',
      to: optionLink(s.id),
      text: `${s.name} ${s.title} journey option pricing`,
    })),
    ...JOURNEYS.flatMap((j) =>
      (j.outline?.stages ?? []).map(([id, name, title]) => ({
        kind: 'Journey' as const,
        title: name,
        detail: j.name,
        to: stageLink(j.id, id),
        text: `${name} ${title} ${j.name} journey`,
      })),
    ),
    ...SUBJECTS.filter((s) => s.live).map((s) => ({
      kind: 'Subject' as const,
      title: s.name,
      detail: s.ask,
      to: `/learn/${s.id}`,
      text: `${s.name} ${s.blurb} subject quiz`,
    })),
    ...[
      { id: 'hedging', name: 'Hedging', stages: HEDGE_STAGES },
      { id: 'volatility', name: 'Volatility', stages: VOL_STAGES },
    ].flatMap(({ id, name, stages }) =>
      stages.map((s) => ({
        kind: 'Subject' as const,
        title: s.name,
        detail: name,
        to: `/learn/${id}?stage=${s.id}`,
        text: `${s.name} ${s.title} ${name}`,
      })),
    ),
    ...OUTLINE.map(([id, title]) => ({
      kind: 'Subject' as const,
      title,
      detail: 'Black–Scholes',
      to: `/learn/black-scholes/${id}`,
      text: `${title} Black–Scholes Black Scholes derivation pricing`,
    })),
    ...SYLLABUS.flatMap((t) =>
      t.to
        ? [
            {
              kind: 'Subject' as const,
              title: t.name,
              detail: `Syllabus ${t.n}`,
              to: t.to,
              text: `${t.name} ${t.part.name} syllabus`,
            },
          ]
        : [],
    ),
    ...ROLE_TRACKS.map((t) => ({
      kind: 'Track' as const,
      title: t.name,
      detail: 'Role track',
      to: `/prep/tracks/${t.id}`,
      text: `${t.name} role track ${t.skills.join(' ')}`,
    })),
  ];
}

let cached: ReturnType<typeof index> | null = null;

/** Every word of the query must appear (case-insensitive). Games first, then the rest. */
export function search(q: string, limit = 8): readonly SearchHit[] {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  cached ??= index();
  return cached
    .filter((h) => {
      const t = h.text.toLowerCase();
      return words.every((w) => t.includes(w));
    })
    .slice(0, limit)
    .map(({ kind, title, detail, to }) => ({ kind, title, detail, to }));
}
