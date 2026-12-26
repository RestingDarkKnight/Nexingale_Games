/**
 * The three coding steps of the Black–Scholes course. They are listed with the Desk’s problems and use the
 * same judge.
 */
import type { CodeProblem } from './code-problems';

export const BLACK_SCHOLES_CODE: readonly CodeProblem[] = [
  {
    id: 'bs-call',
    title: 'The Black–Scholes formula',
    level: 2,
    fn: 'bsCall',
    prompt:
      'Return the price of a call. Rates and volatility are per year, time is in years. N(x) is written for you.',
    starter: `// N(x): the normal distribution function, by Simpson's rule.
function N(x) {
  const f = (y) => Math.exp((-y * y) / 2) / Math.sqrt(2 * Math.PI);
  const n = 400, h = x / n;
  let sum = f(0) + f(x);
  for (let i = 1; i < n; i++) sum += (i % 2 ? 4 : 2) * f(i * h);
  return 0.5 + (sum * h) / 3;
}

function bsCall(s, k, r, vol, t) {
  
}
`,
    tests: [
      { args: [100, 100, 0.05, 0.2, 1], expected: 10.450583572185565 },
      { args: [210, 200, 0.08, 0.25, 0.25], expected: 18.589562236978992 },
      { args: [80, 100, 0.05, 0.2, 1], expected: 1.8594195728121772 },
      { args: [100, 100, 0, 0.4, 0.5], expected: 11.246291601828489 },
    ],
    solution: `// N(x): the normal distribution function, by Simpson's rule.
function N(x) {
  const f = (y) => Math.exp((-y * y) / 2) / Math.sqrt(2 * Math.PI);
  const n = 400, h = x / n;
  let sum = f(0) + f(x);
  for (let i = 1; i < n; i++) sum += (i % 2 ? 4 : 2) * f(i * h);
  return 0.5 + (sum * h) / 3;
}

function bsCall(s, k, r, vol, t) {
  const sd = vol * Math.sqrt(t);
  const d1 = (Math.log(s / k) + (r + (vol * vol) / 2) * t) / sd;
  return s * N(d1) - k * Math.exp(-r * t) * N(d1 - sd);
}
`,
    py: {
      fn: 'bs_call',
      starter: `from math import erf, exp, log, sqrt

def N(x):
    return (1 + erf(x / sqrt(2))) / 2

def bs_call(s, k, r, vol, t):
    pass
`,
      solution: `from math import erf, exp, log, sqrt

def N(x):
    return (1 + erf(x / sqrt(2))) / 2

def bs_call(s, k, r, vol, t):
    sd = vol * sqrt(t)
    d1 = (log(s / k) + (r + vol**2 / 2) * t) / sd
    return s * N(d1) - k * exp(-r * t) * N(d1 - sd)
`,
    },
  },
  {
    id: 'mc-call',
    title: 'Price it with dice',
    level: 2,
    fn: 'mcCall',
    prompt:
      'zs is a list of standard normal draws. Use each one to make one risk-neutral ending, and return the discounted average payoff.',
    starter: `function mcCall(s, k, r, vol, t, zs) {
  
}
`,
    tests: [
      {
        args: [100, 100, 0.05, 0.2, 1, [0.3, -1.2, 0.8, 2.1, -0.4, -0.1, 1.5, -2.0]],
        expected: 15.133517495963446,
      },
      {
        args: [100, 120, 0.05, 0.2, 1, [0.3, -1.2, 0.8, 2.1, -0.4, -0.1, 1.5, -2.0]],
        expected: 6.76002975791705,
      },
      { args: [100, 100, 0, 0.4, 0.25, [0, 1, -1]], expected: 6.573912104060336 },
      { args: [50, 100, 0.05, 0.2, 1, [0, 1]], expected: 0.0 },
    ],
    solution: `function mcCall(s, k, r, vol, t, zs) {
  let sum = 0;
  for (const z of zs) {
    const end = s * Math.exp((r - (vol * vol) / 2) * t + vol * Math.sqrt(t) * z);
    sum += Math.max(end - k, 0);
  }
  return (Math.exp(-r * t) * sum) / zs.length;
}
`,
    py: {
      fn: 'mc_call',
      starter: `from math import exp, sqrt

def mc_call(s, k, r, vol, t, zs):
    pass
`,
      solution: `from math import exp, sqrt

def mc_call(s, k, r, vol, t, zs):
    total = 0
    for z in zs:
        end = s * exp((r - vol**2 / 2) * t + vol * sqrt(t) * z)
        total += max(end - k, 0)
    return exp(-r * t) * total / len(zs)
`,
    },
  },
  {
    id: 'hedge-pnl',
    title: 'Run the hedge',
    level: 3,
    fn: 'hedgePnl',
    prompt:
      'path holds evenly spaced share prices from today to expiry. Sell one call at the Black–Scholes price. At every price except the last, hold N(d1) shares; the rest sits in the bank and earns r. Return what is left after paying the buyer.',
    starter: `// N(x): the normal distribution function, by Simpson's rule.
function N(x) {
  const f = (y) => Math.exp((-y * y) / 2) / Math.sqrt(2 * Math.PI);
  const n = 400, h = x / n;
  let sum = f(0) + f(x);
  for (let i = 1; i < n; i++) sum += (i % 2 ? 4 : 2) * f(i * h);
  return 0.5 + (sum * h) / 3;
}

const d1 = (s, k, r, vol, t) =>
  (Math.log(s / k) + (r + (vol * vol) / 2) * t) / (vol * Math.sqrt(t));

function hedgePnl(path, k, r, vol, t) {
  
}
`,
    tests: [
      { args: [[100, 110], 100, 0.05, 0.2, 1], expected: 4.089602392293834 },
      { args: [[100, 104, 97, 105, 112], 100, 0.05, 0.2, 1], expected: 2.58020716232933 },
      { args: [[100, 95, 90, 92, 88], 100, 0.05, 0.2, 1], expected: 2.6121840746998437 },
      { args: [[100, 100, 80, 80, 80], 100, 0, 0.2, 1], expected: -2.724558078998526 },
    ],
    solution: `// N(x): the normal distribution function, by Simpson's rule.
function N(x) {
  const f = (y) => Math.exp((-y * y) / 2) / Math.sqrt(2 * Math.PI);
  const n = 400, h = x / n;
  let sum = f(0) + f(x);
  for (let i = 1; i < n; i++) sum += (i % 2 ? 4 : 2) * f(i * h);
  return 0.5 + (sum * h) / 3;
}

const d1 = (s, k, r, vol, t) =>
  (Math.log(s / k) + (r + (vol * vol) / 2) * t) / (vol * Math.sqrt(t));

function hedgePnl(path, k, r, vol, t) {
  const n = path.length - 1, dt = t / n, grow = Math.exp(r * dt);
  const a = d1(path[0], k, r, vol, t);
  let held = N(a);
  let cash = -k * Math.exp(-r * t) * N(a - vol * Math.sqrt(t)); // price minus held * path[0]
  for (let i = 1; i < n; i++) {
    const want = N(d1(path[i], k, r, vol, t - i * dt));
    cash = cash * grow - (want - held) * path[i];
    held = want;
  }
  return cash * grow + held * path[n] - Math.max(path[n] - k, 0);
}
`,
    py: {
      fn: 'hedge_pnl',
      starter: `from math import erf, exp, log, sqrt

def N(x):
    return (1 + erf(x / sqrt(2))) / 2

def d1(s, k, r, vol, t):
    return (log(s / k) + (r + vol**2 / 2) * t) / (vol * sqrt(t))

def hedge_pnl(path, k, r, vol, t):
    pass
`,
      solution: `from math import erf, exp, log, sqrt

def N(x):
    return (1 + erf(x / sqrt(2))) / 2

def d1(s, k, r, vol, t):
    return (log(s / k) + (r + vol**2 / 2) * t) / (vol * sqrt(t))

def hedge_pnl(path, k, r, vol, t):
    n = len(path) - 1
    dt, grow = t / n, exp(r * t / n)
    a = d1(path[0], k, r, vol, t)
    held = N(a)
    cash = -k * exp(-r * t) * N(a - vol * sqrt(t))  # price minus held * path[0]
    for i in range(1, n):
        want = N(d1(path[i], k, r, vol, t - i * dt))
        cash = cash * grow - (want - held) * path[i]
        held = want
    return cash * grow + held * path[n] - max(path[n] - k, 0)
`,
    },
  },
];
