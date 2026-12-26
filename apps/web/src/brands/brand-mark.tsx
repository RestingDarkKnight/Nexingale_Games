/** A firm's logo on a tile it stays readable on, or its name where we may not show the logo. */
import { cn } from '@/lib/utils';

import { brandOf, type BrandId } from './brands';

export function BrandMark({ id, className }: { id: BrandId; className?: string }) {
  const b = brandOf(id);
  return (
    <span
      className={cn(
        'flex h-14 items-center justify-center rounded-xl border border-line px-3 py-2',
        b.logo ? (b.dark ? 'bg-[#15102a]' : 'bg-white') : 'bg-surface text-fg',
        className,
      )}
    >
      {b.logo ? (
        <img
          src={b.logo}
          alt={b.name}
          loading="lazy"
          className="h-full w-full max-w-[9rem] object-contain"
        />
      ) : (
        <span className="text-center text-sm leading-tight font-semibold">{b.name}</span>
      )}
    </span>
  );
}

/** A short row of firms under a journey's title. */
export function BrandRow({ label, ids }: { label: string; ids: readonly BrandId[] }) {
  return (
    <div className="mt-7 max-w-3xl">
      <p className="text-sm text-muted">{label}</p>
      <ul className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
        {ids.map((id) => (
          <li key={id}>
            <BrandMark id={id} className="h-12 px-2" />
          </li>
        ))}
      </ul>
    </div>
  );
}

export const TRADEMARKS =
  'Names and logos belong to their owners and are here only to identify them. None of these firms is a partner of Nexingale or has approved this page. Where we could not use a logo, we write the name.';
