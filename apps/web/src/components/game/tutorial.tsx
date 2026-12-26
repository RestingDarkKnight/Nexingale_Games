/**
 * Instructions card and tutorial (one fixed trial round, the same for everyone), driven by
 * src/content/guides.ts. The game passes its own start handler, so finishing the tutorial or
 * tapping "Play now" drops the player straight into a round.
 */
import { Check, X } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Panel } from '@/components/ui/panel';
import { RuledList, RuledRow } from '@/components/ui/ruled-list';
import { GUIDE_TEXT, type GameGuide, type TutorialStep } from '@/content/guides';
import { cn } from '@/lib/utils';

export function Instructions({
  guide,
  updated,
  onTutorial,
  onPlay,
}: {
  guide: GameGuide;
  updated: boolean;
  onTutorial: () => void;
  onPlay: () => void;
}) {
  return (
    <section aria-label={GUIDE_TEXT.instructions}>
      <h2 className="display text-3xl md:text-[3.4vw]">How to play</h2>
      {updated && <p className="num mt-3 text-xs text-muted uppercase">{GUIDE_TEXT.updated}</p>}
      <RuledList className="mt-6">
        {guide.rules.map((r, i) => (
          <RuledRow key={r} n={i + 1}>
            <span className="md:text-xl">{r}</span>
          </RuledRow>
        ))}
      </RuledList>
      <div className="mt-8 grid gap-3 sm:grid-cols-2">
        <Button size="lg" variant="primary" className="h-14 text-lg" onClick={onPlay}>
          {GUIDE_TEXT.playNow}
        </Button>
        <Button size="lg" className="h-14 text-lg" onClick={onTutorial}>
          {GUIDE_TEXT.tryTutorial}
        </Button>
      </div>
    </section>
  );
}

export function Tutorial({
  steps,
  onDone,
  onSkip,
}: {
  steps: readonly TutorialStep[];
  onDone: () => void;
  onSkip: () => void;
}) {
  const [i, setI] = useState(0);
  const step = steps[i];
  if (!step) return null;
  const last = i + 1 === steps.length;
  const next = () => {
    if (last) onDone();
    else setI(i + 1);
  };
  return (
    <Panel aria-label={GUIDE_TEXT.tutorialTag}>
      <div className="flex items-center justify-between">
        <p className="num text-[11px] font-medium tracking-[0.18em] text-muted uppercase">
          {GUIDE_TEXT.tutorialTag} · {i + 1}/{steps.length}
        </p>
        <button type="button" onClick={onSkip} className="text-xs text-muted hover:text-fg">
          {GUIDE_TEXT.skip}
        </button>
      </div>
      <div className="mt-2 flex gap-1" aria-hidden>
        {steps.map((_, k) => (
          <span
            key={k}
            className={cn('h-1 flex-1 rounded-full', k <= i ? 'bg-accent' : 'bg-fg/10')}
          />
        ))}
      </div>
      <motion.div
        key={i}
        initial={{ opacity: 0, x: 12 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.18 }}
        className="mt-5"
      >
        <StepView step={step} last={last} onNext={next} />
      </motion.div>
    </Panel>
  );
}

function Scene({ text }: { text: string | undefined }) {
  if (!text) return null;
  return (
    <div
      data-testid="tutorial-scene"
      className="num my-4 grid min-h-20 place-items-center whitespace-pre-line rounded-xl border border-line bg-well px-3 py-4 text-center text-2xl tracking-wide sm:text-3xl"
    >
      {text}
    </div>
  );
}

function StepView({
  step,
  last,
  onNext,
}: {
  step: TutorialStep;
  last: boolean;
  onNext: () => void;
}) {
  const [picked, setPicked] = useState<number | null>(null);
  const [typed, setTyped] = useState('');
  const [checked, setChecked] = useState<boolean | null>(null);
  const nextLabel = last ? GUIDE_TEXT.done : GUIDE_TEXT.next;

  if (step.kind === 'show') {
    return (
      <>
        <p className="text-lg">{step.text}</p>
        <Scene text={step.scene} />
        <Button variant="primary" className="w-full" onClick={onNext}>
          {nextLabel}
        </Button>
      </>
    );
  }

  const answered = step.kind === 'pick' ? picked !== null : checked !== null;
  const right = step.kind === 'pick' ? picked === step.answer : checked === true;

  return (
    <>
      <p className="text-lg">{step.text}</p>
      <Scene text={step.scene} />
      {step.kind === 'pick' ? (
        <div
          className="grid gap-2"
          style={{
            gridTemplateColumns: `repeat(${Math.min(step.options.length, 3)}, minmax(0, 1fr))`,
          }}
        >
          {step.options.map((o, k) => (
            <Button
              key={o}
              size="lg"
              disabled={answered}
              variant={
                answered && k === step.answer
                  ? 'bid'
                  : answered && k === picked
                    ? 'ask'
                    : 'secondary'
              }
              className="num disabled:opacity-100"
              onClick={() => {
                setPicked(k);
              }}
            >
              {o}
            </Button>
          ))}
        </div>
      ) : (
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            const n = Number(typed.replace(/,/g, ''));
            if (typed.trim() === '' || !Number.isFinite(n)) return;
            setChecked(Math.abs(n - step.answer) <= step.tolerance);
          }}
        >
          <input
            aria-label={GUIDE_TEXT.answerLabel}
            inputMode="decimal"
            autoFocus
            disabled={answered}
            value={typed}
            onChange={(e) => {
              setTyped(e.target.value);
            }}
            className="num h-12 min-w-0 flex-1 rounded-xl border border-line-strong bg-well px-4 text-lg outline-none focus:border-accent"
          />
          {!answered && (
            <Button type="submit" size="lg" variant="primary">
              {GUIDE_TEXT.check}
            </Button>
          )}
        </form>
      )}
      {answered && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 space-y-3"
        >
          <p
            role="status"
            className={cn('flex items-center gap-2 text-sm', right ? 'text-bid' : 'text-ask')}
          >
            {right ? <Check className="h-4 w-4" /> : <X className="h-4 w-4" />}
            <b>{right ? GUIDE_TEXT.right : GUIDE_TEXT.notQuite}.</b>
            <span className="text-fg/80">{step.why}</span>
          </p>
          <Button variant="primary" className="w-full" onClick={onNext}>
            {nextLabel}
          </Button>
        </motion.div>
      )}
    </>
  );
}
