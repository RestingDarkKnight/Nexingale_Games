/**
 * Probability Arena question templates T1–T12 (GDD 02 §4).
 *
 * Each template has a finite parameter space (so the oracle can brute-force every instance),
 * a closed-form answer taken from the GDD, a prompt, worked-solution lines, and named
 * misconceptions used as multiple-choice distractors (GDD 02 §4 "Content rules").
 * The closed forms here are checked against the oracle's brute force for every parameter.
 *
 * Wording, parameter ranges and most misconception names beyond the GDD's three examples
 * (T2 n/6, T4 (4/52)², T5 s) are content proposals awaiting review (KNOWN_LIMITATIONS.md).
 */
import {
  ONE,
  add,
  binomial,
  div,
  mul,
  pow,
  rat,
  sub,
  sum,
  toFixed,
  type Rat,
} from '../../core/rational';

export type Level = 1 | 2 | 3 | 4;
export type TemplateId =
  'T1' | 'T2' | 'T3' | 'T4' | 'T5' | 'T6' | 'T7' | 'T8' | 'T9' | 'T10' | 'T11' | 'T12';
export type Topic =
  | 'dice'
  | 'complement'
  | 'geometric'
  | 'cards'
  | 'bayes'
  | 'expected_value'
  | 'combinatorics'
  | 'linearity'
  | 'hypergeometric'
  | 'optimal_stopping'
  | 'coupon_collector'
  | 'conditional';

export type Params = Readonly<Record<string, number | string>>;

export interface Misconception {
  readonly tag: string;
  readonly value: Rat;
}

export interface Template<P extends Params> {
  readonly id: TemplateId;
  readonly topic: Topic;
  readonly level: Level;
  /** Answer is a probability: numeric answers outside [0, 1] are E_RANGE, not wrong. */
  readonly isProbability: boolean;
  readonly params: readonly P[];
  answer(p: P): Rat;
  prompt(p: P): string;
  solution(p: P): readonly string[];
  misconceptions(p: P): readonly Misconception[];
}

const r = rat;
const pct = (x: number): string => `${x}%`;
const show = (x: Rat): string => (x.d === 1n ? `${x.n}` : `${x.n}/${x.d}`);
const approx = (x: Rat): string => toFixed(x, 4);
const range = (lo: number, hi: number): number[] =>
  Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
const harmonic = (n: number): Rat => sum(range(1, n).map((k) => r(1, k)));
const pairWays = (s: number): number => 6 - Math.abs(s - 7);

// ---------------------------------------------------------------- T1 sum of two dice
const T1: Template<{ s: number }> = {
  id: 'T1',
  topic: 'dice',
  level: 1,
  isProbability: true,
  params: range(2, 12).map((s) => ({ s })),
  answer: ({ s }) => r(pairWays(s), 36),
  prompt: ({ s }) => `Two fair dice are rolled. What is the probability that their sum is ${s}?`,
  solution: ({ s }) => [
    'There are 6 × 6 = 36 equally likely ordered outcomes.',
    `Ordered pairs with sum ${s}: 6 − |${s} − 7| = ${pairWays(s)}.`,
    `P = ${pairWays(s)}/36 = ${show(r(pairWays(s), 36))}.`,
  ],
  misconceptions: ({ s }) => [
    { tag: 'unordered_pairs', value: r(Math.ceil(pairWays(s) / 2), 36) },
    { tag: 'sums_equally_likely', value: r(1, 11) },
    { tag: 'one_die', value: r(1, 6) },
  ],
};

// ---------------------------------------------------------------- T2 at least one six
const T2: Template<{ n: number }> = {
  id: 'T2',
  topic: 'complement',
  level: 1,
  isProbability: true,
  params: range(2, 6).map((n) => ({ n })),
  answer: ({ n }) => sub(ONE, pow(r(5, 6), n)),
  prompt: ({ n }) => `A fair die is rolled ${n} times. What is the probability of at least one 6?`,
  solution: ({ n }) => [
    '"At least one" is the complement of "none".',
    `P(no 6 in one roll) = 5/6, and rolls are independent, so P(no 6 in ${n}) = (5/6)^${n} = ${show(pow(r(5, 6), n))}.`,
    `P = 1 − (5/6)^${n} = ${show(sub(ONE, pow(r(5, 6), n)))} ≈ ${approx(sub(ONE, pow(r(5, 6), n)))}.`,
  ],
  misconceptions: ({ n }) => [
    { tag: 'add_probabilities', value: r(n, 6) },
    { tag: 'no_six', value: pow(r(5, 6), n) },
    { tag: 'all_sixes', value: pow(r(1, 6), n) },
  ],
};

