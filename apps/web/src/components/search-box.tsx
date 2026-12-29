/** Search across games, puzzles and skills. Results open under the box. */
import { Search, X } from 'lucide-react';
import { useId, useMemo, useState } from 'react';
import { Link } from 'react-router';

import { search } from '@/lib/search';

export function SearchBox() {
  const [q, setQ] = useState('');
  const hits = useMemo(() => search(q), [q]);
  const listId = useId();
  return (
    <div className="relative w-full">
      <label className="flex h-14 items-center gap-3 rounded-xl border border-line-strong bg-card px-4 transition-colors focus-within:border-accent">
        <Search className="h-4 w-4 shrink-0 text-muted" aria-hidden />
        <input
          type="search"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
          }}
          placeholder="Search"
          aria-label="Search games, puzzles and skills"
          aria-controls={listId}
          className="min-w-0 flex-1 bg-transparent text-lg outline-none placeholder:text-muted [&::-webkit-search-cancel-button]:hidden"
        />
        {q && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => {
              setQ('');
            }}
            className="text-muted hover:text-fg"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </label>
      {q.trim() && (
        <div
          id={listId}
          role="region"
          aria-label="Search results"
          className="absolute inset-x-0 top-16 z-20 overflow-hidden rounded-xl border border-line bg-card shadow-lg"
        >
          {hits.length === 0 ? (
            <p className="px-4 py-3 text-sm text-muted">No matches.</p>
          ) : (
            <ul className="divide-y divide-line">
              {hits.map((h) => (
                <li key={h.to}>
                  <Link
                    to={h.to}
                    className="flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-fg/5"
                  >
                    <span className="num w-14 shrink-0 text-[10px] tracking-wide text-muted uppercase">
                      {h.kind}
                    </span>
                    <span className="min-w-0 flex-1 truncate">{h.title}</span>
                    <span className="hidden shrink-0 text-xs text-muted sm:inline">{h.detail}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
