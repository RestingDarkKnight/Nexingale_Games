import { puzzles, Rng } from '@trading-arena/engine';
import { Crown, Undo2, X } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';

import { Button } from '@/components/ui/button';
import { dailyGame } from '@/lib/daily';
import { cn } from '@/lib/utils';

import { PuzzleShell, SolvedCard, Timer } from './puzzle-shell';
import { useDailyPuzzle } from './use-daily-puzzle';

const GAME = dailyGame('crowns');
/** Region fills: evenly spaced hues, soft enough for both light and dark themes. */
const HUES = [25, 75, 140, 195, 250, 300, 345, 110, 220];
const fill = (r: number) => `oklch(0.72 0.11 ${HUES[r % HUES.length] ?? 0} / 0.55)`;

/** 0 = empty, 1 = marked ✕, 2 = crown. */
type Mark = 0 | 1 | 2;

export function CrownsScreen({ seed }: { seed?: string }) {
  const d = useDailyPuzzle('crowns', seed ? { seed } : {});
  const done = d.run.practice ? null : d.solvedToday;
  return (
    <PuzzleShell game={GAME} number={d.number} practice={d.run.practice}>
      {done ? (
        <SolvedCard
          game={GAME}
          number={d.number}
          ms={done.ms}
          slips={done.slips}
          practice={false}
          onPractice={d.practice}
        />
      ) : (
        <CrownsBoard
          key={d.run.key}
          seed={d.run.seed}
          number={d.number}
          practice={d.run.practice}
          onSolved={d.finish}
          onPractice={d.practice}
        />
      )}
    </PuzzleShell>
  );
}

function CrownsBoard({
  seed,
  number,
  practice,
  onSolved,
  onPractice,
}: {
  seed: string;
  number: number;
  practice: boolean;
  onSolved: (ms: number, slips: number) => void;
  onPractice: () => void;
}) {
  const p = useMemo(() => puzzles.generateCrowns(new Rng(seed, 'crowns')), [seed]);
  const n = p.n;
  const [marks, setMarks] = useState<Mark[]>(() => new Array<Mark>(n * n).fill(0));
  const [history, setHistory] = useState<Mark[][]>([]);
  const [slips, setSlips] = useState(0);
  const clockRef = useRef(Date.now);
  const [start] = useState(() => Date.now());
  const [solvedAt, setSolvedAt] = useState<number | null>(null);
  const crowns = marks.flatMap((m, i) => (m === 2 ? [i] : []));
  const bad = puzzles.crownConflicts(n, p.regions, crowns);

  const tap = (i: number) => {
    if (solvedAt !== null) return;
    const next = [...marks];
    next[i] = (((marks[i] ?? 0) + 1) % 3) as Mark;
    setHistory((h) => [...h, marks]);
    setMarks(next);
    const nextCrowns = next.flatMap((m, k) => (m === 2 ? [k] : []));
    let s = slips;
    if (next[i] === 2 && puzzles.crownConflicts(n, p.regions, nextCrowns).has(i)) {
      s += 1;
      setSlips(s);
    }
    if (puzzles.isCrownsSolved(n, p.regions, nextCrowns)) {
      const t = clockRef.current();
      setSolvedAt(t);
      onSolved(t - start, s);
    }
  };

  if (solvedAt !== null) {
    return (
      <SolvedCard
        game={GAME}
        number={number}
        ms={solvedAt - start}
        slips={slips}
        practice={practice}
        onPractice={onPractice}
      />
    );
  }

  const edge = (i: number, j: number | null) => j === null || p.regions[i] !== p.regions[j];
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <Timer start={start} stop={null} />
        <span className="num text-sm text-muted" aria-label="Crowns placed">
          {crowns.length}/{n} <Crown className="inline h-3.5 w-3.5" />
        </span>
        <Button
          variant="ghost"
          size="sm"
          aria-label="Undo"
          disabled={history.length === 0}
          onClick={() => {
            const prev = history.at(-1);
            if (!prev) return;
            setMarks(prev);
            setHistory((h) => h.slice(0, -1));
          }}
        >
          <Undo2 className="h-4 w-4" />
        </Button>
      </div>
      <div
        role="grid"
        aria-label="Crowns"
        className="grid overflow-hidden rounded-xl border-2 border-fg/70"
        style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}
      >
        {marks.map((m, i) => {
          const r = Math.floor(i / n);
          const c = i % n;
          return (
            <button
              key={i}
              type="button"
              role="gridcell"
              aria-label={`Row ${r + 1} column ${c + 1}${m === 2 ? ', crown' : m === 1 ? ', marked' : ''}`}
              onClick={() => {
                tap(i);
              }}
              className="grid aspect-square place-items-center transition-transform active:scale-95"
              style={{
                background: fill(p.regions[i] ?? 0),
                borderRight:
                  c < n - 1
                    ? `${edge(i, i + 1) ? 2 : 0.5}px solid rgb(0 0 0 / ${edge(i, i + 1) ? 0.7 : 0.2})`
                    : undefined,
                borderBottom:
                  r < n - 1
                    ? `${edge(i, i + n) ? 2 : 0.5}px solid rgb(0 0 0 / ${edge(i, i + n) ? 0.7 : 0.2})`
                    : undefined,
              }}
            >
              {m === 2 ? (
                <Crown
                  className={cn('h-6 w-6 drop-shadow', bad.has(i) ? 'text-ask' : 'text-print')}
                  fill="currentColor"
                />
              ) : m === 1 ? (
                <X className="h-3.5 w-3.5 text-print/60" />
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}
