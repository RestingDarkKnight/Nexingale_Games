/** Puzzles: a filterable list, and one puzzle per screen with check, hint and worked answer. */
import { Check, ChevronRight, Eye, Lightbulb } from 'lucide-react';
import { AnimatePresence, motion, useAnimationControls } from 'motion/react';
import { useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router';

import { Button, buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { isRight } from '@/desk/answer';
import {
  PUZZLES,
  RUNGS,
  TOPICS,
  puzzleById,
  puzzlePoints,
  type Puzzle,
  type Topic,
} from '@/desk/puzzles';
import { markPuzzle, useDesk, type Mark } from '@/desk/store';
import { useProgress, xpFor } from '@/lib/progress';
import { cn } from '@/lib/utils';

import { BackBar, Chip, Display } from './desk-ui';

export function PuzzlesPage() {
  const { desk } = useDesk();
  const [params] = useSearchParams();
  const fromUrl = params.get('topic');
  // ?topic= lets the games library open a filtered pack (e.g. Expected Value Challenges).
  const [topic, setTopic] = useState<Topic | 'all'>(() =>
    TOPICS.some((t) => t.id === fromUrl) ? (fromUrl as Topic) : 'all',
  );
  const list = topic === 'all' ? PUZZLES : PUZZLES.filter((p) => p.topic === topic);
  const points = PUZZLES.reduce((n, p) => n + puzzlePoints(p.level, desk.puzzles[p.id]), 0);
  return (
    <div>
      <BackBar to="/desk" label="Desk" />
      <div className="mt-2 flex items-end justify-between">
        <Display>Puzzles</Display>
        <span className="num text-sm text-muted" aria-label="Ladder points">
          <span className="text-lg font-semibold text-accent">{points}</span> pts
        </span>
      </div>
      <div
        className="[scrollbar-width:none] -mx-4 mt-4 flex gap-1.5 overflow-x-auto px-4"
        role="group"
        aria-label="Topic"
      >
        <Chip
          on={topic === 'all'}
          onClick={() => {
            setTopic('all');
          }}
        >
          All
        </Chip>
        {TOPICS.map((t) => (
          <Chip
            key={t.id}
            on={topic === t.id}
            onClick={() => {
              setTopic(t.id);
            }}
          >
            {t.label}
          </Chip>
        ))}
      </div>
      {RUNGS.map((r) => {
        const rung = list.filter((p) => p.level === r.level);
        if (rung.length === 0) return null;
        const done = rung.filter(
          (p) => desk.puzzles[p.id] === 'solved' || desk.puzzles[p.id] === 'hinted',
        ).length;
        return (
          <section key={r.level} aria-label={`Rung ${r.level}`} className="mt-5">
            <div className="num mb-2 flex items-center gap-2 text-[11px] tracking-[0.18em] text-muted uppercase">
              <span className="text-accent">Rung {r.level}</span>
              <span>{r.label}</span>
              <span className="ml-auto">
                {done}/{rung.length}
              </span>
            </div>
            <ul className="divide-y divide-line rounded-2xl border border-line bg-panel">
              {rung.map((p) => (
                <li key={p.id}>
                  <Link
                    to={`/desk/puzzles/${p.id}`}
                    className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-fg/[0.03]"
                  >
                    <MarkIcon mark={desk.puzzles[p.id]} />
                    <span className="min-w-0 flex-1 truncate font-medium">{p.title}</span>
                    <span className="num text-[11px] text-muted uppercase">
                      {TOPICS.find((t) => t.id === p.topic)?.label}
                    </span>
                    <span className="num text-xs whitespace-nowrap text-muted">
                      +{p.level * 10}
                    </span>
                    <ChevronRight className="h-4 w-4 text-muted" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

function MarkIcon({ mark }: { mark: Mark | undefined }) {
  if (mark === 'solved' || mark === 'hinted')
    return (
      <span
        className="grid h-5 w-5 place-items-center rounded-full bg-bid/20 text-bid"
        aria-label="Solved"
      >
        <Check className="h-3 w-3" />
      </span>
    );
  if (mark === 'revealed')
    return (
      <span
        className="grid h-5 w-5 place-items-center rounded-full bg-fg/8 text-muted"
        aria-label="Answer seen"
      >
        <Eye className="h-3 w-3" />
      </span>
    );
  return <span className="h-5 w-5 rounded-full border border-line-strong" aria-label="Not tried" />;
}

export function PuzzlePage() {
  const { id } = useParams();
  const p = puzzleById(id);
  if (!p) {
    return (
      <div>
        <BackBar to="/desk/puzzles" label="Puzzles" />
        <p className="pt-10 text-center text-muted">That puzzle is not here.</p>
      </div>
    );
  }
  return <PuzzleScreen key={p.id} puzzle={p} />;
}

function PuzzleScreen({ puzzle: p }: { puzzle: Puzzle }) {
  const { desk, update } = useDesk();
  const { record } = useProgress();
  const navigate = useNavigate();
  const shake = useAnimationControls();
  const [value, setValue] = useState('');
  const [hint, setHint] = useState(false);
  const [state, setState] = useState<'open' | 'wrong' | 'right' | 'revealed'>('open');
  const index = PUZZLES.indexOf(p);
  const next = PUZZLES[index + 1];
  const done = state === 'right' || state === 'revealed';

  const submit = (e: { preventDefault: () => void }) => {
    e.preventDefault();
    if (done || !value.trim()) return;
    if (isRight(value, p.answer, p.abs)) {
      setState('right');
      const fresh = !desk.puzzles[p.id];
      update((s) => markPuzzle(s, p.id, hint ? 'hinted' : 'solved'));
      // XP and a streak round for a first solve; replays and seen answers earn nothing.
      if (fresh) {
        const quality = hint ? 0.4 : 1;
        record({
          gameId: 'desk_puzzle',
          score: p.level,
          quality,
          at: new Date(),
          xp: xpFor(quality),
        });
      }
    } else {
      setState('wrong');
      void shake.start({ x: [0, -8, 8, -5, 5, 0], transition: { duration: 0.35 } });
    }
  };
  const reveal = () => {
    setState('revealed');
    update((s) => markPuzzle(s, p.id, 'revealed'));
  };

  return (
    <div className="mx-auto max-w-2xl">
      <BackBar
        to="/desk/puzzles"
        label={`Puzzle ${index + 1} / ${PUZZLES.length}`}
        right={<span className="num text-xs text-muted">{p.level * 10} pts</span>}
      />
      <h1 className="mt-4 font-display text-2xl font-semibold">{p.title}</h1>
      <p className="mt-3 text-lg leading-relaxed">{p.prompt}</p>

      <motion.form animate={shake} onSubmit={submit} className="mt-6 flex gap-2">
        <Input
          aria-label="Your answer"
          inputMode="text"
          placeholder={p.unit === '₹' ? '₹' : '1/4, 0.25 or 25%'}
          value={value}
          disabled={done}
          onChange={(e) => {
            setValue(e.target.value);
            if (state === 'wrong') setState('open');
          }}
          className={cn(state === 'wrong' && 'border-ask/60', state === 'right' && 'border-bid/60')}
        />
        <Button type="submit" variant="primary" size="lg" disabled={done || !value.trim()}>
          Check
        </Button>
      </motion.form>

      <div className="mt-3 flex min-h-8 items-center gap-2 text-sm">
        {state === 'wrong' && <span className="text-ask">Not yet.</span>}
        {!done && (
          <span className="ml-auto flex gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setHint(true);
              }}
              disabled={hint}
            >
              <Lightbulb className="h-4 w-4" /> Hint · ½ pts
            </Button>
            <Button variant="ghost" size="sm" onClick={reveal}>
              <Eye className="h-4 w-4" /> Answer
            </Button>
          </span>
        )}
      </div>

      <AnimatePresence>
        {hint && !done && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-xl border border-line bg-panel px-4 py-3 text-sm text-muted"
          >
            {p.hint}
          </motion.p>
        )}
      </AnimatePresence>

      {done && (
        <motion.section
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          aria-label="Solution"
          className={cn(
            'mt-2 rounded-2xl border p-4',
            state === 'right' ? 'border-bid/30 bg-bid/[0.06]' : 'border-line bg-panel',
          )}
        >
          <div className="flex items-baseline justify-between gap-3">
            <span className={cn('font-semibold', state === 'right' ? 'text-bid' : 'text-fg')}>
              {state === 'right'
                ? `Right. +${puzzlePoints(p.level, hint ? 'hinted' : 'solved')} pts`
                : 'Answer'}
            </span>
            <span className="num text-lg font-semibold">{p.shown}</span>
          </div>
          <ol className="mt-3 space-y-1.5 text-sm">
            {p.solution.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
          {p.seenIn && (
            <p className="mt-3 text-[11px] text-muted">Classic theme · also in {p.seenIn}</p>
          )}
        </motion.section>
      )}

      {done && (
        <div className="mt-5 flex gap-2">
          {next ? (
            <Button
              variant="primary"
              size="lg"
              className="flex-1"
              onClick={() => void navigate(`/desk/puzzles/${next.id}`)}
            >
              Next puzzle
            </Button>
          ) : (
            <Link
              to="/desk"
              className={cn(buttonVariants({ variant: 'primary', size: 'lg' }), 'flex-1')}
            >
              Back to Desk
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
