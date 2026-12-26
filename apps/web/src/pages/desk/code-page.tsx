/** Code: write a JavaScript function, run it against tests in the browser. */
import { Check, ChevronRight } from 'lucide-react';
import { Link, useParams } from 'react-router';

import { CODE_PROBLEMS, problemById, type CodeProblem } from '@/desk/code-problems';
import { useDesk } from '@/desk/store';

import { CodeRunner } from './code-runner';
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
              className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-fg/[0.03]"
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

function CodeScreen({ problem: p }: { problem: CodeProblem }) {
  return (
    <div className="mx-auto max-w-3xl">
      <BackBar to="/desk/code" label="Code" right={<LevelDots level={p.level} />} />
      <h1 className="mt-4 font-display text-2xl font-semibold">{p.title}</h1>
      <CodeRunner problem={p} />
    </div>
  );
}
