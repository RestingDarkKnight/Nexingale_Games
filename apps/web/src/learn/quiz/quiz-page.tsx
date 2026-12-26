/** /learn/<subject>/quiz: the ladder, one rung at a time, and missed questions when they return. */
import { ArrowLeft, Check, Lock, RotateCcw, Timer } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { parseAnswer } from '@/desk/answer';
import { seeded } from '@/journeys/maths';
import { useProgress } from '@/lib/progress';
import { cn } from '@/lib/utils';

import { SourceTags } from '../source-tags';
import type { SubjectId } from '../sources';
import { subjectOf } from '../subjects';
import { PARTS } from '../syllabus/topics';
import { LADDERS, QUESTIONS } from './ladders';
import { PASS, answer, cleared, dueNow, finishRung, pointsFor, unlocked, useQuiz } from './store';
import type { Choice, LadderId, Numeric, Question } from './types';

const newSeed = () => Math.floor(Math.random() * 1e9);
const isLadder = (id: string | undefined): id is LadderId => id !== undefined && id in LADDERS;
/** A subject explains itself in a story with stages; a syllabus part has a page for each section. */
const partOf = (id: LadderId) => PARTS.find((p) => p.id === id);
const isStory = (id: LadderId) => id === 'hedging' || id === 'volatility';
const linkTo = (id: LadderId, stage: string) =>
  !isStory(id) ? `/learn/${id}/${stage}` : `/learn/${id}?stage=${stage}`;

/** Reads "₹300", "−5", "1.5%" or "1/4". A percent sign is dropped where the question asks for percent. */
export function isCorrect(raw: string, q: Numeric): boolean {
  const text = raw.replace(/[−–]/g, '-').trim();
  const v = parseAnswer(q.unit === 'in %' ? text.replace(/%$/, '') : text);
  return Number.isFinite(v) && Math.abs(v - q.answer) <= q.within + 1e-9;
}

export function QuizPage() {
  const { subject } = useParams();
  if (!isLadder(subject)) return <Navigate to="/learn" replace />;
  return <Ladder key={subject} id={subject} />;
}

interface Round {
  readonly name: string;
  /** Missing for a review round. */
  readonly rung?: number;
  readonly questions: readonly Question[];
  readonly seconds?: number;
  readonly seed: number;
}

