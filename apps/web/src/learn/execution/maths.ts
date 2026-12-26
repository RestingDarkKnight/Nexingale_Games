/** Sums for part 18: quotes against better informed people, inventory, impact, schedules, pairs. */
import { gaussian, seeded } from '@/journeys/maths';

const mean = (xs: readonly number[]) => xs.reduce((s, x) => s + x, 0) / xs.length;
export const spreadOf = (xs: readonly number[]) => {
  const m = mean(xs);
  return Math.sqrt(mean(xs.map((x) => (x - m) ** 2)));
};

/** Glosten and Milgrom: bid and ask when the value is high with chance p, and a share of traders knows it. */
export function quotes(p: number, informed: number, low = 90, high = 110) {
  const noise = (1 - informed) / 2;
  const buyUp = informed + noise;
  const afterBuy = (p * buyUp) / (p * buyUp + (1 - p) * noise);
  const afterSell = (p * noise) / (p * noise + (1 - p) * buyUp);
  return {
    ask: low + (high - low) * afterBuy,
    bid: low + (high - low) * afterSell,
    afterBuy,
    afterSell,
  };
}
export interface Quote {
  readonly bid: number;
  readonly ask: number;
  readonly buy: boolean;
}
export function learnFromTrades(informed: number, high: boolean, n: number, seed: number): Quote[] {
  const draw = seeded(seed);
  let p = 0.5;
  return Array.from({ length: n }, () => {
    const q = quotes(p, informed);
    const buy = draw() < informed ? high : draw() < 0.5;
    p = buy ? q.afterBuy : q.afterSell;
    return { bid: q.bid, ask: q.ask, buy };
  });
}

/** Kyle: price moves lambda per share, the one who knows trades beta per rupee of error. */
export const kyle = (valueSd: number, noiseSd: number) => ({
  lambda: valueSd / (2 * noiseSd),
  beta: noiseSd / valueSd,
  profit: (valueSd * noiseSd) / 2,
});
/** Total orders seen by the market maker, and value less last price. */
export function kyleRounds(valueSd: number, noiseSd: number, n: number, seed: number) {
  const draw = seeded(seed);
  const { beta } = kyle(valueSd, noiseSd);
  return Array.from({ length: n }, () => {
    const v = valueSd * gaussian(draw);
    return [beta * v + noiseSd * gaussian(draw), v] as const;
  });
}

export interface Maker {
  readonly vol: number;
  readonly fear: number;
  /** Fills per day at the mid. */
  readonly hits: number;
  /** How fast fills fall with distance. */
  readonly decay: number;
}
export const BASE: Maker = { vol: 2, fear: 0.1, hits: 140, decay: 1.5 };

export const reservation = (mid: number, held: number, fear: number, vol: number, left: number) =>
  mid - held * fear * vol * vol * left;
/** Twice the best distance from the reservation price, from the chance of a fill alone. */
export const fillSpread = (fear: number, decay: number) =>
  fear > 0 ? (2 / fear) * Math.log(1 + fear / decay) : 2 / decay;

export interface MakerStep {
  readonly mid: number;
  readonly bid: number;
  readonly ask: number;
  readonly held: number;
  readonly worth: number;
}
/** A day of Avellaneda and Stoikov. `lean` false quotes evenly around the mid. */
export function makerDay(m: Maker, lean: boolean, seed: number, steps = 200): MakerStep[] {
  const draw = seeded(seed);
  const dt = 1 / steps;
  const half = fillSpread(m.fear, m.decay) / 2;
  let mid = 100;
  let held = 0;
  let cash = 0;
  const out: MakerStep[] = [];
  for (let i = 0; i <= steps; i++) {
    const centre = lean ? reservation(mid, held, m.fear, m.vol, 1 - i * dt) : mid;
    const [bid, ask] = [centre - half, centre + half];
    out.push({ mid, bid, ask, held, worth: cash + held * mid });
    const chance = (far: number) => Math.min(m.hits * Math.exp(-m.decay * far) * dt, 1);
    const [u, v] = [draw(), draw()];
    if (u < chance(mid - bid)) {
      held++;
      cash -= bid;
    }
    if (v < chance(ask - mid)) {
      held--;
      cash += ask;
    }
    mid += m.vol * Math.sqrt(dt) * gaussian(draw);
  }
  return out;
}
export function makerDays(m: Maker, lean: boolean, n: number) {
  const ends = Array.from({ length: n }, (_, s) => makerDay(m, lean, s + 1).at(-1));
  const worth = ends.map((e) => e?.worth ?? 0);
  const held = ends.map((e) => e?.held ?? 0);
  return { gain: mean(worth), risk: spreadOf(worth), heldRisk: spreadOf(held) };
}

