/** Desk: the quant prep hub. Four doors (Puzzles, Learn, Wire, Code) and one "next up" card. */
import { ArrowRight, BookOpen, Code2, Newspaper, Puzzle as PuzzleIcon } from 'lucide-react';
import { motion } from 'motion/react';
import { Link } from 'react-router';

import { SpotlightCard } from '@/components/fx/spotlight-card';
import { CODE_PROBLEMS } from '@/desk/code-problems';
import { LESSONS } from '@/desk/lessons';
import { PUZZLES } from '@/desk/puzzles';
import { useDesk } from '@/desk/store';
import { WIRE } from '@/desk/wire';

import { Display, LevelDots } from './desk-ui';

export function DeskHome() {
  const { desk } = useDesk();
  const solved = PUZZLES.filter(
    (p) => desk.puzzles[p.id] === 'solved' || desk.puzzles[p.id] === 'hinted',
  ).length;
  const doors = [
    {
      to: '/desk/puzzles',
      icon: PuzzleIcon,
      name: 'Puzzles',
      stat: `${solved}/${PUZZLES.length}`,
    },
    {
      to: '/desk/learn',
      icon: BookOpen,
      name: 'Learn',
      stat: `${Object.keys(desk.lessons).length}/${LESSONS.length}`,
    },
    { to: '/desk/wire', icon: Newspaper, name: 'Wire', stat: `${WIRE.length} new` },
    {
      to: '/desk/code',
      icon: Code2,
      name: 'Code',
      stat: `${Object.keys(desk.code).length}/${CODE_PROBLEMS.length}`,
    },
  ];
  const next = PUZZLES.find((p) => !desk.puzzles[p.id]);
  return (
    <div className="pt-6 sm:pt-10">
      <Display>Desk</Display>
      <p className="mt-1 text-sm text-muted">Interview prep, one idea at a time.</p>

      <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {doors.map((d, i) => (
          <motion.div
            key={d.to}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.04 * i, duration: 0.3 }}
          >
            <SpotlightCard>
              <Link
                to={d.to}
                className="flex h-28 flex-col justify-between p-4 active:scale-[0.98]"
                aria-label={`${d.name}, ${d.stat}`}
              >
                <d.icon className="h-5 w-5 text-accent" aria-hidden />
                <div className="flex items-end justify-between gap-2">
                  <span className="font-display text-lg font-semibold">{d.name}</span>
                  <span className="num text-xs text-muted">{d.stat}</span>
                </div>
              </Link>
            </SpotlightCard>
          </motion.div>
        ))}
      </div>

      {next && (
        <Link
          to={`/desk/puzzles/${next.id}`}
          className="group mt-6 flex items-center gap-4 rounded-2xl border border-accent/25 bg-accent/[0.06] p-4 transition-colors hover:border-accent/50"
        >
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="num text-[11px] tracking-[0.18em] text-accent uppercase">
                Next up
              </span>
              <LevelDots level={next.level} />
            </div>
            <p className="mt-1 font-semibold">{next.title}</p>
            <p className="mt-0.5 line-clamp-1 text-sm text-muted">{next.prompt}</p>
          </div>
          <ArrowRight className="h-5 w-5 shrink-0 text-accent transition-transform group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  );
}