// ---------------------------------------------------------------- T3 geometric waiting time
const T3_EVENTS = {
  coin_heads: { p: r(1, 2), text: 'toss a fair coin until it shows heads' },
  die_six: { p: r(1, 6), text: 'roll a fair die until it shows a 6' },
  die_five_or_six: { p: r(1, 3), text: 'roll a fair die until it shows a 5 or a 6' },
  sum_seven: { p: r(1, 6), text: 'roll two fair dice until their sum is 7' },
  double_six: { p: r(1, 36), text: 'roll two fair dice until both show 6' },
  ace_with_replacement: {
    p: r(1, 13),
    text: 'draw a card from a shuffled 52-card deck, replacing and reshuffling each time, until you draw an ace',
  },
} as const;
type T3Event = keyof typeof T3_EVENTS;

const T3: Template<{ event: T3Event }> = {
  id: 'T3',
  topic: 'geometric',
  level: 1,
  isProbability: false,
  params: (Object.keys(T3_EVENTS) as T3Event[]).map((event) => ({ event })),
  answer: ({ event }) => div(ONE, T3_EVENTS[event].p),
  prompt: ({ event }) =>
    `You ${T3_EVENTS[event].text}. What is the expected number of tries, including the successful one?`,
  solution: ({ event }) => {
    const p = T3_EVENTS[event].p;
    return [
      `Each try succeeds independently with p = ${show(p)}.`,
      'First-step analysis: E = 1 + (1 − p)·E, so E = 1/p.',
      `E = ${show(div(ONE, p))}.`,
    ];
  },
  misconceptions: ({ event }) => {
    const p = T3_EVENTS[event].p;
    return [
      { tag: 'failures_only', value: div(sub(ONE, p), p) },
      { tag: 'half_mean', value: div(ONE, mul(r(2), p)) },
      { tag: 'probability_not_wait', value: p },
    ];
  },
};

// ---------------------------------------------------------------- T4 two cards, both of a kind
const T4_CATEGORIES = {
  ace: { k: 4, text: 'aces' },
  king: { k: 4, text: 'kings' },
  heart: { k: 13, text: 'hearts' },
  face: { k: 12, text: 'face cards (J, Q or K)' },
  red: { k: 26, text: 'red' },
} as const;
type T4Category = keyof typeof T4_CATEGORIES;

const T4: Template<{ category: T4Category }> = {
  id: 'T4',
  topic: 'cards',
  level: 1,
  isProbability: true,
  params: (Object.keys(T4_CATEGORIES) as T4Category[]).map((category) => ({ category })),
  answer: ({ category }) => {
    const { k } = T4_CATEGORIES[category];
    return mul(r(k, 52), r(k - 1, 51));
  },
  prompt: ({ category }) =>
    `Two cards are drawn without replacement from a shuffled 52-card deck. What is the probability that both are ${T4_CATEGORIES[category].text}?`,
  solution: ({ category }) => {
    const { k } = T4_CATEGORIES[category];
    return [
      `First card: ${k}/52. Given that, ${k - 1} of the remaining 51 qualify.`,
      `P = (${k}/52)·(${k - 1}/51) = ${show(mul(r(k, 52), r(k - 1, 51)))}.`,
    ];
  },
  misconceptions: ({ category }) => {
    const { k } = T4_CATEGORIES[category];
    return [
      { tag: 'with_replacement', value: pow(r(k, 52), 2) },
      { tag: 'one_card', value: r(k, 52) },
      { tag: 'added_not_multiplied', value: add(r(k, 52), r(k - 1, 51)) },
    ];
  },
};

// ---------------------------------------------------------------- T5 Bayes
type T5P = { prevalencePct: number; sensitivityPct: number; fprPct: number };
const T5_PARAMS: T5P[] = [];
for (const prevalencePct of [1, 2, 5, 10])
  for (const sensitivityPct of [80, 90, 95, 99])
    for (const fprPct of [1, 2, 5, 10]) T5_PARAMS.push({ prevalencePct, sensitivityPct, fprPct });

const bayes = ({ prevalencePct, sensitivityPct, fprPct }: T5P): Rat => {
  const pi = r(prevalencePct, 100);
  const tp = mul(r(sensitivityPct, 100), pi);
  return div(tp, add(tp, mul(r(fprPct, 100), sub(ONE, pi))));
};

