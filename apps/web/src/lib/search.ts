/** Dashboard search over games, Desk puzzles, lessons, code problems and the daily set. */
import { CODE_PROBLEMS } from '@/desk/code-problems';
import { LESSONS } from '@/desk/lessons';
import { PUZZLES, TOPICS } from '@/desk/puzzles';

import { DAILY_GAMES } from './daily';
import { GAMES } from './games';

export interface SearchHit {
  readonly kind: 'Game' | 'Puzzle' | 'Lesson' | 'Code' | 'Daily';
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