/** A maker with a fixed spread, in paise. Informed trades come before a move of `jump` their way. */
export function account(half: number, informed: number, jump: number, n: number, seed: number) {
  const draw = seeded(seed);
  let earned = 0;
  let lost = 0;
  const out = [{ earned, lost, net: 0 }];
  for (let i = 0; i < n; i++) {
    earned += half;
    if (draw() < informed) lost += jump;
    out.push({ earned, lost: -lost, net: earned - lost });
  }
  return out;
}

/** Square root law: impact as a share of the price. */
export const rootImpact = (daily: number, part: number, y = 1) => y * daily * Math.sqrt(part);

/** Price path when each trade’s push fades like a power of time. The order is worked over `work` steps. */
export function propagate(fade: number, work: number, total: number): number[] {
  const push = (age: number) => (1 + age) ** -fade;
  const out = [0];
  for (let t = 1; t <= total; t++) {
    let p = 0;
    for (let s = 1; s <= Math.min(t, work); s++) p += push(t - s);
    out.push(p);
  }
  return out;
}

/** What is left to sell at time t of a day of length one, for urgency k. Almgren and Chriss. */
export const leftOver = (t: number, k: number) =>
  k < 1e-6 ? 1 - t : Math.sinh(k * (1 - t)) / Math.sinh(k);
export interface Job {
  /** Rupees to sell, in crore. */
  readonly size: number;
  /** Cost in crore of selling v crore a day is `press` times v squared, per day. */
  readonly press: number;
  readonly daily: number;
}
export const JOB: Job = { size: 50, press: 6e-5, daily: 0.02 };
/** Mean cost and standard deviation in crore, and the price of variance that makes k the best choice. */
export function plan({ size, press, daily }: Job, k: number) {
  const speed =
    k < 1e-6 ? 1 : ((k * k) / (2 * Math.sinh(k) ** 2)) * (1 + Math.sinh(2 * k) / (2 * k));
  const held = k < 1e-6 ? 1 / 3 : (Math.sinh(2 * k) / (2 * k) - 1) / (2 * Math.sinh(k) ** 2);
  return {
    cost: press * size * size * speed,
    risk: daily * size * Math.sqrt(held),
    fear: (press * k * k) / (daily * daily),
  };
}
/** One day of selling to that plan: shortfall in crore. */
export function sellDay(job: Job, k: number, seed: number, steps = 100) {
  const draw = seeded(seed);
  let move = 0;
  let loss = 0;
  const path = [0];
  for (let i = 0; i < steps; i++) {
    const [a, b] = [leftOver(i / steps, k), leftOver((i + 1) / steps, k)];
    const sold = job.size * (a - b);
    loss += job.press * sold * sold * steps;
    move += (job.daily * gaussian(draw)) / Math.sqrt(steps);
    loss -= job.size * b * move - job.size * b * (path.at(-1) ?? 0);
    path.push(move);
  }
  return { loss, path };
}

/** A gap that is pulled home at speed k, with noise. Units of its own standard deviation. */
export function gap(halfLife: number, days: number, seed: number): number[] {
  const draw = seeded(seed);
  const a = 2 ** (-1 / halfLife);
  const out = [gaussian(draw)];
  for (let i = 1; i < days; i++)
    out.push(a * (out[i - 1] ?? 0) + Math.sqrt(1 - a * a) * gaussian(draw));
  return out;
}
/** Bets one unit against the gap beyond `enter`, closes at zero. Cost per trade of one unit. */
export function tradeGap(path: readonly number[], enter: number, cost: number) {
  let held = 0;
  let sum = 0;
  let trades = 0;
  const out = [0];
  path.forEach((x, i) => {
    if (i > 0) {
      sum += held * (x - (path[i - 1] ?? 0));
      out.push(sum);
    }
    let want = held;
    if (held === 0 && Math.abs(x) > enter) want = -Math.sign(x);
    else if (held !== 0 && held * x >= 0) want = 0;
    if (want !== held) {
      sum -= cost * Math.abs(want - held);
      if (want !== 0) trades++;
      held = want;
    }
  });
  return { path: out, trades };
}
/** Yearly Sharpe ratio of holding minus the gap at all times, without costs. */
export const gapSharpe = (halfLife: number) => Math.sqrt((Math.LN2 / halfLife / 2) * 252);

