/**
 * Runs a player's function against test cases. `judge` is self-contained on purpose: the Web
 * Worker is built from its source text, so it must not reference anything outside its body.
 */
import type { CodeTest } from './code-problems';

export interface TestResult {
  readonly pass: boolean;
  readonly got: string;
  readonly expected: string;
  readonly args: string;
  readonly error?: string;
}

export interface JudgeResult {
  readonly results: readonly TestResult[];
  /** Compile error or time-out. */
  readonly error?: string;
}

export function judge(code: string, fn: string, tests: readonly CodeTest[]): JudgeResult {
  const same = (a: unknown, b: unknown): boolean => {
    if (typeof a === 'number' && typeof b === 'number') {
      return Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(b));
    }
    if (Array.isArray(a) && Array.isArray(b)) {
      return a.length === b.length && a.every((x, i) => same(x, b[i]));
    }
    return a === b;
  };
  const show = (v: unknown): string => {
    try {
      return v === undefined ? 'undefined' : JSON.stringify(v);
    } catch {
      return String(v);
    }
  };
  let f: unknown;
  try {
    // The player's own code, run in their own browser.
    // eslint-disable-next-line @typescript-eslint/no-implied-eval
    const make = new Function(
      `${code}\n;return typeof ${fn} === 'function' ? ${fn} : undefined;`,
    ) as () => unknown;
    f = make();
  } catch (e) {
    return { results: [], error: e instanceof Error ? `${e.name}: ${e.message}` : String(e) };
  }
  if (typeof f !== 'function') return { results: [], error: `Define a function called ${fn}.` };
  const results = tests.map((t) => {
    const args = t.args.map(show).join(', ');
    try {
      const copy = JSON.parse(JSON.stringify(t.args)) as unknown[];
      const got: unknown = (f as (...a: unknown[]) => unknown)(...copy);
      return { pass: same(got, t.expected), got: show(got), expected: show(t.expected), args };
    } catch (e) {
      return {
        pass: false,
        got: '',
        expected: show(t.expected),
        args,
        error: e instanceof Error ? `${e.name}: ${e.message}` : String(e),
      };
    }
  });
  return { results };
}

export const TIME_LIMIT_MS = 2000;

/** Judges in a Web Worker so a loop that never ends cannot freeze the page. */
export function judgeInWorker(
  code: string,
  fn: string,
  tests: readonly CodeTest[],
): Promise<JudgeResult> {
  if (typeof Worker === 'undefined') return Promise.resolve(judge(code, fn, tests));
  const src = `const judge = ${judge.toString()};\nonmessage = (e) => postMessage(judge(e.data.code, e.data.fn, e.data.tests));`;
  const url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' }));
  const worker = new Worker(url);
  return new Promise((resolve) => {
    const done = (r: JudgeResult) => {
      clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve(r);
    };
    const timer = setTimeout(() => {
      done({
        results: [],
        error: `Stopped after ${TIME_LIMIT_MS / 1000} s. Is there a loop that never ends?`,
      });
    }, TIME_LIMIT_MS);
    worker.onmessage = (e: MessageEvent<JudgeResult>) => {
      done(e.data);
    };
    worker.onerror = (e) => {
      e.preventDefault();
      done({ results: [], error: e.message || 'The code crashed.' });
    };
    worker.postMessage({ code, fn, tests });
  });
}
