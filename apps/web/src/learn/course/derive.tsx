/** A derivation the reader finishes: it runs until a missing line, and goes on once that is filled. */
import { X } from 'lucide-react';
import { useMemo, useState } from 'react';

import { Button } from '@/components/ui/button';
import { seeded } from '@/journeys/maths';
import { cn } from '@/lib/utils';

import { useCourse } from './store';
import { BlockTex, Rich, Tex } from './tex';
import type { Option, Step } from './types';

export function Derive({
  path,
  title,
  steps,
}: {
  /** `course/section/derivation`: the start of each line's key in the store. */
  path: string;
  title: string;
  steps: readonly Step[];
}) {
  const { filled, fill, clear } = useCourse();
  const keys = steps.flatMap((s, i) => (s.ask ? [`${path}/${i}`] : []));
  const gap = steps.findIndex((s, i) => s.ask && !filled[`${path}/${i}`]);
  const shown = gap < 0 ? steps : steps.slice(0, gap + 1);
  const done = keys.filter((k) => filled[k]).length;
  return (
    <section
      data-slot="card"
      aria-label={title}
      className="rounded-2xl border border-line bg-card p-4 sm:p-7"
    >
      <div className="flex items-baseline gap-4">
        <h3 className="text-lg font-semibold">{title}</h3>
        {keys.length > 0 && (
          <span className="num ml-auto shrink-0 text-xs text-muted">
            {done}/{keys.length} filled
          </span>
        )}
      </div>
      <ol className="mt-5">
        {shown.map((s, i) => (
          <li
            key={i}
            className="grid grid-cols-[1.25rem_minmax(0,1fr)] gap-x-1.5 border-t border-line py-4 sm:grid-cols-[2.25rem_minmax(0,1fr)]"
          >
            <span aria-hidden className="num pt-1 text-xs text-muted">
              {i + 1}
            </span>
            {i === gap && s.ask ? (
              <Ask
                ask={s.ask}
                onFill={(how) => {
                  fill([`${path}/${i}`], how);
                }}
              />
            ) : (
              <div className="min-w-0" {...(s.ask ? { role: 'status' } : {})}>
                <p className="leading-relaxed">
                  <Rich>{s.say}</Rich>
                </p>
                <BlockTex className="mt-2">{s.tex}</BlockTex>
                {s.why && (
                  <details className="mt-2 text-sm text-muted">
                    <summary className="w-fit cursor-pointer py-1 text-accent">Why?</summary>
                    <p className="mt-1 leading-relaxed">
                      <Rich>{s.why}</Rich>
                    </p>
                  </details>
                )}
              </div>
            )}
          </li>
        ))}
      </ol>
      {keys.length > 0 && (
        <div className="flex flex-wrap items-center gap-3 border-t border-line pt-4 text-sm text-muted">
          {gap >= 0 ? (
            <>
              <span>{steps.length - gap - 1} more lines after this one.</span>
              <Button
                variant="ghost"
                size="sm"
                className="ml-auto"
                onClick={() => {
                  fill(keys, 'shown');
                }}
              >
                Show it all
              </Button>
            </>
          ) : (
            <>
              <span>Finished.</span>
              <Button
                variant="ghost"
                size="sm"
                className="ml-auto"
                onClick={() => {
                  clear(keys);
                }}
              >
                Do it again
              </Button>
            </>
          )}
        </div>
      )}
    </section>
  );
}

/** A fixed shuffle, so the right answer moves between questions but not between visits. */
export function mixed(options: readonly Option[], seed: string): readonly Option[] {
  let h = 7;
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const u = seeded(h);
  return options
    .map((o) => ({ o, at: u() }))
    .sort((a, b) => a.at - b.at)
    .map(({ o }) => o);
}

function Ask({
  ask,
  onFill,
}: {
  ask: NonNullable<Step['ask']>;
  onFill: (how: 'self' | 'shown') => void;
}) {
  const [tried, setTried] = useState<readonly string[]>([]);
  const options = useMemo(() => mixed(ask.options, ask.prompt), [ask]);
  const last = options.find((o) => o.tex === tried[tried.length - 1]);
  return (
    <div className="min-w-0">
      <p className="leading-relaxed font-medium">
        <Rich>{ask.prompt}</Rich>
      </p>
      <ul className="mt-3 space-y-2">
        {options.map((o) => {
          const wrong = tried.includes(o.tex);
          return (
            <li key={o.tex}>
              <button
                type="button"
                disabled={wrong}
                onClick={() => {
                  if (o.no === undefined) onFill('self');
                  else setTried((t) => [...t, o.tex]);
                }}
                className={cn(
                  'flex min-h-12 w-full items-center gap-3 rounded-xl border px-4 py-2.5 text-left',
                  wrong
                    ? 'border-line text-muted'
                    : 'border-line-strong bg-panel-strong hover:border-accent',
                )}
              >
                {wrong ? (
                  <X className="h-4 w-4 shrink-0 text-ask" aria-label="Not this one" />
                ) : (
                  <span
                    aria-hidden
                    className="h-4 w-4 shrink-0 rounded-full border border-line-strong"
                  />
                )}
                <span className="min-w-0 overflow-x-auto overflow-y-hidden py-1">
                  <Tex>{`\\displaystyle ${o.tex}`}</Tex>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <div className="mt-3 flex items-start gap-4 text-sm" aria-live="polite">
        <p className="min-w-0 flex-1 leading-relaxed text-muted">
          {last?.no && <Rich>{last.no}</Rich>}
        </p>
        <button
          type="button"
          onClick={() => {
            onFill('shown');
          }}
          className="shrink-0 py-1 text-accent hover:underline"
        >
          Show me
        </button>
      </div>
    </div>
  );
}
