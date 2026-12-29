/**
 * Code: small trading-flavoured functions, written in JavaScript and judged in the browser
 * (a Web Worker with a time limit), so the static site needs no server. Python runs in the same way
 * through Pyodide (Pravir, 10 Dec 2026); a server judge is a later step (see docs/DESK.md).
 */
import { BLACK_SCHOLES_CODE } from './black-scholes-code';

export interface CodeTest {
  readonly args: readonly unknown[];
  readonly expected: unknown;
}

export interface CodeProblem {
  readonly id: string;
  readonly title: string;
  readonly level: 1 | 2 | 3;
  readonly fn: string;
  /** One or two lines. */
  readonly prompt: string;
  readonly starter: string;
  readonly tests: readonly CodeTest[];
  readonly solution: string;
  /** The same problem in Python (run in the browser with Pyodide). */
  readonly py: { readonly fn: string; readonly starter: string; readonly solution: string };
}

export type Lang = 'js' | 'py';

export const CODE_PROBLEMS: readonly CodeProblem[] = [
  {
    id: 'mid-and-spread',
    title: 'Mid and spread',
    level: 1,
    fn: 'quote',
    prompt: 'Return [mid, spread] for a bid and an ask.',
    starter: 'function quote(bid, ask) {\n  \n}\n',
    tests: [
      { args: [99, 101], expected: [100, 2] },
      { args: [248.5, 249], expected: [248.75, 0.5] },
      { args: [10, 10], expected: [10, 0] },
    ],
    solution: 'function quote(bid, ask) {\n  return [(bid + ask) / 2, ask - bid];\n}\n',
    py: {
      fn: 'quote',
      starter: 'def quote(bid, ask):\n    pass\n',
      solution: 'def quote(bid, ask):\n    return [(bid + ask) / 2, ask - bid]\n',
    },
  },
  {
    id: 'one-trade',
    title: 'Best single trade',
    level: 1,
    fn: 'bestTrade',
    prompt: 'Daily prices. Buy once, then sell once later. Return the best profit (0 if none).',
    starter: 'function bestTrade(prices) {\n  \n}\n',
    tests: [
      { args: [[7, 1, 5, 3, 6, 4]], expected: 5 },
      { args: [[7, 6, 4, 3, 1]], expected: 0 },
      { args: [[2, 4, 1, 9]], expected: 8 },
      { args: [[5]], expected: 0 },
    ],
    solution:
      'function bestTrade(prices) {\n  let low = Infinity, best = 0;\n  for (const p of prices) {\n    low = Math.min(low, p);\n    best = Math.max(best, p - low);\n  }\n  return best;\n}\n',
    py: {
      fn: 'best_trade',
      starter: 'def best_trade(prices):\n    pass\n',
      solution:
        "def best_trade(prices):\n    low, best = float('inf'), 0\n    for p in prices:\n        low = min(low, p)\n        best = max(best, p - low)\n    return best\n",
    },
  },
  {
    id: 'vwap',
    title: 'VWAP',
    level: 1,
    fn: 'vwap',
    prompt: 'Trades are [price, qty]. Return the volume-weighted average price.',
    starter: 'function vwap(trades) {\n  \n}\n',
    tests: [
      {
        args: [
          [
            [100, 10],
            [102, 30],
          ],
        ],
        expected: 101.5,
      },
      { args: [[[50, 1]]], expected: 50 },
      {
        args: [
          [
            [10, 2],
            [20, 2],
            [30, 4],
          ],
        ],
        expected: 22.5,
      },
    ],
    solution:
      'function vwap(trades) {\n  let pq = 0, q = 0;\n  for (const [p, n] of trades) { pq += p * n; q += n; }\n  return pq / q;\n}\n',
    py: {
      fn: 'vwap',
      starter: 'def vwap(trades):\n    pass\n',
      solution:
        'def vwap(trades):\n    return sum(p * q for p, q in trades) / sum(q for _, q in trades)\n',
    },
  },
  {
    id: 'moving-average',
    title: 'Moving average',
    level: 2,
    fn: 'movingAverage',
    prompt: 'Return the n-day simple moving averages, one per full window.',
    starter: 'function movingAverage(prices, n) {\n  \n}\n',
    tests: [
      { args: [[1, 2, 3, 4, 5], 2], expected: [1.5, 2.5, 3.5, 4.5] },
      { args: [[10, 20, 30], 3], expected: [20] },
      { args: [[4, 4], 3], expected: [] },
    ],
    solution:
      'function movingAverage(prices, n) {\n  const out = [];\n  let sum = 0;\n  prices.forEach((p, i) => {\n    sum += p;\n    if (i >= n) sum -= prices[i - n];\n    if (i >= n - 1) out.push(sum / n);\n  });\n  return out;\n}\n',
    py: {
      fn: 'moving_average',
      starter: 'def moving_average(prices, n):\n    pass\n',
      solution:
        'def moving_average(prices, n):\n    return [sum(prices[i - n:i]) / n for i in range(n, len(prices) + 1)]\n',
    },
  },
  {
    id: 'drawdown',
    title: 'Max drawdown',
    level: 2,
    fn: 'maxDrawdown',
    prompt: 'Account values over time. Return the largest fall from a peak, as a fraction of it.',
    starter: 'function maxDrawdown(values) {\n  \n}\n',
    tests: [
      { args: [[100, 120, 90, 130, 65]], expected: 0.5 },
      { args: [[100, 110, 121]], expected: 0 },
      { args: [[200, 150, 180, 120]], expected: 0.4 },
    ],
    solution:
      'function maxDrawdown(values) {\n  let peak = -Infinity, dd = 0;\n  for (const v of values) {\n    peak = Math.max(peak, v);\n    dd = Math.max(dd, (peak - v) / peak);\n  }\n  return dd;\n}\n',
    py: {
      fn: 'max_drawdown',
      starter: 'def max_drawdown(values):\n    pass\n',
      solution:
        "def max_drawdown(values):\n    peak, dd = float('-inf'), 0\n    for v in values:\n        peak = max(peak, v)\n        dd = max(dd, (peak - v) / peak)\n    return dd\n",
    },
  },
  {
    id: 'sweep-book',
    title: 'Sweep the book',
    level: 3,
    fn: 'fillPrice',
    prompt:
      'Asks are [price, qty], best first. Buy qty at market. Return the average fill price, or null if the book is too thin.',
    starter: 'function fillPrice(asks, qty) {\n  \n}\n',
    tests: [
      {
        args: [
          [
            [101, 5],
            [102, 5],
          ],
          5,
        ],
        expected: 101,
      },
      {
        args: [
          [
            [101, 5],
            [102, 5],
          ],
          10,
        ],
        expected: 101.5,
      },
      {
        args: [
          [
            [100, 2],
            [103, 10],
          ],
          4,
        ],
        expected: 101.5,
      },
      { args: [[[100, 2]], 3], expected: null },
    ],
    solution:
      'function fillPrice(asks, qty) {\n  let left = qty, cost = 0;\n  for (const [p, n] of asks) {\n    const take = Math.min(n, left);\n    cost += take * p;\n    left -= take;\n    if (left === 0) return cost / qty;\n  }\n  return null;\n}\n',
    py: {
      fn: 'fill_price',
      starter: 'def fill_price(asks, qty):\n    pass\n',
      solution:
        'def fill_price(asks, qty):\n    left, cost = qty, 0\n    for p, n in asks:\n        take = min(n, left)\n        cost += take * p\n        left -= take\n        if left == 0:\n            return cost / qty\n    return None\n',
    },
  },
  ...BLACK_SCHOLES_CODE,
];

export function problemById(id: string | undefined): CodeProblem | undefined {
  return CODE_PROBLEMS.find((p) => p.id === id);
}
