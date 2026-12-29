/** Wire: a short, hand-picked news digest. Headline, why it matters, source, a way to practise. */
import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router';

import { WIRE } from '@/desk/wire';

import { BackBar, Display } from './desk-ui';

const fmtDate = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

export function WirePage() {
  return (
    <div className="mx-auto max-w-2xl">
      <BackBar to="/desk" label="Desk" />
      <Display className="mt-2">Wire</Display>
      <ul className="mt-5 space-y-2">
        {WIRE.map((w) => (
          <li key={w.id} className="rounded-2xl border border-line bg-panel p-4">
            <div className="num flex items-center gap-2 text-[11px] tracking-wider text-muted uppercase">
              <span className="text-accent">{w.tag}</span>
              <span>·</span>
              <time dateTime={w.date}>{fmtDate(w.date)}</time>
            </div>
            <h2 className="mt-1.5 font-semibold leading-snug">{w.headline}</h2>
            <p className="mt-1 text-sm text-muted">{w.why}</p>
            <div className="mt-3 flex items-center gap-3 text-xs">
              <a
                href={w.source.url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1 text-muted hover:text-fg"
              >
                {w.source.name} <ArrowUpRight className="h-3 w-3" />
              </a>
              {w.practise && (
                <Link to={w.practise.to} className="ml-auto font-medium text-accent">
                  {w.practise.label} →
                </Link>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
