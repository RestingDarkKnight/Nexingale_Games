/**
 * Make Me a Market maths (GDD 03 §6–§7).
 *
 * Fair value and variance are exact rationals (they feed the accounting identities and the
 * noise fill rule). Distributions of V and the expected value of a quote are doubles: the
 * benchmark searches thousands of quotes per round, and the oracle checks them to 1e-9.
 */
import { add, mul, rat, sub, toNumber, type Rat } from '../../core/rational';

/** Card values A = 1 … K = 13, four of each. */
export const CARD_VALUES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13] as const;
const DECK_TOTAL = 364;

/** Deck index 0..51 → value 1..13 (four suits per value, suit = index mod 4). */
export const cardValue = (index: number): number => Math.floor(index / 4) + 1;
export const cardSuit = (index: number): number => index % 4;

/** counts[v] for v = 1..13 after removing the revealed values (index 0 unused). */
export function remainingCounts(revealed: readonly number[]): number[] {
  const counts = Array<number>(14).fill(4);
  counts[0] = 0;
  for (const v of revealed) counts[v] = (counts[v] ?? 0) - 1;
  return counts;
}

export interface Info {
  /** F = E[V | cards], exact. */
  readonly fair: Rat;
  /** Var[V | cards] with the finite-population correction, exact. */
  readonly variance: Rat;
  readonly sigma: number;
  /** Noise tolerance U = σ rounded to the nearest 0.5 (at least 0.5). */
  readonly u: number;
}

/** GDD 03 §6: F = S_k + m·μ, Var = m·σ²_rem·(M − m)/(M − 1). */
export function cardInfo(revealed: readonly number[], n: number): Info {
  const counts = remainingCounts(revealed);
  const big = 52 - revealed.length;
  const shown = revealed.reduce((s, v) => s + v, 0);
  const left = n - revealed.length;
  const mu = rat(DECK_TOTAL - shown, big);
  let sq = 0;
  for (const v of CARD_VALUES) sq += (counts[v] ?? 0) * v * v;
  const varPop = sub(rat(sq, big), mul(mu, mu));
  const fair = add(rat(shown), mul(rat(left), mu));
  const variance =
    big > 1 && left > 0 ? mul(mul(rat(left), varPop), rat(big - left, big - 1)) : rat(0);
  const sigma = Math.sqrt(toNumber(variance));
  return { fair, variance, sigma, u: Math.max(0.5, Math.round(sigma * 2) / 2) };
}

/** A distribution of V as parallel arrays, values ascending. */
export interface Pmf {
  readonly values: readonly number[];
  readonly probs: readonly number[];
}

/** Exact pmf (as doubles) of V = shown + sum of `left` cards drawn without replacement. */
export function valuePmf(revealed: readonly number[], n: number): Pmf {
  const counts = remainingCounts(revealed);
  const left = n - revealed.length;
  const shown = revealed.reduce((s, v) => s + v, 0);
  // ways[j][s]: number of ways to choose j cards with sum s
  let ways: Map<number, number>[] = [new Map([[0, 1]])];
  for (const v of CARD_VALUES) {
    const c = counts[v] ?? 0;
    const next = Array.from({ length: left + 1 }, () => new Map<number, number>());
    for (let j = 0; j < ways.length; j++) {
      const row = ways[j];
      if (!row) continue;
      for (let k = 0, comb = 1; k <= Math.min(c, left - j); k++) {
        const tgt = next[j + k];
        if (tgt) for (const [s, w] of row) tgt.set(s + k * v, (tgt.get(s + k * v) ?? 0) + w * comb);
        comb = (comb * (c - k)) / (k + 1);
      }
    }
    ways = next;
  }
  const last = ways[left] ?? new Map<number, number>();
  const total = [...last.values()].reduce((s, w) => s + w, 0);
  const keys = [...last.keys()].sort((x, y) => x - y);
  return { values: keys.map((s) => s + shown), probs: keys.map((s) => (last.get(s) ?? 0) / total) };
}

export interface Market {
  readonly alpha: number;
  readonly limit: number;
  readonly arrivals: number;
}

export interface Quote {
  readonly bid: number;
  readonly ask: number;
}

const clip01 = (x: number) => Math.min(1, Math.max(0, x));

/** Noise fill probabilities π_a, π_b (GDD 03 §4), from the card-based fair value F. */
export function fillProbs(fair: number, u: number, q: Quote): { pa: number; pb: number } {
  return { pa: clip01(1 - (q.ask - fair) / u), pb: clip01(1 - (fair - q.bid) / u) };
}

export type Outcome = 'buy' | 'sell' | 'pass';

/**
 * P(arrival outcome | V = v) given the quote and the inventory just before it (GDD 03 §7).
 * "buy" means the customer bought (the player sold at the ask).
 */
export function likelihood(
  v: number,
  outcome: Outcome,
  q: Quote,
  invBefore: number,
  fair: number,
  u: number,
  mk: Market,
): number {
  const canSell = invBefore - 1 >= -mk.limit;
  const canBuy = invBefore + 1 <= mk.limit;
  const { pa, pb } = fillProbs(fair, u, q);
  const lBuy = canSell ? mk.alpha * (v > q.ask ? 1 : 0) + ((1 - mk.alpha) / 2) * pa : 0;
  const lSell = canBuy ? mk.alpha * (v < q.bid ? 1 : 0) + ((1 - mk.alpha) / 2) * pb : 0;
  return outcome === 'buy' ? lBuy : outcome === 'sell' ? lSell : 1 - lBuy - lSell;
}

