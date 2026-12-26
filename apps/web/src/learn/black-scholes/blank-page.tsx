/** The last test: put the whole derivation in order, from a blank page. */
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

import { Rich } from '../course/tex';

/** In order. `early` says what is missing when a line is picked too soon. */
export const LINES: readonly { readonly text: string; readonly early: string }[] = [
  { text: 'Assume the share follows $\\d S=\\mu S\\,\\d t+\\sigma S\\,\\d W$', early: '' },
  {
    text: 'Use $(\\d W)^2=\\d t$ to get Itô’s lemma for $V(S,t)$',
    early: 'You need a model for $S$ first.',
  },
  {
    text: 'Put $\\d V$ into the portfolio $\\Pi=V-\\Delta S$',
    early: 'You need $\\d V$ before you can see what to cancel.',
  },
  {
    text: 'Set $\\Delta=V_S$, so the $\\d W$ terms cancel',
    early: 'There is no portfolio yet, so nothing to cancel.',
  },
  {
    text: 'No free money: set $\\d\\Pi=r\\Pi\\,\\d t$ and read off the equation',
    early: 'The portfolio still carries risk, so it need not earn $r$.',
  },
  {
    text: 'Substitute $x=\\ln(S/K)$ and $\\tau=\\tfrac12\\sigma^2(T-t)$',
    early: 'There is no equation to simplify yet.',
  },
  {
    text: 'Pull out $e^{\\alpha x+\\beta\\tau}$ to reach $u_\\tau=u_{xx}$',
    early: 'The coefficients still depend on $S$, so constants $\\alpha,\\beta$ cannot clear them.',
  },
  {
    text: 'Write $u$ as the starting curve averaged with a bell',
    early: 'That recipe only works for the heat equation. You are not there yet.',
  },
  { text: 'Complete the square in both integrals', early: 'You have no integrals yet.' },
  {
    text: 'Undo every substitution: $C=SN(d_1)-Ke^{-r(T-t)}N(d_2)$',
    early: 'You still have to evaluate the integrals.',
  },
];

/** A fixed jumble with no line in its own place. */
const ORDER = [6, 3, 8, 0, 5, 9, 2, 1, 7, 4];

export function BlankPage() {
  const [done, setDone] = useState(0);
  const [slips, setSlips] = useState(0);
  const [wrong, setWrong] = useState<number | null>(null);
  const finished = done === LINES.length;
  return (
    <section
      aria-label="Put the derivation in order"
      data-slot="card"
      className="rounded-2xl border border-line bg-card p-5 text-base sm:p-7"
    >
      <h3 className="text-lg font-semibold">Put the derivation in order</h3>
      <ol className="mt-4" aria-label="Your derivation">
        {LINES.slice(0, done).map((l, i) => (
          <li key={l.text} className="grid grid-cols-[2rem_1fr] border-t border-line py-3">
            <span className="num text-sm text-accent">{i + 1}</span>
            <span>
              <Rich>{l.text}</Rich>
            </span>
          </li>
        ))}
      </ol>
      {finished ? (
        <div className="border-t border-line pt-5" role="status">
          <p className="display text-2xl">{slips === 0 ? 'Yes, you can.' : 'You got there.'}</p>
          <p className="mt-2 text-muted">
            {slips === 0
              ? 'Ten lines, no slips. Now do it with a pen.'
              : `${slips} ${slips === 1 ? 'slip' : 'slips'} on the way. Go again until there are none.`}
          </p>
          <Button
            className="mt-4"
            onClick={() => {
              setDone(0);
              setSlips(0);
              setWrong(null);
            }}
          >
            Go again
          </Button>
        </div>
      ) : (
        <>
          <p className="border-t border-line pt-4 text-sm text-muted">
            {done === 0 ? 'What comes first?' : 'What comes next?'}
          </p>
          <ul className="mt-3 space-y-2">
            {ORDER.filter((i) => i >= done).map((i) => (
              <li key={i}>
                <button
                  type="button"
                  onClick={() => {
                    if (i === done) {
                      setDone(done + 1);
                      setWrong(null);
                    } else {
                      setSlips((s) => s + 1);
                      setWrong(i);
                    }
                  }}
                  className={cn(
                    'w-full rounded-xl border bg-panel-strong px-4 py-3 text-left hover:border-accent',
                    wrong === i ? 'border-ask' : 'border-line-strong',
                  )}
                >
                  <Rich>{LINES[i]?.text ?? ''}</Rich>
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-3 min-h-6 text-sm text-muted" aria-live="polite">
            {wrong !== null && (
              <>
                Not yet. <Rich>{LINES[wrong]?.early ?? ''}</Rich>
              </>
            )}
          </p>
        </>
      )}
    </section>
  );
}