const T5: Template<T5P> = {
  id: 'T5',
  topic: 'bayes',
  level: 2,
  isProbability: true,
  params: T5_PARAMS,
  answer: bayes,
  prompt: (p) =>
    `A disease affects ${pct(p.prevalencePct)} of people. A test detects it in ${pct(p.sensitivityPct)} of sick people and gives a false positive for ${pct(p.fprPct)} of healthy people. A random person tests positive. What is the probability they have the disease?`,
  solution: (p) => {
    const sick = 100 * p.prevalencePct;
    const tp = (sick * p.sensitivityPct) / 100;
    const fp = ((10000 - sick) * p.fprPct) / 100;
    return [
      `In 10,000 people: ${sick} are sick and ${tp} of them test positive.`,
      `${10000 - sick} are healthy and ${fp} of them test positive.`,
      `P(sick | positive) = ${tp}/(${tp} + ${fp}) = ${show(bayes(p))} ≈ ${approx(bayes(p))}.`,
    ];
  },
  misconceptions: (p) => [
    { tag: 'sensitivity_as_answer', value: r(p.sensitivityPct, 100) },
    { tag: 'one_minus_false_positive', value: sub(ONE, r(p.fprPct, 100)) },
    { tag: 'joint_not_conditional', value: mul(r(p.sensitivityPct, 100), r(p.prevalencePct, 100)) },
  ],
};

// ---------------------------------------------------------------- T6 E[max of two dice]
const expectedMax = (n: number): Rat =>
  r(
    range(1, n).reduce((acc, k) => acc + k * (2 * k - 1), 0),
    n * n,
  );

const T6: Template<{ faces: number }> = {
  id: 'T6',
  topic: 'expected_value',
  level: 2,
  isProbability: false,
  params: [4, 6, 8, 10, 12, 20].map((faces) => ({ faces })),
  answer: ({ faces }) => expectedMax(faces),
  prompt: ({ faces }) =>
    `Two fair ${faces}-sided dice (faces 1 to ${faces}) are rolled. What is the expected value of the larger result?`,
  solution: ({ faces }) => [
    `max ≤ k means both dice ≤ k: P = (k/${faces})².`,
    `So P(max = k) = (k² − (k − 1)²)/${faces * faces} = (2k − 1)/${faces * faces}.`,
    `E = Σ k(2k − 1)/${faces * faces} = ${show(expectedMax(faces))} ≈ ${approx(expectedMax(faces))}.`,
  ],
  misconceptions: ({ faces }) => [
    { tag: 'one_die_mean', value: r(faces + 1, 2) },
    { tag: 'min_instead_of_max', value: sub(r(faces + 1), expectedMax(faces)) },
    { tag: 'largest_face', value: r(faces) },
  ],
};

// ---------------------------------------------------------------- T7 counting poker hands
// rank choice × suit choice; `symmetry` = ways to order equal-size rank groups (forgetting it overcounts).
const T7_HANDS = {
  one_pair: {
    text: 'exactly one pair',
    ranks: 13n * binomial(12, 3),
    suits: binomial(4, 2) * 4n ** 3n,
    symmetry: 6n,
  },
  two_pair: {
    text: 'two pair',
    ranks: binomial(13, 2) * 11n,
    suits: binomial(4, 2) ** 2n * 4n,
    symmetry: 2n,
  },
  three_of_a_kind: {
    text: 'three of a kind (and no pair)',
    ranks: 13n * binomial(12, 2),
    suits: binomial(4, 3) * 4n ** 2n,
    symmetry: 2n,
  },
  full_house: {
    text: 'a full house',
    ranks: 13n * 12n,
    suits: binomial(4, 3) * binomial(4, 2),
    symmetry: 1n,
  },
  four_of_a_kind: { text: 'four of a kind', ranks: 13n * 12n, suits: 4n, symmetry: 1n },
} as const;
type T7Hand = keyof typeof T7_HANDS;

const T7: Template<{ hand: T7Hand }> = {
  id: 'T7',
  topic: 'combinatorics',
  level: 3,
  isProbability: false,
  params: (Object.keys(T7_HANDS) as T7Hand[]).map((hand) => ({ hand })),
  answer: ({ hand }) => r(T7_HANDS[hand].ranks * T7_HANDS[hand].suits),
  prompt: ({ hand }) =>
    `How many 5-card hands from a standard 52-card deck contain ${T7_HANDS[hand].text}?`,
  solution: ({ hand }) => {
    const h = T7_HANDS[hand];
    return [
      `Choose the ranks: ${h.ranks} ways (equal-size groups are unordered).`,
      `Choose the suits for those ranks: ${h.suits} ways.`,
      `Total = ${h.ranks} × ${h.suits} = ${h.ranks * h.suits}.`,
    ];
  },
  misconceptions: ({ hand }) => {
    const h = T7_HANDS[hand];
    return [
      { tag: 'ordered_rank_groups', value: r(h.ranks * h.symmetry * h.suits) },
      { tag: 'ignored_suits', value: r(h.ranks) },
      { tag: 'all_suits_any', value: r(h.ranks * 4n ** 5n) },
    ];
  },
};