/** Reweights a pmf by per-value likelihoods and renormalises. */
export function reweight(pmf: Pmf, weight: (v: number) => number): Pmf {
  const raw = pmf.probs.map((p, i) => p * weight(pmf.values[i] ?? 0));
  const z = raw.reduce((s, x) => s + x, 0);
  if (!(z > 0)) return pmf;
  return { values: pmf.values, probs: raw.map((x) => x / z) };
}

export const pmfMean = (pmf: Pmf): number =>
  pmf.probs.reduce((s, p, i) => s + p * (pmf.values[i] ?? 0), 0);

/**
 * Exact expected settlement P&L of one round of fills against quote q, starting at inventory
 * `inv0`, conditioning on each value of V and running the inventory Markov chain over the
 * arrivals (GDD 03 §7). With the flow posterior as `pmf` this is EV_t.
 */
export function roundEv(
  pmf: Pmf,
  fair: number,
  u: number,
  q: Quote,
  inv0: number,
  mk: Market,
): number {
  const { pa, pb } = fillProbs(fair, u, q);
  const L = mk.limit;
  const al = mk.alpha;
  const half = (1 - al) / 2;
  const size = 2 * L + 1;
  let dist = new Float64Array(size);
  let nd = new Float64Array(size);
  // Under each v, the P&L of a sale at the ask is a − v and of a purchase at the bid is v − b.
  // E_v[sum of fills] = (a − v)·E[#sells | v] + (v − b)·E[#buys | v]; only the informed side
  // depends on v, so run one chain per distinct "regime" of v: above ask, below bid, between.
  let total = 0;
  const regimes = [
    { informed: 'sell' as const, w: 0, mean: 0 },
    { informed: 'buy' as const, w: 0, mean: 0 },
    { informed: 'none' as const, w: 0, mean: 0 },
  ];
  for (let i = 0; i < pmf.values.length; i++) {
    const v = pmf.values[i] ?? 0;
    const p = pmf.probs[i] ?? 0;
    const r = v > q.ask ? regimes[0] : v < q.bid ? regimes[1] : regimes[2];
    if (!r) continue;
    r.w += p;
    r.mean += p * v;
  }
  for (const r of regimes) {
    if (r.w === 0) continue;
    const vBar = r.mean / r.w;
    dist.fill(0);
    dist[inv0 + L] = 1;
    let sells = 0;
    let buys = 0;
    for (let k = 0; k < mk.arrivals; k++) {
      nd.fill(0);
      for (let j = 0; j < size; j++) {
        const pI = dist[j] ?? 0;
        if (pI === 0) continue;
        const canSell = j - 1 >= 0;
        const canBuy = j + 1 < size;
        let stay = 0;
        // informed
        if (r.informed === 'sell' && canSell) {
          nd[j - 1] = (nd[j - 1] ?? 0) + pI * al;
          sells += pI * al;
        } else if (r.informed === 'buy' && canBuy) {
          nd[j + 1] = (nd[j + 1] ?? 0) + pI * al;
          buys += pI * al;
        } else stay += al;
        // noise buyer lifts the ask
        if (canSell) {
          nd[j - 1] = (nd[j - 1] ?? 0) + pI * half * pa;
          sells += pI * half * pa;
          stay += half * (1 - pa);
        } else stay += half;
        // noise seller hits the bid
        if (canBuy) {
          nd[j + 1] = (nd[j + 1] ?? 0) + pI * half * pb;
          buys += pI * half * pb;
          stay += half * (1 - pb);
        } else stay += half;
        nd[j] = (nd[j] ?? 0) + pI * stay;
      }
      [dist, nd] = [nd, dist];
    }
    // the fill counts do not depend on v within a regime, so E[P&L] uses the regime mean of v
    total += r.w * (sells * (q.ask - vBar) + buys * (vBar - q.bid));
  }
  return total;
}

/** Whether (bid, ask) passes the GDD 03 §11 price checks for a round with tolerance u. */
export function quoteError(q: Quote, u: number, n: number): string | null {
  if (!Number.isInteger(q.bid * 2) || !Number.isInteger(q.ask * 2)) return 'E_TICK';
  if (!(q.bid < q.ask)) return 'E_CROSSED';
  if (q.ask - q.bid > 2 * u) return 'E_TOO_WIDE';
  if (q.bid < 0 || q.ask > 13 * n + 5) return 'E_RANGE';
  return null;
}

export interface Best extends Quote {
  readonly ev: number;
}

/**
 * Benchmark: the best valid quote on the 0.5 tick grid (GDD 03 §8). The search covers every
 * valid width at every bid in [min V − W, max V + W]; a quote entirely outside that band is
 * beaten by moving it towards the support of V.
 */
export function bestQuote(
  pmf: Pmf,
  fair: number,
  u: number,
  inv0: number,
  mk: Market,
  n: number,
): Best {
  const w = 2 * u;
  const lo = Math.max(0, Math.floor(((pmf.values[0] ?? 0) - w) * 2) / 2);
  const hi = Math.ceil(((pmf.values.at(-1) ?? 0) + w) * 2) / 2;
  let best: Best = { bid: lo, ask: lo + 0.5, ev: -Infinity };
  for (let b = lo; b <= hi; b += 0.5) {
    for (let a = b + 0.5; a <= b + w && a <= 13 * n + 5; a += 0.5) {
      const ev = roundEv(pmf, fair, u, { bid: b, ask: a }, inv0, mk);
      if (ev > best.ev + 1e-12) best = { bid: b, ask: a, ev };
    }
  }
  return best;
}

/** A 0.5-tick price as an exact rational. */
export const ratOf = (x: number): Rat => {
  if (!Number.isInteger(x * 2)) throw new RangeError('price is not on the 0.5 tick');
  return rat(x * 2, 2);
};
