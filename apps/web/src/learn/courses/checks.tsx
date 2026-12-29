/** Check questions at the end of a lesson: one choice each, with the reason straight after. */
import { Check as Tick, X } from 'lucide-react';
import { useMemo, useState } from 'react';

import { cn } from '@/lib/utils';

import { mixed } from '../course/derive';
import { Rich } from '../course/tex';
import type { Check } from './finished/types';

export function Checks({ checks }: { checks: readonly Check[] }) {
  return (
    <ol className="mt-5 border-b border-line">
      {checks.map((c, i) => (
        <Question key={c.ask} n={i + 1} c={c} />
      ))}
    </ol>
  );
}

function Question({ n, c }: { n: number; c: Check }) {
  const [picked, setPicked] = useState<string>();
  const options = useMemo(
    () =>
      mixed(
        c.options.map((tex) => ({ tex })),
        c.ask,
      ).map((o) => o.tex),
    [c],
  );
  const right = c.options[0];
  return (
    <li className="border-t border-line py-6">
      <p className="text-lg leading-relaxed font-medium">
        <span className="num mr-2 text-accent">{n}.</span>
        <Rich>{c.ask}</Rich>
      </p>
      <ul className="mt-4 grid gap-2 sm:grid-cols-2">
        {options.map((o) => {
          const shown = picked !== undefined && (o === right || o === picked);
          const Icon = o === right ? Tick : X;
          return (
            <li key={o}>
              <button
                type="button"
                disabled={picked !== undefined}
                onClick={() => {
                  setPicked(o);
                }}
                className={cn(
                  'flex h-full min-h-12 w-full items-center gap-3 rounded-xl border px-4 py-2.5 text-left text-base',
                  !shown && 'border-line',
                  picked === undefined && 'hover:border-accent',
                  picked !== undefined && !shown && 'text-muted',
                  shown && (o === right ? 'border-bid bg-bid/10' : 'border-ask bg-ask/10'),
                )}
              >
                <span className="min-w-0 flex-1">
                  <Rich>{o}</Rich>
                </span>
                {shown && (
                  <Icon
                    className={cn('h-5 w-5 shrink-0', o === right ? 'text-bid' : 'text-ask')}
                    aria-label={o === right ? 'Right answer' : 'Your answer, not right'}
                  />
                )}
              </button>
            </li>
          );
        })}
      </ul>
      <div aria-live="polite">
        {picked !== undefined && (
          <p className="mt-4 text-base leading-relaxed">
            <span className="font-semibold">{picked === right ? 'Right. ' : 'Not quite. '}</span>
            <Rich>{c.why}</Rich>
          </p>
        )}
      </div>
    </li>
  );
}