// ---------------------------------------------------------------- T8 distinct faces
const T8: Template<{ n: number }> = {
  id: 'T8',
  topic: 'linearity',
  level: 3,
  isProbability: false,
  params: range(2, 7).map((n) => ({ n })),
  answer: ({ n }) => mul(r(6), sub(ONE, pow(r(5, 6), n))),
  prompt: ({ n }) =>
    `A fair die is rolled ${n} times. What is the expected number of distinct faces that appear?`,
  solution: ({ n }) => [
    'Let I_f = 1 if face f appears. Distinct faces = Σ I_f over the 6 faces.',
    `By linearity, E = 6·P(a given face appears) = 6·(1 − (5/6)^${n}).`,
    `E = ${show(mul(r(6), sub(ONE, pow(r(5, 6), n))))} ≈ ${approx(mul(r(6), sub(ONE, pow(r(5, 6), n))))}.`,
  ],
  misconceptions: ({ n }) => [
    { tag: 'number_of_rolls', value: r(n) },
    { tag: 'complement_only', value: mul(r(6), pow(r(5, 6), n)) },
    { tag: 'all_same_face_complement', value: mul(r(6), sub(ONE, pow(r(1, 6), n))) },
  ],
};

// ---------------------------------------------------------------- T9 hypergeometric
type T9P = { red: number; blue: number; draw: number; k: number };
const T9_PARAMS: T9P[] = [];
for (const red of range(3, 8))
  for (const blue of range(3, 8))
    for (const draw of range(2, 5))
      for (const k of range(Math.max(1, draw - blue), Math.min(draw, red)))
        T9_PARAMS.push({ red, blue, draw, k });

const hyper = ({ red, blue, draw, k }: T9P): Rat =>
  r(binomial(red, k) * binomial(blue, draw - k), binomial(red + blue, draw));

const T9: Template<T9P> = {
  id: 'T9',
  topic: 'hypergeometric',
  level: 2,
  isProbability: true,
  params: T9_PARAMS,
  answer: hyper,
  prompt: (p) =>
    `An urn holds ${p.red} red and ${p.blue} blue balls. You draw ${p.draw} without replacement. What is the probability that exactly ${p.k} ${p.k === 1 ? 'is' : 'are'} red?`,
  solution: (p) => [
    `Equally likely draws: C(${p.red + p.blue}, ${p.draw}) = ${binomial(p.red + p.blue, p.draw)}.`,
    `Favourable: C(${p.red}, ${p.k})·C(${p.blue}, ${p.draw - p.k}) = ${binomial(p.red, p.k) * binomial(p.blue, p.draw - p.k)}.`,
    `P = ${show(hyper(p))} ≈ ${approx(hyper(p))}.`,
  ],
  misconceptions: (p) => {
    const q = r(p.red, p.red + p.blue);
    return [
      {
        tag: 'with_replacement',
        value: mul(r(binomial(p.draw, p.k)), mul(pow(q, p.k), pow(sub(ONE, q), p.draw - p.k))),
      },
      { tag: 'one_order_only', value: div(hyper(p), r(binomial(p.draw, p.k))) },
      { tag: 'red_share', value: q },
    ];
  },
};

// ---------------------------------------------------------------- T10 one optional reroll
/** EV when keeping the first roll iff it is ≥ t. */
const rerollEv = (n: number, t: number): Rat =>
  div(add(r(range(t, n).reduce((a, v) => a + v, 0)), mul(r(t - 1), r(n + 1, 2))), r(n));
/** Keep exactly when the first roll beats the reroll's mean (n + 1)/2. */
const rerollThreshold = (n: number): number => Math.floor((n + 1) / 2) + 1;