export interface Prices {
  readonly callBid: number;
  readonly callAsk: number;
  readonly putBid: number;
  readonly putAsk: number;
  readonly stockBid: number;
  readonly stockAsk: number;
}
/** Sure profit now from put–call parity, crossing every spread. `cash` is the worth today of the strike. */
export const parity = (p: Prices, cash: number) => ({
  /** Buy the share, sell the call, buy the put. */
  conversion: p.callBid - p.putAsk - p.stockAsk + cash,
  /** The mirror image. */
  reversal: p.putBid + p.stockBid - p.callAsk - cash,
});

export interface Lies {
  /** The signal already knows the close at which it trades. */
  readonly peek: boolean;
  /** No cost is paid. */
  readonly free: boolean;
  /** The best of twenty rules is shown. */
  readonly best: boolean;
}
export const YEARS = 4;
/** Pure noise, traded by “mean of the last w days” rules. The last year was not used to choose. */
export function backTest(lies: Lies, seed: number) {
  const draw = seeded(seed);
  const days = (YEARS + 1) * 252;
  const r = Array.from({ length: days + 25 }, () => 0.01 * gaussian(draw));
  const run = (w: number) => {
    let sum = 0;
    let held = 0;
    const path = [0];
    for (let i = 25; i < days + 25; i++) {
      const to = lies.peek ? i + 1 : i;
      const want = Math.sign(r.slice(to - w, to).reduce((s, x) => s + x, 0));
      sum += want * (r[i] ?? 0) - (lies.free ? 0 : 0.0005 * Math.abs(want - held));
      held = want;
      path.push(sum);
    }
    return path;
  };
  const cut = YEARS * 252;
  const runs = (lies.best ? Array.from({ length: 20 }, (_, i) => i + 2) : [10]).map(run);
  const path = runs.reduce((a, b) => ((b[cut] ?? 0) > (a[cut] ?? 0) ? b : a));
  const sharpe = (xs: readonly number[]) => {
    const d = xs.slice(1).map((x, i) => x - (xs[i] ?? 0));
    return (mean(d) / spreadOf(d)) * Math.sqrt(252);
  };
  return { path, cut, before: sharpe(path.slice(0, cut + 1)), after: sharpe(path.slice(cut)) };
}
/** Rough size of the best of n worthless Sharpe ratios, each measured over some years. */
export const luck = (n: number, years: number) => Math.sqrt((2 * Math.log(n)) / years);

/** Volatility when makers widen with its square: x = news + echo x². None beyond the edge. */
export const stormy = (news: number, echo: number): number | undefined => {
  const d = 1 - 4 * news * echo;
  return d < 0 ? undefined : (1 - Math.sqrt(d)) / (2 * echo);
};

/** A day in which makers step back when prices move, and one large seller comes from minute 60 to 90. */
export function flashDay(fearful: number, sale: number, halt: boolean, seed: number) {
  const draw = seeded(seed);
  let price = 0;
  let nerves = 0.8;
  let closed = 0;
  let halts = 0;
  let last = 0;
  const out: { price: number; depth: number; closed: boolean }[] = [];
  for (let i = 0; i < 240; i++) {
    const depth = 1 / (1 + fearful * Math.max(nerves - 0.8, 0));
    out.push({ price, depth, closed: closed > 0 });
    if (closed > 0) {
      closed--;
      nerves = 0.8 + (nerves - 0.8) * 0.7;
      continue;
    }
    const selling = i >= 60 && i < 90 ? sale : 0;
    const move = (0.05 * gaussian(draw) - 0.05 * selling) / depth - 0.06 * price;
    price = Math.max(price + move, -30);
    nerves = 0.8 * nerves + 0.2 * Math.min(Math.abs(move) / 0.05, 60);
    if (halt && price < last - 2) {
      closed = 10;
      halts++;
      last = price;
    }
  }
  return { path: out, halts, low: Math.min(...out.map((o) => o.price)) };
}
