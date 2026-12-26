/**
 * Probability lab: the experiment a question describes, so players can roll the dice or draw the
 * cards before answering. Trials use a local random source and never touch scoring.
 */
export type Rand = () => number;

export interface Trial {
  /** What to draw: dice faces, or card / ball labels. */
  readonly shown: readonly string[];
  /** Hit or miss for probability questions. */
  readonly hit?: boolean;
  /** The measured number for expected-value questions. */
  readonly value?: number;
}

export interface Lab {
  readonly kind: 'dice' | 'cards' | 'urn';
  /** Button label for one trial. */
  readonly action: string;
  /** What a hit means, or what the average measures. */
  readonly measure: string;
  readonly mode: 'rate' | 'mean';
  run(rand: Rand): Trial;
}

const FACE = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
const die = (rand: Rand, faces = 6) => 1 + Math.floor(rand() * faces);
const faceText = (v: number, faces: number) =>
  faces === 6 ? (FACE[v - 1] ?? String(v)) : String(v);

const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const SUITS = ['♠', '♥', '♦', '♣'];
const DECK = SUITS.flatMap((s) => RANKS.map((r) => `${r}${s}`));

function drawWithout<T>(rand: Rand, items: readonly T[], n: number): T[] {
  const pool = [...items];
  const out: T[] = [];
  for (let k = 0; k < n && pool.length; k++)
    out.push(...pool.splice(Math.floor(rand() * pool.length), 1));
  return out;
}

const CARD_TEST: Record<string, (c: string) => boolean> = {
  ace: (c) => c.startsWith('A'),
  king: (c) => c.startsWith('K'),
  heart: (c) => c.endsWith('♥'),
  face: (c) => /^[JQK]/.test(c),
  red: (c) => c.endsWith('♥') || c.endsWith('♦'),
};

const T3_EVENTS: Record<
  string,
  { label: string; kind: 'dice' | 'cards'; once: (rand: Rand) => [string, boolean] }
> = {
  coin_heads: {
    label: 'tosses',
    kind: 'dice',
    once: (r) => (r() < 0.5 ? ['H', true] : ['T', false]),
  },
  die_six: {
    label: 'rolls',
    kind: 'dice',
    once: (r) => {
      const v = die(r);
      return [faceText(v, 6), v === 6];
    },
  },
  die_five_or_six: {
    label: 'rolls',
    kind: 'dice',
    once: (r) => {
      const v = die(r);
      return [faceText(v, 6), v >= 5];
    },
  },
  sum_seven: {
    label: 'rolls',
    kind: 'dice',
    once: (r) => {
      const a = die(r);
      const b = die(r);
      return [`${faceText(a, 6)}${faceText(b, 6)}`, a + b === 7];
    },
  },
  double_six: {
    label: 'rolls',
    kind: 'dice',
    once: (r) => {
      const a = die(r);
      const b = die(r);
      return [`${faceText(a, 6)}${faceText(b, 6)}`, a === 6 && b === 6];
    },
  },
  ace_with_replacement: {
    label: 'draws',
    kind: 'cards',
    once: (r) => {
      const c = DECK[Math.floor(r() * 52)] ?? 'A♠';
      return [c, c.startsWith('A')];
    },
  },
};

/** The lab for a question, or null when the question has no physical experiment to run. */
export function labFor(
  templateId: string,
  p: Readonly<Record<string, number | string>>,
): Lab | null {
  const num = (k: string) => Number(p[k]);
  switch (templateId) {
    case 'T1': {
      const s = num('s');
      return {
        kind: 'dice',
        action: 'Roll',
        measure: `sum = ${s}`,
        mode: 'rate',
        run: (r) => {
          const a = die(r);
          const b = die(r);
          return { shown: [faceText(a, 6), faceText(b, 6)], hit: a + b === s };
        },
      };
    }
    case 'T2': {
      const n = num('n');
      return {
        kind: 'dice',
        action: 'Roll',
        measure: 'at least one 6',
        mode: 'rate',
        run: (r) => {
          const vs = Array.from({ length: n }, () => die(r));
          return { shown: vs.map((v) => faceText(v, 6)), hit: vs.includes(6) };
        },
      };
    }
    case 'T3': {
      const ev = T3_EVENTS[String(p['event'])];
      if (!ev) return null;
      return {
        kind: ev.kind,
        action: 'Run',
        measure: ev.label,
        mode: 'mean',
        run: (r) => {
          const shown: string[] = [];
          for (let k = 0; k < 500; k++) {
            const [t, ok] = ev.once(r);
            shown.push(t);
            if (ok) break;
          }
          return { shown: shown.slice(-8), value: shown.length };
        },
      };
    }
    case 'T4': {
      const test = CARD_TEST[String(p['category'])];
      if (!test) return null;
      return {
        kind: 'cards',
        action: 'Draw',
        measure: 'both match',
        mode: 'rate',
        run: (r) => {
          const cs = drawWithout(r, DECK, 2);
          return { shown: cs, hit: cs.every(test) };
        },
      };
    }
    case 'T8': {
      const n = num('n');
      return {
        kind: 'dice',
        action: 'Roll',
        measure: 'distinct faces',
        mode: 'mean',
        run: (r) => {
          const vs = Array.from({ length: n }, () => die(r));
          return { shown: vs.map((v) => faceText(v, 6)), value: new Set(vs).size };
        },
      };
    }
    case 'T9': {
      const red = num('red');
      const blue = num('blue');
      const draw = num('draw');
      const k = num('k');
      const urn = [...Array<string>(red).fill('🔴'), ...Array<string>(blue).fill('🔵')];
      return {
        kind: 'urn',
        action: 'Draw',
        measure: `exactly ${k} red`,
        mode: 'rate',
        run: (r) => {
          const got = drawWithout(r, urn, draw);
          return { shown: got, hit: got.filter((b) => b === '🔴').length === k };
        },
      };
    }
    case 'T11': {
      const n = num('n');
      return {
        kind: 'dice',
        action: 'Run',
        measure: 'rolls',
        mode: 'mean',
        run: (r) => {
          const seen = new Set<number>();
          const shown: string[] = [];
          while (seen.size < n && shown.length < 2000) {
            const v = die(r, n);
            seen.add(v);
            shown.push(faceText(v, n));
          }
          return { shown: shown.slice(-8), value: shown.length };
        },
      };
    }
    default:
      return null;
  }
}

export interface Tally {
  readonly trials: number;
  readonly hits: number;
  readonly sum: number;
}

export const EMPTY_TALLY: Tally = { trials: 0, hits: 0, sum: 0 };

export function addTrial(t: Tally, x: Trial): Tally {
  return { trials: t.trials + 1, hits: t.hits + (x.hit ? 1 : 0), sum: t.sum + (x.value ?? 0) };
}