const T10: Template<{ faces: number }> = {
  id: 'T10',
  topic: 'optimal_stopping',
  level: 3,
  isProbability: false,
  params: [4, 6, 8, 10, 12, 20].map((faces) => ({ faces })),
  answer: ({ faces }) => rerollEv(faces, rerollThreshold(faces)),
  prompt: ({ faces }) =>
    `You roll a fair ${faces}-sided die (faces 1 to ${faces}). You may reroll once, and must then keep the second roll. With the best strategy, what is your expected result?`,
  solution: ({ faces }) => {
    const t = rerollThreshold(faces);
    return [
      `A reroll is worth ${show(r(faces + 1, 2))} on average, so keep the first roll exactly when it is ≥ ${t}.`,
      `EV = P(keep)·E[roll | keep] + P(reroll)·${show(r(faces + 1, 2))}.`,
      `EV = ${show(rerollEv(faces, t))} ≈ ${approx(rerollEv(faces, t))}.`,
    ];
  },
  misconceptions: ({ faces }) => [
    { tag: 'no_reroll_value', value: r(faces + 1, 2) },
    { tag: 'threshold_off_by_one', value: rerollEv(faces, rerollThreshold(faces) + 1) },
    { tag: 'largest_face', value: r(faces) },
  ],
};

// ---------------------------------------------------------------- T11 coupon collector
const T11: Template<{ n: number }> = {
  id: 'T11',
  topic: 'coupon_collector',
  level: 4,
  isProbability: false,
  params: range(2, 12).map((n) => ({ n })),
  answer: ({ n }) => mul(r(n), harmonic(n)),
  prompt: ({ n }) =>
    `A fair ${n}-sided die (faces 1 to ${n}) is rolled until every face has appeared at least once. What is the expected number of rolls?`,
  solution: ({ n }) => [
    `With k faces seen, a new face appears with probability (${n} − k)/${n}, so that stage takes ${n}/(${n} − k) rolls on average.`,
    `E = Σ ${n}/(${n} − k) for k = 0..${n - 1} = ${n}·H_${n}.`,
    `E = ${show(mul(r(n), harmonic(n)))} ≈ ${approx(mul(r(n), harmonic(n)))}.`,
  ],
  misconceptions: ({ n }) => [
    { tag: 'number_of_faces', value: r(n) },
    { tag: 'harmonic_only', value: harmonic(n) },
    { tag: 'triangular_sum', value: r((n * (n + 1)) / 2) },
  ],
};

// ---------------------------------------------------------------- T12 conditional (children)
type T12P = { children: number; condition: 'at_least_one_boy' | 'eldest_is_boy' };
const T12_TEXT: Record<T12P['condition'], string> = {
  at_least_one_boy: 'at least one of them is a boy',
  eldest_is_boy: 'the eldest is a boy',
};
const t12Answer = ({ children, condition }: T12P): Rat =>
  condition === 'at_least_one_boy' ? r(1, 2 ** children - 1) : r(1, 2 ** (children - 1));

const T12: Template<T12P> = {
  id: 'T12',
  topic: 'conditional',
  level: 2,
  isProbability: true,
  params: [2, 3].flatMap((children) =>
    (['at_least_one_boy', 'eldest_is_boy'] as const).map((condition) => ({ children, condition })),
  ),
  answer: t12Answer,
  prompt: (p) =>
    `A family has ${p.children} children. Each is independently a boy or a girl with probability 1/2. You learn that ${T12_TEXT[p.condition]}. What is the probability that all ${p.children} are boys?`,
  solution: (p) =>
    p.condition === 'at_least_one_boy'
      ? [
          `There are 2^${p.children} = ${2 ** p.children} equally likely families; only the all-girl one is ruled out.`,
          `${2 ** p.children - 1} remain and exactly one is all boys: P = ${show(t12Answer(p))}.`,
        ]
      : [
          `Knowing the eldest is a boy says nothing about the other ${p.children - 1}.`,
          `P(all boys) = (1/2)^${p.children - 1} = ${show(t12Answer(p))}.`,
        ],
  misconceptions: (p) => [
    p.condition === 'at_least_one_boy'
      ? { tag: 'treated_as_eldest', value: r(1, 2 ** (p.children - 1)) }
      : { tag: 'at_least_one_confusion', value: r(1, 2 ** p.children - 1) },
    { tag: 'unconditional', value: r(1, 2 ** p.children) },
    { tag: 'one_half', value: r(1, 2) },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- heterogeneous parameter types
export type AnyTemplate = Template<any>;

export const TEMPLATES: Readonly<Record<TemplateId, AnyTemplate>> = {
  T1,
  T2,
  T3,
  T4,
  T5,
  T6,
  T7,
  T8,
  T9,
  T10,
  T11,
  T12,
};

export const TEMPLATE_IDS = Object.keys(TEMPLATES) as TemplateId[];

export function templatesAtLevel(level: Level): TemplateId[] {
  return TEMPLATE_IDS.filter((id) => TEMPLATES[id].level === level);
}
