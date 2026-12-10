/** Code: write a JavaScript function, run it against tests in the browser. */
import { Check, ChevronRight, Play, X } from 'lucide-react';
import { motion } from 'motion/react';
import { useState, type KeyboardEvent } from 'react';
import { Link, useParams } from 'react-router';

import { Button } from '@/components/ui/button';
import { Segmented } from '@/components/ui/segmented';
import { CODE_PROBLEMS, problemById, type CodeProblem, type Lang } from '@/desk/code-problems';
import { judgeInWorker, type JudgeResult } from '@/desk/judge';
import { judgePython, pythonLoaded } from '@/desk/py-judge';
import { useDesk } from '@/desk/store';
import { useProgress } from '@/lib/progress';
import { cn } from '@/lib/utils';

import { BackBar, Display, LevelDots } from './desk-ui';

export function CodeListPage() {
  const { desk } = useDesk();
  return (
    <div>
      <BackBar to="/desk" label="Desk" />
      <Display className="mt-2">Code</Display>
      <p className="mt-1 text-sm text-muted">Python or JavaScript, judged in your browser.</p>
      <ul className="mt-5 divide-y divide-line rounded-2xl border border-line bg-panel">
        {CODE_PROBLEMS.map((p) => (
          <li key={p.id}>
            <Link
              to={`/desk/code/${p.id}`}
              className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-white/[0.03]"
            >
              {desk.code[p.id] ? (
                <span
                  className="grid h-5 w-5 place-items-center rounded-full bg-bid/20 text-bid"
                  aria-label="Solved"
                >
                  <Check className="h-3 w-3" />
                </span>
              ) : (
                <span
                  className="h-5 w-5 rounded-full border border-line-strong"
                  aria-label="Not solved"
                />
              )}
              <span className="min-w-0 flex-1 truncate font-medium">{p.title}</span>
              <code className="num hidden text-xs text-muted sm:inline">{p.fn}()</code>
              <LevelDots level={p.level} />
              <ChevronRight className="h-4 w-4 text-muted" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function CodeProblemPage() {
  const { id } = useParams();
  const p = problemById(id);
  if (!p) {
    return (
      <div>
        <BackBar to="/desk/code" label="Code" />
        <p className="pt-10 text-center text-muted">That problem is not here.</p>
      </div>
    );
  }
  return <CodeScreen key={p.id} problem={p} />;
}

const LANGS = [
  { value: 'py', label: 'Python' },
  { value: 'js', label: 'JavaScript' },
] as const;
const LANG_KEY = 'ta.desk.lang.v1';

function savedLang(): Lang {
  try {
    return localStorage.getItem(LANG_KEY) === 'js' ? 'js' : 'py';
  } catch {
    return 'py';
  }
}

function CodeScreen({ problem: p }: { problem: CodeProblem }) {
  const { desk, update } = useDesk();
  const { record } = useProgress();
  const [lang, setLangState] = useState<Lang>(savedLang);
  const spec = lang === 'py' ? p.py : { fn: p.fn, starter: p.starter, solution: p.solution };
  const draftKey = lang === 'py' ? `${p.id}:py` : p.id;
  const [code, setCode] = useState(desk.drafts[draftKey] ?? spec.starter);
  const [running, setRunning] = useState<false | 'loading' | 'running'>(false);
  const [result, setResult] = useState<JudgeResult | null>(null);
  const [fails, setFails] = useState(0);
  const [showSolution, setShowSolution] = useState(false);
  const allPass = !!result && !result.error && result.results.every((r) => r.pass);

  const setLang = (l: Lang) => {
    try {
      localStorage.setItem(LANG_KEY, l);
    } catch {
      // Private mode: the switch still works for this visit.
    }
    setLangState(l);
    const key = l === 'py' ? `${p.id}:py` : p.id;
    setCode(desk.drafts[key] ?? (l === 'py' ? p.py.starter : p.starter));
    setResult(null);
    setShowSolution(false);
  };

  const edit = (v: string) => {
    setCode(v);
    update((s) => ({ ...s, drafts: { ...s.drafts, [draftKey]: v } }));
  };

  const run = async () => {
    setRunning(lang === 'py' && !pythonLoaded() ? 'loading' : 'running');
    const r =
      lang === 'py'
        ? await judgePython(code, spec.fn, p.tests)
        : await judgeInWorker(code, spec.fn, p.tests);
    setRunning(false);
    setResult(r);
    const pass = !r.error && r.results.every((t) => t.pass);
    if (!pass) {
      setFails((n) => n + 1);
      return;
    }
    if (!desk.code[p.id]) {
      update((s) => ({ ...s, code: { ...s.code, [p.id]: true } }));
      record({ gameId: 'desk_code', score: p.level, quality: 1, at: new Date() });
    }
  };

  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      void run();
    } else if (e.key === 'Tab' && !e.shiftKey) {
      e.preventDefault();
      const t = e.currentTarget;
      const { selectionStart: a, selectionEnd: b } = t;
      const indent = lang === 'py' ? '    ' : '  ';
      edit(`${code.slice(0, a)}${indent}${code.slice(b)}`);
      requestAnimationFrame(() => {
        t.selectionStart = t.selectionEnd = a + indent.length;
      });
    }
  };

  return (
    <div className="mx-auto max-w-3xl">
      <BackBar to="/desk/code" label="Code" right={<LevelDots level={p.level} />} />
      <h1 className="mt-4 font-display text-2xl font-semibold">{p.title}</h1>
      <p className="mt-2 text-lg">{p.prompt}</p>
      <Segmented
        label="Language"
        options={LANGS}
        value={lang}
        onChange={setLang}
        className="mt-4"
      />

      <div className="mt-5 overflow-hidden rounded-2xl border border-line bg-black/40">
        <div className="num flex items-center justify-between border-b border-line px-4 py-2 text-[11px] text-muted">
          <span>{lang === 'py' ? `${spec.fn}.py` : `${spec.fn}.js`}</span>
          <span className="hidden sm:inline">Ctrl + Enter to run</span>
        </div>
        <textarea
          aria-label="Code editor"
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          value={code}
          onChange={(e) => {
            edit(e.target.value);
          }}
          onKeyDown={onKey}
          rows={Math.max(8, code.split('\n').length + 1)}
          className="num block w-full resize-y bg-transparent px-4 py-3 text-sm leading-6 outline-none"
        />
      </div>

      <div className="mt-3 flex items-center gap-2">
        <Button variant="primary" size="lg" onClick={() => void run()} disabled={running !== false}>
          <Play className="h-4 w-4" />{' '}
          {running === 'loading' ? 'Loading Python' : running ? 'Running' : 'Run tests'}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            edit(p.starter);
          }}
        >
          Reset
        </Button>
        {(allPass || desk.code[p.id] || fails >= 3) && (
          <Button
            variant="ghost"
            size="sm"
            className="ml-auto"
            onClick={() => {
              setShowSolution((v) => !v);
            }}
          >
            {showSolution ? 'Hide' : 'Show'} a solution
          </Button>
        )}
      </div>

      {running === 'loading' && (
        <p className="mt-3 text-xs text-muted" role="status">
          First run: fetching Python (about 12 MB). After that it is instant.
        </p>
      )}

      {result && (
        <motion.section
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          aria-label="Test results"
          className="mt-4 rounded-2xl border border-line bg-panel p-4"
        >
          {result.error ? (
            <p className="num text-sm text-ask">{result.error}</p>
          ) : (
            <>
              <p className={cn('font-semibold', allPass ? 'text-bid' : 'text-fg')}>
                {allPass
                  ? 'All tests pass.'
                  : `${result.results.filter((r) => r.pass).length} of ${result.results.length} pass`}
              </p>
              <ul className="num mt-3 space-y-1.5 text-xs">
                {result.results.map((r, i) => (
                  <li key={i} className="flex items-start gap-2">
                    {r.pass ? (
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-bid" aria-label="Pass" />
                    ) : (
                      <X className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ask" aria-label="Fail" />
                    )}
                    <span className="min-w-0 break-all">
                      {spec.fn}({r.args}) →{' '}
                      {r.error ? <span className="text-ask">{r.error}</span> : r.got}
                      {!r.pass && !r.error && (
                        <span className="text-muted"> · want {r.expected}</span>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </motion.section>
      )}

      {showSolution && (
        <pre className="num mt-4 overflow-x-auto rounded-2xl border border-line bg-black/40 p-4 text-sm leading-6">
          {spec.solution}
        </pre>
      )}
    </div>
  );
}
