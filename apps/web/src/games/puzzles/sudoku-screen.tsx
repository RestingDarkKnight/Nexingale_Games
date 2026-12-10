import { puzzles, Rng } from '@trading-arena/engine';
import { Delete, Undo2 } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

import { Button } from '@/components/ui/button';
import { dailyGame } from '@/lib/daily';
import { cn } from '@/lib/utils';

import { PuzzleShell, SolvedCard, Timer } from './puzzle-shell';
import { useDailyPuzzle } from './use-daily-puzzle';

const GAME = dailyGame('sudoku');
const N = puzzles.SUDOKU_SIZE;

export function SudokuScreen({ seed }: { seed?: string }) {
  const d = useDailyPuzzle('sudoku', seed ? { seed } : {});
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
        <SudokuBoard
          key={d.run.key}
          seed={d.run.seed}
          onSolved={d.finish}
          onPractice={d.practice}
          number={d.number}
          practice={d.run.practice}
        />
      )}
    </PuzzleShell>
  );
}

function SudokuBoard({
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
  const p = useMemo(() => puzzles.generateSudoku(new Rng(seed, 'sudoku')), [seed]);
  const [grid, setGrid] = useState<number[]>(() => [...p.givens]);
  const [history, setHistory] = useState<number[][]>([]);
  const [sel, setSel] = useState<number>(() => p.givens.findIndex((g) => g === 0));
  const [slips, setSlips] = useState(0);
  const clockRef = useRef(Date.now);
  const [start] = useState(() => Date.now());
  const [solvedAt, setSolvedAt] = useState<number | null>(null);
  const bad = puzzles.sudokuConflicts(grid);

  const put = (v: number) => {
    if (solvedAt !== null || sel < 0 || p.givens[sel] !== 0 || grid[sel] === v) return;
    const next = [...grid];
    next[sel] = v;
    if (v !== 0 && puzzles.sudokuConflicts(next).has(sel)) setSlips((s) => s + 1);
    setHistory((h) => [...h, grid]);
    setGrid(next);
    if (next.every((x) => x !== 0) && puzzles.isSudokuSolved(next)) {
      const t = clockRef.current();
      setSolvedAt(t);
      onSolved(t - start, slips);
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (/^[1-6]$/.test(e.key)) put(Number(e.key));
      else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') put(0);
      else if (e.key.startsWith('Arrow')) {
        const dr = e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0;
        const dc = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0;
        const r = (Math.floor(sel / N) + dr + N) % N;
        const c = ((sel % N) + dc + N) % N;
        setSel(r * N + c);
        e.preventDefault();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
    };
  });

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

  const sr = Math.floor(sel / N);
  const sc = sel % N;
  const sb = (i: number) =>
    Math.floor(Math.floor(i / N) / puzzles.BOX_ROWS) * 2 + Math.floor((i % N) / puzzles.BOX_COLS);
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <Timer start={start} stop={null} />
        <Button
          variant="ghost"
          size="sm"
          aria-label="Undo"
          disabled={history.length === 0}
          onClick={() => {
            const prev = history.at(-1);
            if (!prev) return;
            setGrid(prev);
            setHistory((h) => h.slice(0, -1));
          }}
        >
          <Undo2 className="h-4 w-4" />
        </Button>
      </div>
      <div
        role="grid"
        aria-label="Sudoku"
        className="grid grid-cols-6 overflow-hidden rounded-xl border-2 border-line-strong"
      >
        {grid.map((v, i) => {
          const r = Math.floor(i / N);
          const c = i % N;
          const given = p.givens[i] !== 0;
          const related = r === sr || c === sc || sb(i) === sb(sel);
          return (
            <button
              key={i}
              type="button"
              role="gridcell"
              aria-label={`Row ${r + 1} column ${c + 1}${v ? `, ${v}` : ', empty'}`}
              aria-selected={i === sel}
              onClick={() => {
                setSel(i);
              }}
              className={cn(
                'num aspect-square text-2xl transition-colors',
                c % 3 === 2 && c < N - 1 && 'border-r-2 border-r-line-strong',
                c % 3 !== 2 && 'border-r border-r-line',
                r % 2 === 1 && r < N - 1 && 'border-b-2 border-b-line-strong',
                r % 2 === 0 && 'border-b border-b-line',
                i === sel ? 'bg-accent/25' : related ? 'bg-white/[0.05]' : 'bg-transparent',
                v !== 0 && v === grid[sel] && i !== sel && 'bg-accent/10',
                given ? 'font-semibold text-fg' : 'text-accent',
                bad.has(i) && !given && 'text-ask',
              )}
            >
              {v || ''}
            </button>
          );
        })}
      </div>
      <div className="mt-4 grid grid-cols-7 gap-1.5">
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <Button
            key={n}
            size="lg"
            className="num px-0 text-xl"
            onClick={() => {
              put(n);
            }}
          >
            {n}
          </Button>
        ))}
        <Button
          size="lg"
          className="px-0"
          aria-label="Erase"
          onClick={() => {
            put(0);
          }}
        >
          <Delete className="h-5 w-5" />
        </Button>
      </div>
    </div>
  );
}
