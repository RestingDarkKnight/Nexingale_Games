/** The firms that do this job for real. Facts from each firm's site or its Wikipedia page. */
import { ArrowUpRight } from 'lucide-react';

import { BrandMark, TRADEMARKS } from '@/brands/brand-mark';
import { brandOf, type BrandId } from '@/brands/brands';

interface Firm {
  readonly id: BrandId;
  readonly from: string;
  readonly fact: string;
}
export const FIRMS: readonly Firm[] = [
  {
    id: 'citadel',
    from: 'Miami, 2002',
    fact: 'Quotes both shares and options.',
  },
  { id: 'jane', from: 'New York, 2000', fact: 'Trades on more than 200 venues.' },
  { id: 'optiver', from: 'Amsterdam, 1986', fact: 'Grew from a local trading desk.' },
  { id: 'imc', from: 'Amsterdam, 1989', fact: 'Calls itself a top three name in listed options.' },
  {
    id: 'susquehanna',
    from: 'Near Philadelphia, 1987',
    fact: 'Its founders played cards together.',
  },
  { id: 'jump', from: 'Chicago, 1999', fact: 'Started by two traders from the pit.' },
  { id: 'hrt', from: 'New York, 2002', fact: 'Trades on more than 200 markets.' },
  { id: 'virtu', from: 'New York, 2008', fact: 'You can buy its shares on Nasdaq.' },
  { id: 'flow', from: 'Amsterdam', fact: 'Known for exchange-traded funds.' },
  { id: 'tower', from: 'New York, 1998', fact: 'An early high-speed trader.' },
  { id: 'drw', from: 'Chicago, 1992', fact: 'Has traded crypto since 2014.' },
  { id: 'graviton', from: 'India', fact: 'High-speed trader, now in Singapore too.' },
  { id: 'alphagrep', from: 'India, 2010', fact: 'Makes markets on several exchanges.' },
];

export function MakerFirms() {
  return (
    <div>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {FIRMS.map((f) => (
          <li key={f.id}>
            <a
              href={brandOf(f.id).url}
              target="_blank"
              rel="noreferrer"
              className="group flex h-full flex-col rounded-2xl border border-line bg-card p-3 hover:border-line-strong"
            >
              <BrandMark id={f.id} className="h-16" />
              <span className="mt-3 flex items-start justify-between gap-2 px-1 text-sm font-medium">
                {brandOf(f.id).name}
                <ArrowUpRight
                  className="h-4 w-4 shrink-0 text-muted group-hover:text-fg"
                  aria-hidden
                />
              </span>
              <span className="num px-1 text-xs text-muted">{f.from}</span>
              <span className="mt-1.5 px-1 pb-1 text-sm text-muted">{f.fact}</span>
            </a>
          </li>
        ))}
      </ul>
      <p className="mt-4 max-w-2xl text-xs leading-relaxed text-muted">
        {TRADEMARKS} The maker in this story is invented. It does not show how any of them trades.
      </p>
    </div>
  );
}
