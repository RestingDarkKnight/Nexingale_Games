/**
 * Python judge: Pyodide (CPython compiled to WebAssembly) in a Web Worker, loaded from the
 * jsDelivr CDN on the first run (about 12 MB, then cached by the browser). No server involved.
 * Python runs the player's function on each test's arguments and returns the results as JSON;
 * the comparison happens here, with the same rule as the JavaScript judge.
 */
import type { CodeTest } from './code-problems';
import { TIME_LIMIT_MS, type JudgeResult, type TestResult } from './judge';

export const PYODIDE_VERSION = '314.0.8';
export const PYODIDE_URL = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`;

/** Runs inside Pyodide (and in plain CPython for the tests). Reads CODE, FN, TESTS_JSON. */
export const PY_HARNESS = `
import json, traceback
def _run(code, fn, tests_json):
    ns = {}
    try:
        exec(code, ns)
    except Exception as e:
        return json.dumps({"error": f"{type(e).__name__}: {e}"})
    f = ns.get(fn)
    if not callable(f):
        return json.dumps({"error": f"Define a function called {fn}."})
    out = []
    for t in json.loads(tests_json):
        try:
            got = f(*json.loads(json.dumps(t["args"])))
            out.append({"got": json.loads(json.dumps(got))})
        except Exception as e:
            out.append({"error": f"{type(e).__name__}: {e}"})
    return json.dumps({"outcomes": out})
`;

type Outcome = { got?: unknown; error?: string };

function same(a: unknown, b: unknown): boolean {
  if (typeof a === 'number' && typeof b === 'number') {
    return Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(b));
  }
  if (Array.isArray(a) && Array.isArray(b)) {
    return a.length === b.length && a.every((x, i) => same(x, b[i]));
  }
  return a === b;
}

const show = (v: unknown) => (v === undefined || v === null ? 'None' : JSON.stringify(v));

/** Turns the harness's JSON into test results. */
export function readPyOutput(json: string, tests: readonly CodeTest[]): JudgeResult {
  const r = JSON.parse(json) as { error?: string; outcomes?: Outcome[] };
  if (r.error) return { results: [], error: r.error };
  const results: TestResult[] = tests.map((t, i) => {
    const o = r.outcomes?.[i] ?? { error: 'No result' };
    const args = t.args.map(show).join(', ');
    if (o.error) return { pass: false, got: '', expected: show(t.expected), args, error: o.error };
    const got = o.got ?? null;
    return {
      pass: same(got, t.expected ?? null),
      got: show(got),
      expected: show(t.expected),
      args,
    };
  });
  return { results };
}

// A module worker: classic importScripts from a CDN is refused in some browsers and proxies.
const WORKER_SRC = `
const ready = import(${JSON.stringify(`${PYODIDE_URL}pyodide.mjs`)})
  .then(({ loadPyodide }) => loadPyodide({ indexURL: ${JSON.stringify(PYODIDE_URL)} }))
  .then((py) => {
    py.runPython(${JSON.stringify(PY_HARNESS)});
    postMessage({ type: 'ready' });
    return py;
  })
  .catch((e) => {
    postMessage({ type: 'load-error', message: String(e) });
    throw e;
  });
onmessage = async (e) => {
  const py = await ready;
  const run = py.globals.get('_run');
  postMessage({ type: 'result', json: run(e.data.code, e.data.fn, e.data.tests) });
};
`;

let worker: Worker | null = null;
let ready: Promise<void> | null = null;

function boot(): Promise<void> {
  if (worker && ready) return ready;
  const url = URL.createObjectURL(new Blob([WORKER_SRC], { type: 'text/javascript' }));
  const w = new Worker(url, { type: 'module' });
  worker = w;
  ready = new Promise<void>((resolve, reject) => {
    const onMsg = (e: MessageEvent<{ type: string; message?: string }>) => {
      if (e.data.type === 'ready') {
        w.removeEventListener('message', onMsg);
        resolve();
      } else if (e.data.type === 'load-error') {
        reject(new Error(e.data.message));
      }
    };
    w.addEventListener('message', onMsg);
    w.addEventListener('error', (ev) => {
      ev.preventDefault();
      reject(new Error(`Python could not load. Check your connection. (${ev.message})`));
    });
  });
  ready.catch(() => {
    reset();
  });
  return ready;
}

function reset() {
  worker?.terminate();
  worker = null;
  ready = null;
}

/** True once Python has loaded in this visit. */
export const pythonLoaded = () => worker !== null && ready !== null;

/** Loads Python (first time only, no time limit), then judges with the usual time limit. */
export async function judgePython(
  code: string,
  fn: string,
  tests: readonly CodeTest[],
): Promise<JudgeResult> {
  if (typeof Worker === 'undefined') return { results: [], error: 'Python needs a browser.' };
  try {
    await boot();
  } catch (e) {
    return { results: [], error: e instanceof Error ? e.message : String(e) };
  }
  const w = worker;
  if (!w) return { results: [], error: 'Python could not load.' };
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      w.removeEventListener('message', onMsg);
      reset(); // A stuck interpreter cannot be interrupted, so start a fresh one next time.
      resolve({
        results: [],
        error: `Stopped after ${TIME_LIMIT_MS / 1000} s. Is there a loop that never ends?`,
      });
    }, TIME_LIMIT_MS);
    const onMsg = (e: MessageEvent<{ type: string; json?: string }>) => {
      if (e.data.type !== 'result' || e.data.json === undefined) return;
      clearTimeout(timer);
      w.removeEventListener('message', onMsg);
      resolve(readPyOutput(e.data.json, tests));
    };
    w.addEventListener('message', onMsg);
    w.postMessage({ code, fn, tests: JSON.stringify(tests) });
  });
}
