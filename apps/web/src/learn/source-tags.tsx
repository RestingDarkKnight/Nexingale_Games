/** "Natenberg, ch. 6": which book or paper an item comes from. A tap opens the full reference. */
import { BookOpen } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';

import { cn } from '@/lib/utils';

import { Sheet } from './sheet';
import { sourceOf, tagText, type SourceRef } from './sources';

export function SourceTags({
  refs,
  className,
}: {
  refs: readonly SourceRef[];
  className?: string;
}) {
  const [open, setOpen] = useState<SourceRef | null>(null);
  return (
    <>
      <ul className={cn('flex flex-wrap gap-1.5', className)} aria-label="Sources">
        {refs.map((r) => (
          <li key={r.id}>
            <button
              type="button"
              onClick={() => {
                setOpen(r);
              }}
              className="inline-flex items-center gap-1.5 rounded-md bg-well px-2 py-1 text-left text-xs text-muted hover:text-fg"
            >
              <BookOpen className="h-3 w-3 shrink-0 text-accent" aria-hidden />
              {tagText(r)}
            </button>
          </li>
        ))}
      </ul>
      {open && (
        <SourceSheet
          source={open}
          onClose={() => {
            setOpen(null);
          }}
        />
      )}
    </>
  );
}

function SourceSheet({ source, onClose }: { source: SourceRef; onClose: () => void }) {
  const s = sourceOf(source.id);
  return (
    <Sheet title={s.title} onClose={onClose}>
      <p className="text-xs text-muted capitalize">{s.kind}</p>
      <h2 className="display mt-1 pr-8 text-2xl leading-tight">{s.title}</h2>
      <p className="mt-2 text-sm text-muted">
        {s.authors}, {s.year}
      </p>
      {source.at && <p className="mt-3 text-sm">Used here: {source.at}</p>}
      <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-accent">
        {s.url && (
          <a href={s.url} target="_blank" rel="noreferrer" className="hover:underline">
            Read the original
          </a>
        )}
        <Link to={`/learn/sources?book=${source.id}`} onClick={onClose} className="hover:underline">
          Everything from this {s.kind}
        </Link>
      </div>
    </Sheet>
  );
}
