/** Learn: short card lessons. One idea per card, a check at the end, then a game to play. */
import { ArrowRight, Check, ChevronRight } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { Link, useParams } from 'react-router';

import { Button, buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { LESSON_GROUPS, LESSONS, lessonAnswerRight, lessonById, type Lesson } from '@/desk/lessons';
import { useDesk } from '@/desk/store';
import { useProgress } from '@/lib/progress';
import { cn } from '@/lib/utils';

import { BackBar, Display } from './desk-ui';

export function LearnPage() {
  const { desk } = useDesk();
  return (
    <div>
      <BackBar to="/desk" label="Desk" />
      <Display className="mt-2">Learn</Display>
      {LESSON_GROUPS.map((group) => (
        <section key={group} className="mt-6" aria-label={group}>
          <h2 className="text-lg font-semibold">{group}</h2>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {LESSONS.filter((l) => l.group === group).map((l) => (
              <li key={l.id}>
                <Link
                  to={`/desk/learn/${l.id}`}
                  className="flex items-center gap-4 rounded-2xl border border-line bg-panel p-4 transition-colors hover:border-line-strong"
                >
                  <span className="num grid h-10 w-10 place-items-center rounded-xl border border-line text-sm text-muted">
                    {desk.lessons[l.id] ? (
                      <Check className="h-4 w-4 text-bid" aria-label="Done" />
                    ) : (
                      LESSONS.indexOf(l) + 1
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">{l.title}</span>
                    <span className="num text-xs text-muted">
                      {l.cards.length} cards · {l.minutes} min
                    </span>
                  </span>
                  <ChevronRight className="h-4 w-4 text-muted" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

export function LessonPage() {
  const { id } = useParams();
  const lesson = lessonById(id);
  if (!lesson) {
    return (
      <div>
        <BackBar to="/desk/learn" label="Learn" />
        <p className="pt-10 text-center text-muted">That lesson is not here.</p>
      </div>
    );
  }
  return <LessonScreen key={lesson.id} lesson={lesson} />;
}

function LessonScreen({ lesson }: { lesson: Lesson }) {
  const { desk, update } = useDesk();
  const { record } = useProgress();
  const [step, setStep] = useState(0);
  const [value, setValue] = useState('');
  const [result, setResult] = useState<'open' | 'wrong' | 'right'>('open');
  const total = lesson.cards.length + 1;
  const card = lesson.cards[step];

  const check = (e: { preventDefault: () => void }) => {
    e.preventDefault();
    if (result === 'right' || !value.trim()) return;
    if (!lessonAnswerRight(value, lesson.check)) {
      setResult('wrong');
      return;
    }
    setResult('right');
    if (!desk.lessons[lesson.id]) {
      update((s) => ({ ...s, lessons: { ...s.lessons, [lesson.id]: true } }));
      record({ gameId: 'desk_lesson', score: 1, quality: 1, at: new Date() });
    }
  };

  return (
    <div className="mx-auto max-w-xl">
      <BackBar to="/desk/learn" label={lesson.title} />
      <div className="mt-3 flex gap-1" aria-label={`Card ${step + 1} of ${total}`}>
        {Array.from({ length: total }, (_, i) => (
          <span
            key={i}
            className={cn('h-1 flex-1 rounded-full', i <= step ? 'bg-accent' : 'bg-fg/10')}
          />
        ))}
      </div>

      <div className="relative mt-8 min-h-64">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.22 }}
          >
            {card ? (
              <>
                <p className="font-display text-2xl leading-snug font-semibold sm:text-3xl">
                  {card.big}
                </p>
                {card.math && (
                  <p className="num mt-6 rounded-xl border border-line bg-well px-4 py-3 text-lg text-accent">
                    {card.math}
                  </p>
                )}
                {card.small && <p className="mt-4 text-muted">{card.small}</p>}
              </>
            ) : (
              <form onSubmit={check}>
                <p className="num text-[11px] tracking-[0.18em] text-accent uppercase">Check</p>
                <p className="mt-2 text-xl font-semibold">{lesson.check.prompt}</p>
                <div className="mt-5 flex gap-2">
                  <Input
                    aria-label="Your answer"
                    value={value}
                    disabled={result === 'right'}
                    onChange={(e) => {
                      setValue(e.target.value);
                      setResult('open');
                    }}
                    className={cn(
                      result === 'wrong' && 'border-ask/60',
                      result === 'right' && 'border-bid/60',
                    )}
                  />
                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    disabled={result === 'right' || !value.trim()}
                  >
                    Check
                  </Button>
                </div>
                {result === 'wrong' && (
                  <p className="mt-3 text-sm text-ask">
                    Not yet. Answer: <span className="num">{lesson.check.shown}</span>
                  </p>
                )}
                {result === 'right' && (
                  <div className="mt-6">
                    <p className="text-bid">Right. Lesson done.</p>
                    <Link
                      to={lesson.next.path}
                      className={cn(
                        buttonVariants({ variant: 'primary', size: 'lg' }),
                        'mt-4 w-full',
                      )}
                    >
                      {lesson.next.verb ?? 'Play'} {lesson.next.label}{' '}
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                )}
              </form>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {card && (
        <div className="mt-6 flex gap-2">
          {step > 0 && (
            <Button
              size="lg"
              onClick={() => {
                setStep(step - 1);
              }}
            >
              Back
            </Button>
          )}
          <Button
            variant="primary"
            size="lg"
            className="flex-1"
            onClick={() => {
              setStep(step + 1);
            }}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
