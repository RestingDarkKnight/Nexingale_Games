/** The things to try in part 1. */
import { useState } from 'react';

import { Segmented } from '@/components/ui/segmented';

import type { Widgets } from '../course/section-page';
import { Facts, Try } from '../course/try';

type Roll = readonly [number, number];
const ROLLS: readonly Roll[] = Array.from({ length: 36 }, (_, i) => [
  Math.floor(i / 6) + 1,
  (i % 6) + 1,
]);

/** All 36 rolls of a red and a blue die, with an event lit up. */
function DiceGrid({ lit, label }: { lit: (r: Roll) => boolean; label: string }) {
  const count = ROLLS.filter(lit).length;
  return (
    <div
      role="img"
      aria-label={`${label}: ${count} of 36 rolls`}
      className="num mx-auto grid max-w-sm grid-cols-6 gap-1.5 text-center text-sm"
    >
      {ROLLS.map((r) => (
        <span
          key={r.join()}
          className={
            lit(r)
              ? 'rounded-md bg-accent py-2 font-semibold text-on-accent'
              : 'rounded-md bg-well py-2 text-muted'
          }
        >
          {r[0]},{r[1]}
        </span>
      ))}
    </div>
  );
}

const TOTALS = Array.from({ length: 11 }, (_, i) => i + 2);

function DiceEvents() {
  const [total, setTotal] = useState(7);
  const count = ROLLS.filter(([a, b]) => a + b === total).length;
  return (
    <Try title="Light up a total">
      <label className="flex items-center gap-3 text-sm">
        <span className="text-muted">Total of the two dice</span>
        <select
          value={total}
          onChange={(e) => {
            setTotal(Number(e.target.value));
          }}
          className="num rounded-lg border border-line-strong bg-panel-strong px-3 py-2"
        >
          {TOTALS.map((n) => (
            <option key={n}>{n}</option>
          ))}
        </select>
      </label>
      <DiceGrid lit={([a, b]) => a + b === total} label={`Total ${total}`} />
      <Facts
        rows={[
          ['Rolls that give it', `${count} of 36`],
          ['As a share', `${((count / 36) * 100).toFixed(1)}%`],
        ]}
      />
    </Try>
  );
}

const inA = ([a, b]: Roll) => a + b >= 8;
const inB = ([a, b]: Roll) => a === b;
const OPS = {
  or: { label: 'A or B', lit: (r: Roll) => inA(r) || inB(r) },
  and: { label: 'A and B', lit: (r: Roll) => inA(r) && inB(r) },
  minus: { label: 'A, not B', lit: (r: Roll) => inA(r) && !inB(r) },
  neither: { label: 'Neither', lit: (r: Roll) => !inA(r) && !inB(r) },
} as const;
type Op = keyof typeof OPS;

function DiceAlgebra() {
  const [op, setOp] = useState<Op>('or');
  const n = (f: (r: Roll) => boolean) => ROLLS.filter(f).length;
  return (
    <Try title="Combine two events">
      <p className="text-muted">
        A is “the total is 8 or more”. B is “both dice show the same number”.
      </p>
      <Segmented
        label="Combine"
        value={op}
        onChange={setOp}
        options={(Object.keys(OPS) as Op[]).map((value) => ({ value, label: OPS[value].label }))}
      />
      <DiceGrid lit={OPS[op].lit} label={OPS[op].label} />
      <Facts
        rows={[
          ['A alone holds', `${n(inA)} rolls`],
          ['B alone holds', `${n(inB)} rolls`],
          [OPS[op].label, `${n(OPS[op].lit)} rolls`],
        ]}
      />
      <p className="text-sm text-muted">
        “Neither” and “A or B” always add up to 36. That is De Morgan’s law at work.
      </p>
    </Try>
  );
}

export const WIDGETS: Widgets = { 'dice-events': DiceEvents, 'dice-algebra': DiceAlgebra };