function Ladder({ id }: { id: LadderId }) {
  const { quiz } = useQuiz();
  const [round, setRound] = useState<Round | null>(null);
  const rungs = LADDERS[id];
  const name = partOf(id)?.name ?? subjectOf(id as SubjectId)?.name;
  const due = dueNow(quiz, new Date()).flatMap((q) => {
    const found = QUESTIONS.get(q)?.q;
    return found && rungs.some((r) => r.questions.includes(found)) ? [found] : [];
  });
  if (round)
    return (
      <Play
        key={round.seed}
        id={id}
        round={round}
        onDone={() => {
          setRound(null);
        }}
        onAgain={() => {
          setRound({ ...round, seed: newSeed() });
        }}
      />
    );
  const open = (rung: number) => {
    const r = rungs[rung];
    if (r)
      setRound({
        name: r.name,
        rung,
        questions: r.questions,
        seed: newSeed(),
        ...(r.seconds ? { seconds: r.seconds } : {}),
      });
  };
  return (
    <div className="mx-auto max-w-3xl pt-8 sm:pt-12">
      <Link
        to={`/learn/${id}`}
        className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden /> {name}
      </Link>
      <h1 className="display mt-5 text-5xl sm:text-6xl">Climb the ladder</h1>
      <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-muted">
        Five questions a rung. Four right opens the next one. A hint halves the points.
      </p>
      {due.length > 0 && (
        <button
          type="button"
          onClick={() => {
            setRound({ name: 'Second chance', questions: due, seed: newSeed() });
          }}
          className="mt-8 flex w-full items-center gap-4 rounded-2xl border border-accent/40 bg-accent/5 px-5 py-4 text-left hover:border-accent"
        >
          <RotateCcw className="h-5 w-5 shrink-0 text-accent" aria-hidden />
          <span className="flex-1">
            <span className="block font-medium">Second chance</span>
            <span className="block text-sm text-muted">
              {due.length} missed {due.length === 1 ? 'question is' : 'questions are'} back.
            </span>
          </span>
        </button>
      )}
      <ol className="mt-8 divide-y divide-line border-y border-line">
        {rungs.map((r, i) => {
          const best = quiz.best[id]?.[i] ?? 0;
          const free = unlocked(quiz, id, i);
          const passed = best >= PASS;
          return (
            <li key={r.name}>
              <button
                type="button"
                disabled={!free}
                onClick={() => {
                  open(i);
                }}
                className="group flex w-full items-center gap-5 py-5 text-left disabled:opacity-50"
              >
                <span
                  className={cn(
                    'num grid h-11 w-11 shrink-0 place-items-center rounded-full border text-sm',
                    passed
                      ? 'border-accent bg-accent text-on-accent'
                      : 'border-line-strong group-enabled:group-hover:border-accent',
                  )}
                >
                  {passed ? (
                    <Check className="h-4 w-4" aria-label="Cleared" />
                  ) : free ? (
                    i + 1
                  ) : (
                    <Lock className="h-4 w-4" aria-label="Locked" />
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="display block text-2xl">{r.name}</span>
                  <span className="block text-sm text-muted">{r.blurb}</span>
                </span>
                <span className="num shrink-0 text-right text-xs text-muted">
                  <span className="block">{r.points} pts each</span>
                  {best > 0 && <span className="block text-fg">Best {best}/5</span>}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      {cleared(quiz, id) === rungs.length && (
        <p className="mt-6 text-[15px]">
          Ladder cleared.
          {isStory(id) && (
            <>
              {' '}
              The badge is in your{' '}
              <Link to="/" className="text-accent hover:underline">
                achievements
              </Link>
              .
            </>
          )}
        </p>
      )}
    </div>
  );
}

interface Mark {
  readonly right: boolean;
  readonly hinted: boolean;
}

function Play({
  id,
  round,
  onDone,
  onAgain,
}: {
  id: LadderId;
  round: Round;
  onDone: () => void;
  onAgain: () => void;
}) {
  const { quiz, update } = useQuiz();
  const { record } = useProgress();
  const [marks, setMarks] = useState<readonly Mark[]>([]);
  const [at, setAt] = useState(0);
  const [points, setPoints] = useState(0);
  const [over, setOver] = useState(false);
  const [late, setLate] = useState(false);
  const [left, setLeft] = useState(round.seconds ?? 0);
  const total = round.questions.length;
  const q = round.questions[at];
  const right = marks.filter((m) => m.right).length;

  const finish = (all: readonly Mark[], earned: number) => {
    const n = all.filter((m) => m.right).length;
    setOver(true);
    const now = new Date();
    let best = cleared(quiz, id);
    if (round.rung !== undefined) {
      const rung = round.rung;
      best = cleared(finishRung(quiz, id, rung, n), id);
      update((s) => finishRung(s, id, rung, n));
    }
    record({ gameId: `quiz_${id}`, score: best, quality: n / total, at: now, xp: earned });
  };
  const timeUp = useRef<() => void>(() => undefined);
  useEffect(() => {
    timeUp.current = () => {
      setLate(true);
      finish(marks, points);
    };
  });
  const timed = Boolean(round.seconds) && !over;
  useEffect(() => {
    if (!timed) return;
    const end = Date.now() + (round.seconds ?? 0) * 1000;
    const t = setInterval(() => {
      const s = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setLeft(s);
      if (s === 0) {
        clearInterval(t);
        timeUp.current();
      }
    }, 250);
    return () => {
      clearInterval(t);
    };
  }, [timed, round.seconds]);

  const mark = (m: Mark) => {
    if (!q) return;
    if (m.right) {
      const worth = QUESTIONS.get(q.id)?.points ?? 0;
      setPoints((p) => p + pointsFor(quiz, q.id, worth, m.hinted));
    }
    update((s) => answer(s, q.id, m.right, new Date()));
    setMarks((all) => [...all, m]);
  };

  if (over || !q)
    return (
      <div className="mx-auto max-w-2xl pt-10 sm:pt-16" aria-live="polite">
        <p className="text-sm text-muted">{late ? 'Time is up' : round.name}</p>
        <h1 className="display mt-2 text-6xl">
          {right} of {total}
        </h1>
        <p className="mt-4 text-[15px]">
          {round.rung === undefined
            ? 'What you got right comes back less often. The rest returns tomorrow.'
            : right >= PASS
              ? round.rung === LADDERS[id].length - 1
                ? 'That is the whole ladder.'
                : 'The next rung is open.'
              : `You need ${PASS} to pass. Missed questions return tomorrow.`}
        </p>
        <p className="num mt-2 text-sm text-accent">+{points} points</p>
        <ul className="mt-8 divide-y divide-line border-y border-line text-sm">
          {round.questions.map((x, i) => (
            <li key={x.id} className="flex items-start gap-3 py-3">
              <span className={cn('num w-14 shrink-0', marks[i]?.right ? 'text-bid' : 'text-ask')}>
                {marks[i] ? (marks[i].right ? 'Right' : 'Missed') : 'Not yet'}
              </span>
              <span className="min-w-0 flex-1">{x.ask}</span>
              <Link to={linkTo(id, x.stage)} className="shrink-0 text-accent hover:underline">
                See it
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-8 flex gap-3">
          <Button variant="primary" size="lg" onClick={onDone}>
            Back to ladder
          </Button>
          {round.rung !== undefined && (
            <Button size="lg" onClick={onAgain}>
              Try again
            </Button>
          )}
        </div>
      </div>
    );

  return (
    <div className="mx-auto max-w-2xl pt-8 sm:pt-12">
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={onDone}
          className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden /> Leave
        </button>
        <span className="ml-auto text-sm text-muted">{round.name}</span>
        {timed && (
          <span
            className={cn('num inline-flex items-center gap-1.5 text-sm', left < 30 && 'text-ask')}
          >
            <Timer className="h-4 w-4" aria-hidden />
            {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}
          </span>
        )}
      </div>
      <div className="mt-4 flex gap-1.5" role="img" aria-label={`Question ${at + 1} of ${total}`}>
        {round.questions.map((x, i) => (
          <span
            key={x.id}
            className={cn(
              'h-1.5 flex-1 rounded-full',
              marks[i]
                ? marks[i].right
                  ? 'bg-bid'
                  : 'bg-ask'
                : i === at
                  ? 'bg-accent'
                  : 'bg-line',
            )}
          />
        ))}
      </div>
      <Ask
        key={q.id}
        q={q}
        id={id}
        seed={round.seed}
        marked={marks[at]}
        onMark={mark}
        last={at === total - 1}
        onNext={() => {
          if (at === total - 1) finish(marks, points);
          else setAt(at + 1);
        }}
      />
    </div>
  );
}

function Ask({
  q,
  id,
  seed,
  marked,
  onMark,
  onNext,
  last,
}: {
  q: Question;
  id: LadderId;
  seed: number;
  marked: Mark | undefined;
  onMark: (m: Mark) => void;
  onNext: () => void;
  last: boolean;
}) {
  const [hinted, setHinted] = useState(false);
  const next = useRef<HTMLButtonElement>(null);
  const done = marked !== undefined;
  useEffect(() => {
    if (done) next.current?.focus({ preventScroll: true });
  }, [done]);
  const mark = (right: boolean) => {
    onMark({ right, hinted });
  };
  return (
    <section className="mt-8">
      <h1 className="text-xl leading-snug font-medium sm:text-2xl">{q.ask}</h1>
      {q.kind === 'choice' ? (
        <Choices q={q} seed={seed} done={done} onMark={mark} />
      ) : (
        <NumberBox q={q} done={done} onMark={mark} />
      )}
      {!done && (
        <div className="mt-4 text-sm">
          {hinted ? (
            <p className="text-muted">{q.hint}</p>
          ) : (
            <button
              type="button"
              onClick={() => {
                setHinted(true);
              }}
              className="text-accent hover:underline"
            >
              Hint (half points)
            </button>
          )}
        </div>
      )}
      <div aria-live="polite">
        {marked && (
          <div className="mt-6 rounded-2xl bg-well p-5">
            <p className={cn('font-medium', marked.right ? 'text-bid' : 'text-ask')}>
              {marked.right ? 'Right.' : 'Not this time.'}{' '}
              {q.kind === 'number' && <span className="num text-fg">{q.shown}</span>}
            </p>
            <p className="mt-1.5 text-[15px] leading-relaxed">{q.why}</p>
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
              <SourceTags refs={[q.source]} />
              <Link to={linkTo(id, q.stage)} className="text-sm text-accent hover:underline">
                {!isStory(id) ? 'Read the section' : 'See it in the story'}
              </Link>
            </div>
          </div>
        )}
      </div>
      {done && (
        <button
          ref={next}
          type="button"
          onClick={onNext}
          className="mt-6 h-12 rounded-xl bg-accent px-6 font-medium text-on-accent hover:brightness-110"
        >
          {last ? 'Finish' : 'Next'}
        </button>
      )}
    </section>
  );
}

function Choices({
  q,
  seed,
  done,
  onMark,
}: {
  q: Choice;
  seed: number;
  done: boolean;
  onMark: (right: boolean) => void;
}) {
  const [picked, setPicked] = useState<string | null>(null);
  const order = useMemo(() => {
    const u = seeded(seed + q.id.length * 7919 + q.id.charCodeAt(2));
    return q.options
      .map((text, i) => ({ text, right: i === 0, at: u() }))
      .sort((a, b) => a.at - b.at);
  }, [q, seed]);
  return (
    <ul className="mt-6 space-y-2.5">
      {order.map((o) => (
        <li key={o.text}>
          <button
            type="button"
            disabled={done}
            onClick={() => {
              setPicked(o.text);
              onMark(o.right);
            }}
            className={cn(
              'w-full rounded-xl border bg-card px-5 py-3.5 text-left text-[15px] transition-colors',
              !done && 'border-line hover:border-accent',
              done && o.right && 'border-bid bg-bid/10',
              done && !o.right && picked === o.text && 'border-ask bg-ask/10',
              done && !o.right && picked !== o.text && 'border-line opacity-60',
            )}
          >
            {o.text}
          </button>
        </li>
      ))}
    </ul>
  );
}

function NumberBox({
  q,
  done,
  onMark,
}: {
  q: Numeric;
  done: boolean;
  onMark: (right: boolean) => void;
}) {
  const [text, setText] = useState('');
  return (
    <form
      className="mt-6"
      onSubmit={(e) => {
        e.preventDefault();
        if (!done && text.trim()) onMark(isCorrect(text, q));
      }}
    >
      <label className="block text-sm text-muted" htmlFor={`a-${q.id}`}>
        Your answer, {q.unit}
      </label>
      <div className="mt-2 flex gap-2">
        <Input
          id={`a-${q.id}`}
          value={text}
          disabled={done}
          onChange={(e) => {
            setText(e.target.value);
          }}
        />
        <Button type="submit" variant="primary" size="lg" disabled={done || !text.trim()}>
          Check
        </Button>
      </div>
    </form>
  );
}
