/** Roll the dice / draw the cards a question describes, with a running tally. */
import { FlaskConical } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

import { addTrial, EMPTY_TALLY, type Lab, type Rand, type Tally, type Trial } from './lab';

export const LAB_TEXT = { try: 'Try it', times100: '×100', trials: 'tries', avg: 'avg' } as const;

export function LabPanel({ lab, rand = Math.random }: { lab: Lab; rand?: Rand }) {
  const [last, setLast] = useState<Trial | null>(null);
  const [tally, setTally] = useState<Tally>(EMPTY_TALLY);
  const [spin, setSpin] = useState(0);
  const run = (n: number) => {
    let t = tally;
    let x: Trial | null = null;
    for (let k = 0; k < n; k++) {
      x = lab.run(rand);
      t = addTrial(t, x);
    }
    setTally(t);
    setLast(x);
    setSpin((s) => s + 1);
  };
  const stat =
    tally.trials === 0
      ? '—'
      : lab.mode === 'rate'
        ? `${tally.hits}/${tally.trials}`
        : (tally.sum / tally.trials).toFixed(2);
  return (
    <section aria-label="Lab" className="rounded-2xl border border-dashed border-line-strong p-3">
      <div
        className="flex min-h-14 flex-wrap items-center justify-center gap-1.5"
        data-testid="lab-shown"
      >
        {last ? (
          last.shown.map((s, k) => (
            <motion.span
              key={`${spin}-${k}`}
              initial={{ rotate: lab.kind === 'dice' ? -180 : 0, y: -12, opacity: 0 }}
              animate={{ rotate: 0, y: 0, opacity: 1 }}
              transition={{ delay: k * 0.04, type: 'spring', stiffness: 300, damping: 18 }}
              className={cn(
                'num grid place-items-center',
                lab.kind === 'dice' && 'text-4xl leading-none',
                lab.kind === 'cards' &&
                  'h-12 w-9 rounded-md border border-line-strong bg-paper text-sm font-semibold text-print',
                lab.kind === 'cards' && /[♥♦]/.test(s) && 'text-red-600',
                lab.kind === 'urn' && 'text-2xl',
              )}
            >
              {s}
            </motion.span>
          ))
        ) : (
          <FlaskConical className="h-6 w-6 text-muted" aria-hidden />
        )}
        {last?.hit !== undefined && (
          <span className={cn('ml-2 text-sm', last.hit ? 'text-bid' : 'text-muted')}>
            {last.hit ? '✓' : '✗'}
          </span>
        )}
      </div>
      <div className="mt-2 flex items-center gap-2">
        <Button
          size="sm"
          variant="primary"
          onClick={() => {
            run(1);
          }}
        >
          {lab.action}
        </Button>
        <Button
          size="sm"
          onClick={() => {
            run(100);
          }}
          aria-label={`${lab.action} ${LAB_TEXT.times100}`}
        >
          {LAB_TEXT.times100}
        </Button>
        <span className="num ml-auto text-right text-xs text-muted" data-testid="lab-tally">
          {lab.mode === 'mean' ? `${LAB_TEXT.avg} ${lab.measure}` : lab.measure}:{' '}
          <span className="text-fg">{stat}</span>
          {lab.mode === 'mean' && tally.trials > 0 && ` · ${tally.trials} ${LAB_TEXT.trials}`}
        </span>
      </div>
    </section>
  );
}
